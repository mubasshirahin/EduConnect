// Schema-level tests. They call validateSync(), so no MongoDB connection is needed.
import { test } from "node:test";
import assert from "node:assert/strict";
import mongoose from "mongoose";
import User from "../src/models/User.js";
import Job from "../src/models/Job.js";
import Blog from "../src/models/Blog.js";
import Complaint from "../src/models/Complaint.js";
import Review from "../src/models/Review.js";
import MessageThread from "../src/models/MessageThread.js";

const validJob = () => ({
  title: "Physics tutor for Class 10",
  location: "Mirpur, Dhaka",
  schedule: "3 days/week",
  rate: "6000 BDT",
  postedBy: "Admin",
  postedByEmail: "ADMIN@Example.com",
});

test("User: accepts the three roles and normalises email", () => {
  for (const role of ["student", "teacher", "admin"]) {
    const user = new User({ name: " Rafi ", email: " Rafi@Mail.COM ", passwordHash: "x", role });
    assert.equal(user.validateSync(), undefined);
    assert.equal(user.email, "rafi@mail.com");
    assert.equal(user.name, "Rafi");
    assert.equal(user.isBlocked, false);
  }
});

test("User: rejects an unknown role and missing required fields", () => {
  const err = new User({ name: "X", email: "x@y.z", passwordHash: "x", role: "guardian" }).validateSync();
  assert.ok(err.errors.role);
  const missing = new User({}).validateSync();
  for (const field of ["name", "email", "passwordHash", "role"]) {
    assert.ok(missing.errors[field], `${field} should be required`);
  }
});

test("Job: requires title, location, schedule, rate and poster", () => {
  const err = new Job({}).validateSync();
  for (const field of ["title", "location", "schedule", "rate", "postedBy", "postedByEmail"]) {
    assert.ok(err.errors[field], `${field} should be required`);
  }
  const job = new Job(validJob());
  assert.equal(job.validateSync(), undefined);
  assert.equal(job.postedByEmail, "admin@example.com");
});

test("Job: applicant defaults to pending with zero demo classes", () => {
  const job = new Job({ ...validJob(), applicants: [{ email: "T@x.com", name: "Teacher" }] });
  assert.equal(job.validateSync(), undefined);
  assert.equal(job.applicants[0].status, "pending");
  assert.equal(job.applicants[0].demoClassCount, 0);
  assert.equal(job.applicants[0].email, "t@x.com");
});

test("Job: applicant status must be in the hiring pipeline enum", () => {
  const statuses = ["pending", "shortlisted", "profile_shared", "appointed", "confirmed", "rejected", "hired"];
  for (const status of statuses) {
    const job = new Job({ ...validJob(), applicants: [{ email: "t@x.com", name: "T", status }] });
    assert.equal(job.validateSync(), undefined, status);
  }
  const bad = new Job({ ...validJob(), applicants: [{ email: "t@x.com", name: "T", status: "interview" }] });
  assert.ok(bad.validateSync());
});

test("Job: demo class count is capped between 0 and 3", () => {
  for (const [count, ok] of [[0, true], [3, true], [4, false], [-1, false]]) {
    const job = new Job({ ...validJob(), applicants: [{ email: "t@x.com", name: "T", demoClassCount: count }] });
    assert.equal(job.validateSync() === undefined, ok, `demoClassCount=${count}`);
  }
});

test("Blog: defaults to pending and limits ratings to 1–5", () => {
  const base = { title: "Tips", content: "Body", author: "A", authorEmail: "a@b.c" };
  const blog = new Blog(base);
  assert.equal(blog.validateSync(), undefined);
  assert.equal(blog.status, "pending");
  assert.equal(blog.authorRole, "student");

  const userId = new mongoose.Types.ObjectId();
  const bad = new Blog({ ...base, ratings: [{ userId, email: "x@y.z", rating: 6 }] });
  assert.ok(bad.validateSync());
  assert.ok(new Blog({ ...base, authorRole: "admin" }).validateSync());
});

test("Complaint: only teacher or student authors", () => {
  const base = { authorName: "A", authorEmail: "a@b.c", subject: "S", details: "D" };
  assert.equal(new Complaint({ ...base, authorRole: "teacher" }).validateSync(), undefined);
  assert.ok(new Complaint({ ...base, authorRole: "admin" }).validateSync());
});

test("Review: role is Teacher or Student and rating is 1–5", () => {
  const base = { name: "N", comment: "Great" };
  assert.equal(new Review({ ...base, role: "Student", rating: 5 }).validateSync(), undefined);
  assert.ok(new Review({ ...base, role: "Admin", rating: 5 }).validateSync());
  assert.ok(new Review({ ...base, role: "Teacher", rating: 0 }).validateSync());
});

test("MessageThread: tuition request defaults to pending", () => {
  const thread = new MessageThread({
    _id: "admin@x.com|student@x.com",
    participants: ["admin@x.com", "student@x.com"],
    messages: [{ from: "student@x.com", to: "admin@x.com", text: "Need a tutor", tuitionRequest: { requestId: "r1" } }],
  });
  assert.equal(thread.validateSync(), undefined);
  assert.equal(thread.messages[0].tuitionRequest.status, "pending");

  const bad = new MessageThread({
    _id: "a|b",
    participants: ["a", "b"],
    messages: [{ from: "a", to: "b", text: "t", tuitionRequest: { status: "rejected" } }],
  });
  assert.ok(bad.validateSync());
});

// Seeds demo data for local development: students, teachers, tuition jobs,
// a pending tuition request, blog posts, reviews and a complaint.
// Usage: npm run seed            (adds demo data, skips anything that exists)
//        npm run seed -- --fresh (wipes the demo collections first)
// The admin account is not seeded: it comes from ADMIN_ACCOUNTS in .env and
// is created automatically on first admin login.
import dotenv from "dotenv";
import mongoose from "mongoose";
import bcrypt from "bcryptjs";
import User from "../src/models/User.js";
import Job from "../src/models/Job.js";
import Blog from "../src/models/Blog.js";
import Review from "../src/models/Review.js";
import Complaint from "../src/models/Complaint.js";
import MessageThread from "../src/models/MessageThread.js";

dotenv.config({ path: new URL("../.env", import.meta.url) });

const DEMO_PASSWORD = "Demo@1234";
const fresh = process.argv.includes("--fresh");

const adminEmail = (process.env.ADMIN_ACCOUNTS || "admin1@example.com:password1")
  .split(",")[0]
  .split(":")[0]
  .trim()
  .toLowerCase();

const students = [
  { name: "Nusrat Jahan", email: "student@educonnect.test" },
  { name: "Arif Hossain", email: "arif.student@educonnect.test" },
];
const teachers = [
  { name: "Tanvir Ahmed", email: "teacher@educonnect.test" },
  { name: "Sadia Islam", email: "sadia.teacher@educonnect.test" },
  { name: "Rakib Hasan", email: "rakib.teacher@educonnect.test" },
];

const threadId = (a, b) => [a, b].map((e) => e.toLowerCase()).sort().join("|");

async function upsertUser({ name, email }, role, passwordHash) {
  return User.findOneAndUpdate(
    { email },
    { $setOnInsert: { name, email, role, passwordHash } },
    { upsert: true, new: true }
  );
}

async function main() {
  const mongoUri = process.env.MONGO_URI;
  if (!mongoUri) {
    throw new Error("MONGO_URI is missing in server/.env");
  }
  await mongoose.connect(mongoUri);

  if (fresh) {
    const demoEmails = [...students, ...teachers].map((u) => u.email);
    await Promise.all([
      User.deleteMany({ email: { $in: demoEmails } }),
      Job.deleteMany({}),
      Blog.deleteMany({}),
      Review.deleteMany({}),
      Complaint.deleteMany({}),
      MessageThread.deleteMany({}),
    ]);
    console.log("Cleared demo collections.");
  }

  const passwordHash = await bcrypt.hash(DEMO_PASSWORD, 12);
  for (const s of students) await upsertUser(s, "student", passwordHash);
  for (const t of teachers) await upsertUser(t, "teacher", passwordHash);

  if ((await Job.countDocuments()) === 0) {
    await Job.create([
      {
        title: "Physics & Math tutor for Class 10 (English Version)",
        subject: "Physics, Mathematics",
        classLevel: "Class 10",
        location: "Mirpur 10, Dhaka",
        schedule: "4 days/week, 5:00–6:30 PM",
        rate: "8000 BDT/month",
        postedBy: "Admin",
        postedByEmail: adminEmail,
        studentEmail: students[0].email,
        studentName: students[0].name,
        applicants: [
          { email: teachers[0].email, name: teachers[0].name, status: "appointed", shortlistedAt: new Date(), appointedAt: new Date(), demoClassCount: 2 },
          { email: teachers[1].email, name: teachers[1].name, status: "shortlisted", shortlistedAt: new Date() },
        ],
      },
      {
        title: "English tutor for HSC 1st year",
        subject: "English",
        classLevel: "HSC",
        location: "Dhanmondi, Dhaka",
        schedule: "3 days/week, evening",
        rate: "7000 BDT/month",
        postedBy: "Admin",
        postedByEmail: adminEmail,
        studentEmail: students[1].email,
        studentName: students[1].name,
        applicants: [{ email: teachers[2].email, name: teachers[2].name }],
      },
      {
        title: "Bangla Medium Class 5 – all subjects",
        subject: "All subjects",
        classLevel: "Class 5",
        location: "Uttara Sector 7, Dhaka",
        schedule: "5 days/week, 4:00–6:00 PM",
        rate: "6000 BDT/month",
        postedBy: "Admin",
        postedByEmail: adminEmail,
      },
    ]);
  }

  // Pending tuition requests from students to the admin, ready to accept.
  const requests = [
    { student: students[0], subject: "Biology", classLevel: "Class 10", medium: "English Version", location: "Mirpur 10, Dhaka", landmark: "Near Mirpur Stadium", schedule: "2 days/week", budget: "4000 BDT/month", details: "SSC candidate, needs help with diagrams." },
    { student: students[1], subject: "Chemistry", classLevel: "Class 9", medium: "Bangla Medium", location: "Mohammadpur, Dhaka", landmark: "Near Town Hall", schedule: "3 days/week", budget: "5000 BDT/month", details: "Looking for a female tutor if possible." },
  ];
  for (const [i, { student, ...fields }] of requests.entries()) {
    await MessageThread.findOneAndUpdate(
      { _id: threadId(student.email, adminEmail) },
      {
        $setOnInsert: {
          participants: [student.email, adminEmail].sort(),
          messages: [
            {
              from: student.email,
              to: adminEmail,
              text: `Tuition request: ${fields.subject}, ${fields.classLevel}, ${fields.medium}, ${fields.location}.`,
              tuitionRequest: {
                ...fields,
                requestId: `request:seed:${Date.now()}:${i}`,
                studentEmail: student.email,
                studentName: student.name,
                status: "pending",
              },
            },
          ],
        },
      },
      { upsert: true }
    );
  }

  if ((await Blog.countDocuments()) === 0) {
    await Blog.create([
      {
        title: "How I prepared for SSC Physics in three months",
        content: "Break the syllabus into weekly goals, solve board questions every Friday and ask your tutor to review mistakes, not just answers.",
        author: students[0].name,
        authorRole: "student",
        authorEmail: students[0].email,
        status: "approved",
        tags: ["SSC", "Physics"],
      },
      {
        title: "Five habits of tutors that guardians trust",
        content: "Arrive on time, share a short progress note after each week, keep a fixed lesson plan and be honest about what a student still finds hard.",
        author: teachers[0].name,
        authorRole: "teacher",
        authorEmail: teachers[0].email,
        status: "approved",
        tags: ["Teaching"],
      },
    ]);
  }

  if ((await Review.countDocuments()) === 0) {
    await Review.create([
      { name: students[0].name, role: "Student", rating: 5, comment: "Found a Physics tutor near Mirpur within a week." },
      { name: teachers[1].name, role: "Teacher", rating: 4, comment: "The demo class step makes the hiring process fair for both sides." },
    ]);
  }

  if ((await Complaint.countDocuments()) === 0) {
    await Complaint.create({
      authorName: teachers[2].name,
      authorEmail: teachers[2].email,
      authorRole: "teacher",
      subject: "Schedule changed after appointment",
      details: "The guardian asked to change days after I was appointed. Please help confirm the schedule.",
    });
  }

  console.log(`Seed complete. Demo password for students and teachers: ${DEMO_PASSWORD}`);
}

main()
  .catch((error) => {
    console.error("Seed failed:", error.message);
    process.exitCode = 1;
  })
  .finally(() => mongoose.connection.close());

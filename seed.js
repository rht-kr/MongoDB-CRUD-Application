require("dotenv").config();
const mongoose = require("mongoose");
const User = require("./models/User");

const MONGODB_URI = process.env.MONGODB_URI || "mongodb://127.0.0.1:27017/mongodb_crud_app";

const SAMPLE_USERS = [
  { name: "Tony Stark", email: "tony@stark.dev", age: 38, role: "Backend", city: "Mumbai", status: "Active" },
  { name: "Bruce Banner", email: "bruce@gamma.io", age: 35, role: "Full Stack", city: "Bangalore", status: "Active" },
  { name: "Peter Parker", email: "peter@daily.dev", age: 23, role: "Frontend", city: "Pune", status: "Active" },
  { name: "Aarav Sharma", email: "aarav@cloudlab.in", age: 27, role: "DevOps", city: "Hyderabad", status: "Active" },
  { name: "Priya Nair", email: "priya@studio.in", age: 26, role: "Designer", city: "Kochi", status: "Active" },
  { name: "Kabir Verma", email: "kabir@quality.dev", age: 29, role: "QA", city: "Delhi", status: "Inactive" },
];

async function seed() {
  try {
    await mongoose.connect(MONGODB_URI);
    console.log("Connected to MongoDB for seeding…");

    await User.deleteMany({});
    const inserted = await User.insertMany(SAMPLE_USERS);
    console.log(`Seeded ${inserted.length} users successfully!`);
  } catch (error) {
    console.error("Seed error:", error.message);
    process.exitCode = 1;
  } finally {
    await mongoose.disconnect();
  }
}

seed();

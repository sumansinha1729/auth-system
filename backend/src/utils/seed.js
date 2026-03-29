require("dotenv").config();
const mongoose = require("mongoose");
const User = require("../models/User");
const Task = require("../models/Task");

const seed = async () => {
  await mongoose.connect(process.env.MONGODB_URI);
  console.log("Connected to MongoDB for seeding...");

  await User.deleteMany();
  await Task.deleteMany();

  // Create admin
  const admin = await User.create({
    name: "Admin User",
    email: "admin@example.com",
    password: "admin123",
    role: "admin",
  });

  // Create regular user
  const user = await User.create({
    name: "Jane Doe",
    email: "jane@example.com",
    password: "jane1234",
    role: "user",
  });

  // Create some tasks
  await Task.insertMany([
    { title: "Set up the project", description: "Init repo and install deps", status: "done", priority: "high", owner: user._id },
    { title: "Build authentication API", status: "in-progress", priority: "high", owner: user._id },
    { title: "Write API documentation", status: "todo", priority: "medium", owner: user._id },
    { title: "Review all user submissions", status: "todo", priority: "high", owner: admin._id },
  ]);

  console.log("Seed complete!");
  console.log("  Admin  → admin@example.com / admin123");
  console.log("  User   → jane@example.com  / jane1234");
  process.exit(0);
};

seed().catch((err) => {
  console.error(err);
  process.exit(1);
});

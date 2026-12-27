const express = require("express");
const mongoose = require("mongoose");
const User = require("../models/User");

const router = express.Router();

const isValidId = (id) => mongoose.Types.ObjectId.isValid(id);

const formatError = (error) => {
  if (error.code === 11000) {
    return { status: 409, message: "A user with this email already exists." };
  }
  if (error.name === "ValidationError") {
    const firstMsg = Object.values(error.errors)[0]?.message || "Validation failed.";
    return { status: 400, message: firstMsg };
  }
  return { status: 500, message: "Internal server error." };
};

// READ ALL — supports ?search=, ?role=, ?status=, ?sort=
router.get("/", async (req, res) => {
  try {
    const { search = "", role = "", status = "", sort = "newest" } = req.query;
    const filter = {};

    if (search.trim()) {
      const regex = new RegExp(search.trim().replace(/[.*+?^${}()|[\]\\]/g, "\\$&"), "i");
      filter.$or = [{ name: regex }, { email: regex }, { city: regex }];
    }
    if (role && role !== "All") filter.role = role;
    if (status && status !== "All") filter.status = status;

    let sortObj = { createdAt: -1 };
    if (sort === "name") sortObj = { name: 1 };
    if (sort === "age-asc") sortObj = { age: 1 };
    if (sort === "age-desc") sortObj = { age: -1 };

    const users = await User.find(filter).sort(sortObj);
    return res.json({ count: users.length, data: users });
  } catch (error) {
    const formatted = formatError(error);
    return res.status(formatted.status).json({ message: formatted.message });
  }
});

// READ ONE
router.get("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  try {
    const user = await User.findById(req.params.id);
    if (!user) return res.status(404).json({ message: "User not found." });
    return res.json({ data: user });
  } catch (error) {
    const formatted = formatError(error);
    return res.status(formatted.status).json({ message: formatted.message });
  }
});

// CREATE
router.post("/", async (req, res) => {
  try {
    const { name, email, age, role, city, status } = req.body || {};
    const user = await User.create({ name, email, age: Number(age), role, city, status });
    return res.status(201).json({ message: "User created successfully.", data: user });
  } catch (error) {
    const formatted = formatError(error);
    return res.status(formatted.status).json({ message: formatted.message });
  }
});

// UPDATE
router.put("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  try {
    const { name, email, age, role, city, status } = req.body || {};
    const updated = await User.findByIdAndUpdate(
      req.params.id,
      { name, email, age: Number(age), role, city, status },
      { new: true, runValidators: true }
    );
    if (!updated) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User updated successfully.", data: updated });
  } catch (error) {
    const formatted = formatError(error);
    return res.status(formatted.status).json({ message: formatted.message });
  }
});

// DELETE
router.delete("/:id", async (req, res) => {
  if (!isValidId(req.params.id)) {
    return res.status(400).json({ message: "Invalid user ID." });
  }
  try {
    const deleted = await User.findByIdAndDelete(req.params.id);
    if (!deleted) return res.status(404).json({ message: "User not found." });
    return res.json({ message: "User deleted successfully.", data: deleted });
  } catch (error) {
    const formatted = formatError(error);
    return res.status(formatted.status).json({ message: formatted.message });
  }
});

module.exports = router;

const User = require("../models/User");
const Task = require("../models/Task");
const { sendSuccess, sendError } = require("../utils/response");

// GET /admin/users — list all users
const getAllUsers = async (req, res, next) => {
  try {
    const users = await User.find().select("-password").sort({ createdAt: -1 });
    return sendSuccess(res, 200, "Users fetched successfully", { users, count: users.length });
  } catch (err) {
    next(err);
  }
};

// GET /admin/stats — dashboard summary
const getStats = async (req, res, next) => {
  try {
    const [totalUsers, totalTasks, tasksByStatus] = await Promise.all([
      User.countDocuments(),
      Task.countDocuments(),
      Task.aggregate([{ $group: { _id: "$status", count: { $sum: 1 } } }]),
    ]);

    return sendSuccess(res, 200, "Stats fetched successfully", {
      totalUsers,
      totalTasks,
      tasksByStatus,
    });
  } catch (err) {
    next(err);
  }
};

// DELETE /admin/users/:id
const deleteUser = async (req, res, next) => {
  try {
    const user = await User.findById(req.params.id);
    if (!user) {
      return sendError(res, 404, "User not found.");
    }
    if (user._id.toString() === req.user._id.toString()) {
      return sendError(res, 400, "You cannot delete your own account.");
    }

    await user.deleteOne();
    await Task.deleteMany({ owner: req.params.id }); // clean up their tasks too

    return sendSuccess(res, 200, "User and their tasks deleted successfully");
  } catch (err) {
    next(err);
  }
};

module.exports = { getAllUsers, getStats, deleteUser };

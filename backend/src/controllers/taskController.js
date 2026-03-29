const Task = require("../models/Task");
const { sendSuccess, sendError } = require("../utils/response");

// GET /tasks — users see their own, admins see all
const getTasks = async (req, res, next) => {
  try {
    const filter = req.user.role === "admin" ? {} : { owner: req.user._id };

    const tasks = await Task.find(filter)
      .populate("owner", "name email")
      .sort({ createdAt: -1 });

    return sendSuccess(res, 200, "Tasks fetched successfully", { tasks, count: tasks.length });
  } catch (err) {
    next(err);
  }
};

// GET /tasks/:id
const getTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id).populate("owner", "name email");

    if (!task) {
      return sendError(res, 404, "Task not found.");
    }

    // Non-admins can only view their own tasks
    if (req.user.role !== "admin" && task.owner._id.toString() !== req.user._id.toString()) {
      return sendError(res, 403, "You do not have access to this task.");
    }

    return sendSuccess(res, 200, "Task fetched successfully", { task });
  } catch (err) {
    next(err);
  }
};

// POST /tasks
const createTask = async (req, res, next) => {
  try {
    const { title, description, status, priority } = req.body;

    const task = await Task.create({
      title,
      description,
      status,
      priority,
      owner: req.user._id,
    });

    return sendSuccess(res, 201, "Task created successfully", { task });
  } catch (err) {
    next(err);
  }
};

// PATCH /tasks/:id
const updateTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return sendError(res, 404, "Task not found.");
    }

    if (req.user.role !== "admin" && task.owner.toString() !== req.user._id.toString()) {
      return sendError(res, 403, "You can only update your own tasks.");
    }

    const updated = await Task.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true,
    });

    return sendSuccess(res, 200, "Task updated successfully", { task: updated });
  } catch (err) {
    next(err);
  }
};

// DELETE /tasks/:id
const deleteTask = async (req, res, next) => {
  try {
    const task = await Task.findById(req.params.id);

    if (!task) {
      return sendError(res, 404, "Task not found.");
    }

    if (req.user.role !== "admin" && task.owner.toString() !== req.user._id.toString()) {
      return sendError(res, 403, "You can only delete your own tasks.");
    }

    await task.deleteOne();

    return sendSuccess(res, 200, "Task deleted successfully");
  } catch (err) {
    next(err);
  }
};

module.exports = { getTasks, getTask, createTask, updateTask, deleteTask };

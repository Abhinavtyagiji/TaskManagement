const Task = require("../models/Task");
const User = require("../models/User");

const canAssignTask = async (currentUser, assigneeId) => {
  if (currentUser.role === "Manager") {
    return true;
  }

  if (currentUser.role === "Team Lead") {
    if (assigneeId.toString() === currentUser._id.toString()) {
      return true;
    }
    const employee = await User.findOne({ _id: assigneeId, teamLeadId: currentUser._id });
    return !!employee;
  }

  return assigneeId.toString() === currentUser._id.toString();
};

const canAccessTask = async (currentUser, task) => {
  if (currentUser.role === "Manager") {
    return true;
  }

  if (currentUser.role === "Team Lead") {
    if (
      task.createdBy.toString() === currentUser._id.toString() ||
      task.assignedTo.toString() === currentUser._id.toString()
    ) {
      return true;
    }
    const employee = await User.findOne({
      _id: task.assignedTo,
      teamLeadId: currentUser._id,
    });
    return !!employee;
  }

  return (
    task.createdBy.toString() === currentUser._id.toString() ||
    task.assignedTo.toString() === currentUser._id.toString()
  );
};

const createTask = async (req, res) => {
  try {
    const { title, description, status, assignedTo } = req.body;

    if (!title) {
      return res.status(400).json({ message: "Title is required" });
    }

    let finalAssignee = req.user._id;
    if (assignedTo) {
      const allowed = await canAssignTask(req.user, assignedTo);
      if (!allowed) {
        return res.status(403).json({ message: "You cannot assign task to this user" });
      }
      finalAssignee = assignedTo;
    }

    const task = await Task.create({
      title,
      description,
      status: status || "pending",
      createdBy: req.user._id,
      assignedTo: finalAssignee,
    });

    const populated = await Task.findById(task._id)
      .populate("createdBy", "username role")
      .populate("assignedTo", "username role");

    return res.status(201).json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getTasks = async (req, res) => {
  try {
    const { status } = req.query;
    const filter = {};

    if (status && ["pending", "completed"].includes(status)) {
      filter.status = status;
    }

    if (req.user.role === "Manager") {
      // manager can see all tasks
    } else if (req.user.role === "Team Lead") {
      const teamMembers = await User.find({ teamLeadId: req.user._id }).select("_id");
      const teamMemberIds = teamMembers.map((member) => member._id);
      filter.$or = [{ assignedTo: req.user._id }, { assignedTo: { $in: teamMemberIds } }];
    } else {
      filter.$or = [{ assignedTo: req.user._id }, { createdBy: req.user._id }];
    }

    const tasks = await Task.find(filter)
      .sort({ createdAt: -1 })
      .populate("createdBy", "username role")
      .populate("assignedTo", "username role");

    return res.json(tasks);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const updateTask = async (req, res) => {
  try {
    const { id } = req.params;
    const { title, description, status, assignedTo } = req.body;

    const task = await Task.findById(id);
    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const access = await canAccessTask(req.user, task);
    if (!access) {
      return res.status(403).json({ message: "You cannot modify this task" });
    }

    if (assignedTo) {
      const allowed = await canAssignTask(req.user, assignedTo);
      if (!allowed) {
        return res.status(403).json({ message: "You cannot assign task to this user" });
      }
      task.assignedTo = assignedTo;
    }

    if (title !== undefined) task.title = title;
    if (description !== undefined) task.description = description;
    if (status && ["pending", "completed"].includes(status)) task.status = status;

    await task.save();

    const populated = await Task.findById(task._id)
      .populate("createdBy", "username role")
      .populate("assignedTo", "username role");

    return res.json(populated);
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const deleteTask = async (req, res) => {
  try {
    const { id } = req.params;
    const task = await Task.findById(id);

    if (!task) {
      return res.status(404).json({ message: "Task not found" });
    }

    const access = await canAccessTask(req.user, task);
    if (!access) {
      return res.status(403).json({ message: "You cannot delete this task" });
    }

    await Task.findByIdAndDelete(id);
    return res.json({ message: "Task deleted successfully" });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { createTask, getTasks, updateTask, deleteTask };

const User = require("../models/User");
const Task = require("../models/Task");

const getAllUsers = async (req, res) => {
  if (req.user.role !== "Manager") {
    return res.status(403).json({ message: "Only manager can view all users" });
  }

  const users = await User.find().select("-password");
  return res.json(users);
};

const getManagerDashboard = async (req, res) => {
  if (req.user.role !== "Manager") {
    return res.status(403).json({ message: "Only manager can view dashboard" });
  }

  const teamLeads = await User.find({
    role: "Team Lead",
    managerId: req.user._id,
  }).select("-password");

  const leadIds = teamLeads.map((lead) => lead._id);
  const employees = await User.find({
    role: "Employee",
    teamLeadId: { $in: leadIds },
  }).select("_id username teamLeadId");

  const tasks = await Task.find({
    $or: [{ assignedTo: { $in: leadIds } }, { assignedTo: { $in: employees.map((e) => e._id) } }],
  })
    .populate("assignedTo", "username role teamLeadId")
    .populate("createdBy", "username role");

  const grouped = teamLeads.map((lead) => {
    const memberIds = employees
      .filter((emp) => emp.teamLeadId?.toString() === lead._id.toString())
      .map((emp) => emp._id.toString());

    const leadTasks = tasks.filter((task) => {
      const assigneeId = task.assignedTo?._id?.toString();
      return assigneeId === lead._id.toString() || memberIds.includes(assigneeId);
    });

    return {
      teamLead: lead,
      tasks: leadTasks,
    };
  });

  return res.json(grouped);
};

const getAssignableUsers = async (req, res) => {
  let users = [];

  if (req.user.role === "Manager") {
    users = await User.find({
      _id: { $ne: req.user._id },
    }).select("_id username role");
  } else if (req.user.role === "Team Lead") {
    users = await User.find({
      $or: [{ _id: req.user._id }, { teamLeadId: req.user._id }],
    }).select("_id username role");
  } else {
    users = await User.find({ _id: req.user._id }).select("_id username role");
  }

  return res.json(users);
};

module.exports = { getAllUsers, getManagerDashboard, getAssignableUsers };

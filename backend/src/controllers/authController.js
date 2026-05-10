const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const User = require("../models/User");

const generateToken = (id) =>
  jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "7d" });

const register = async (req, res) => {
  try {
    const { username, email, password, role, managerId, teamLeadId } = req.body;

    if (!username || !email || !password || !role) {
      return res.status(400).json({ message: "All required fields must be filled" });
    }

    if (!["Manager", "Team Lead", "Employee"].includes(role)) {
      return res.status(400).json({ message: "Invalid role selected" });
    }

    const existingUser = await User.findOne({ email });
    if (existingUser) {
      return res.status(400).json({ message: "Email already exists" });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    let finalManagerId = null;
    let finalTeamLeadId = null;

    if (role === "Team Lead") {
      if (!managerId) {
        return res.status(400).json({ message: "Team Lead must have a manager" });
      }
      const manager = await User.findById(managerId);
      if (!manager || manager.role !== "Manager") {
        return res.status(400).json({ message: "Valid manager is required" });
      }
      finalManagerId = manager._id;
    }

    if (role === "Employee") {
      if (!teamLeadId) {
        return res.status(400).json({ message: "Employee must have a team lead" });
      }
      const lead = await User.findById(teamLeadId);
      if (!lead || lead.role !== "Team Lead") {
        return res.status(400).json({ message: "Valid team lead is required" });
      }
      finalTeamLeadId = lead._id;
      finalManagerId = lead.managerId || null;
    }

    const user = await User.create({
      username,
      email,
      password: hashedPassword,
      role,
      managerId: finalManagerId,
      teamLeadId: finalTeamLeadId,
    });

    return res.status(201).json({
      message: "User registered successfully",
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const login = async (req, res) => {
  try {
    const { email, password } = req.body;

    if (!email || !password) {
      return res.status(400).json({ message: "Email and password are required" });
    }

    const user = await User.findOne({ email });
    if (!user) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    const isPasswordValid = await bcrypt.compare(password, user.password);
    if (!isPasswordValid) {
      return res.status(401).json({ message: "Invalid credentials" });
    }

    return res.json({
      message: "Login successful",
      token: generateToken(user._id),
      user: {
        _id: user._id,
        username: user.username,
        email: user.email,
        role: user.role,
        managerId: user.managerId,
        teamLeadId: user.teamLeadId,
      },
    });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

const getRegistrationOptions = async (req, res) => {
  try {
    const managers = await User.find({ role: "Manager" }).select("_id username email role");
    const teamLeads = await User.find({ role: "Team Lead" }).select("_id username email role");
    return res.json({ managers, teamLeads });
  } catch (error) {
    return res.status(500).json({ message: error.message });
  }
};

module.exports = { register, login, getRegistrationOptions };

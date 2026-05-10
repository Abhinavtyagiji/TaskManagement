const express = require("express");
const {
  getAllUsers,
  getManagerDashboard,
  getAssignableUsers,
} = require("../controllers/userController");
const { protect } = require("../middleware/authMiddleware");

const router = express.Router();

router.use(protect);
router.get("/", getAllUsers);
router.get("/manager-dashboard", getManagerDashboard);
router.get("/assignable", getAssignableUsers);

module.exports = router;

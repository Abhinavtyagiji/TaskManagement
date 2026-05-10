const express = require("express");
const { register, login, getRegistrationOptions } = require("../controllers/authController");

const router = express.Router();

router.post("/register", register);
router.post("/login", login);
router.get("/register-options", getRegistrationOptions);

module.exports = router;

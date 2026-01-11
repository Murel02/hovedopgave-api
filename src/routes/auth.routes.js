const express = require("express");
const router = express.Router();
const authController = require("../controllers/auth.controller");

router.post("/login", authController.login); // POST /auth/login
router.post("/logout", authController.logout); // POST /auth/logout (valgfri men nice)

module.exports = router;

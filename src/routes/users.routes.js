const express = require("express");
const router = express.Router();
const usersController = require("../controllers/users.controller");

router.post("/", usersController.createUser); // POST /users
router.get("/:id", usersController.getUserById); // GET /users/:id

module.exports = router;

const express = require("express");
const router = express.Router();

const uiController = require("../controllers/ui.controller");

router.get("/", (req, res) => res.redirect("/login"));

router.get("/login", uiController.showLogin);
router.post("/login", uiController.handleLogin);

router.post("/logout", uiController.handleLogout);

router.get("/tasks", uiController.showTasks);
router.post("/tasks", uiController.createTaskFromForm);
router.post("/tasks/:id/status", uiController.updateTaskStatusFromForm);
router.post("/tasks/:id/delete", uiController.deleteTaskFromForm);

module.exports = router;

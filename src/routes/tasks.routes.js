const express = require("express");
const router = express.Router();
const tasksController = require("../controllers/tasks.controller");
const requireAuth = require("../middleware/requireAuth");

// Beskyt alle task routes
router.use(requireAuth);

router.post("/", tasksController.createTask); // POST /tasks
router.get("/my", tasksController.getMyTasks); // GET /tasks/my
router.put("/:id", tasksController.updateTask); // PUT /tasks/:id
router.delete("/:id", tasksController.deleteTask); // DELETE /tasks/:id

module.exports = router;

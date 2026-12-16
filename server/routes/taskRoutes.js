const express = require("express");
const taskController = require("../controllers/taskController");
const validateTask = require("../middleware/validateTask");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", taskController.getAllTasks);
router.get("/:id", taskController.getTaskById);
router.post("/", validateTask, taskController.createTask);
router.put("/:id", validateTask, taskController.replaceTask);
router.patch("/:id", validateTask, taskController.updateTask);
router.delete("/:id", taskController.deleteTask);

module.exports = router;

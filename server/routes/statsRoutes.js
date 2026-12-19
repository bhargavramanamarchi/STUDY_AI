const express = require("express");
const statsController = require("../controllers/statsController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/tasks", statsController.getTaskStats);
router.get("/subjects", statsController.getSubjectBreakdown);
router.get("/weekly", statsController.getWeeklyProgress);
router.get("/dashboard", statsController.getDashboardStats);

module.exports = router;

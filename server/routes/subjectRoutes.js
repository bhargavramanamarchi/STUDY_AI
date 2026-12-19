const express = require("express");
const subjectController = require("../controllers/subjectController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.get("/", subjectController.getAllSubjects);
router.get("/:id", subjectController.getSubjectById);
router.post("/", subjectController.createSubject);
router.patch("/:id", subjectController.updateSubject);
router.delete("/:id", subjectController.deleteSubject);

module.exports = router;

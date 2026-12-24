const express = require("express");
const aiController = require("../controllers/aiController");
const { protect } = require("../middleware/auth");

const router = express.Router();

router.use(protect);

router.post("/explain", aiController.explain);
router.post("/quiz", aiController.quiz);
router.post("/summary", aiController.summary);
router.post("/recommend", aiController.recommend);

module.exports = router;

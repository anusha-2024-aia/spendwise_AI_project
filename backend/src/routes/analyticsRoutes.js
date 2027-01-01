import { Router } from "express";
import {
  getAnalyticsSummary,
  getAnalyticsInsights,
  getAnalyticsPredictions,
} from "../controllers/analyticsController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

router.get("/summary", getAnalyticsSummary);
router.get("/insights", getAnalyticsInsights);
router.get("/predictions", getAnalyticsPredictions);

export default router;

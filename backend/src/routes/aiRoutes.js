import { Router } from "express";
import { chatWithAssistant, generateAiInsights } from "../controllers/aiController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

router.post("/chat", chatWithAssistant);
router.get("/insights", generateAiInsights);

export default router;

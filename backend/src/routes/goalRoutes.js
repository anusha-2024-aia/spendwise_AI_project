import { Router } from "express";
import {
  getGoals,
  createGoal,
  updateGoal,
  contributeToGoal,
  deleteGoal,
} from "../controllers/goalController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

router.route("/").get(getGoals).post(createGoal);
router.post("/:id/contribute", contributeToGoal);
router.route("/:id").put(updateGoal).delete(deleteGoal);

export default router;

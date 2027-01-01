import { Router } from "express";
import {
  getBudgets,
  updateOverallBudget,
  createBudget,
  updateBudget,
  deleteBudget,
} from "../controllers/budgetController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();
router.use(protect);

router.put("/overall", updateOverallBudget);
router.route("/").get(getBudgets).post(createBudget);
router.route("/:id").put(updateBudget).delete(deleteBudget);

export default router;

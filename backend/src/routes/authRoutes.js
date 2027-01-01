import { Router } from "express";
import {
  registerUser,
  loginUser,
  getMe,
  updateProfile,
  updateSettings,
  changePassword,
  deleteAccount,
} from "../controllers/authController.js";
import { protect } from "../middleware/authMiddleware.js";

const router = Router();

router.post("/register", registerUser);
router.post("/login", loginUser);

router.get("/me", protect, getMe);
router.put("/profile", protect, updateProfile);
router.put("/settings", protect, updateSettings);
router.put("/password", protect, changePassword);
router.delete("/account", protect, deleteAccount);

export default router;

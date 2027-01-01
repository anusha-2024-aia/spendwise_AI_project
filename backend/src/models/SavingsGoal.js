import mongoose from "mongoose";

const savingsGoalSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Goal name is required."],
      trim: true,
      maxlength: [80, "Goal name must be 80 characters or fewer."],
    },
    targetAmount: {
      type: Number,
      required: [true, "Target amount is required."],
      min: [1, "Target amount must be greater than 0."],
    },
    currentAmount: {
      type: Number,
      default: 0,
      min: [0, "Current saved amount cannot be negative."],
    },
    targetDate: {
      type: String,
      default: "",
    },
  },
  { timestamps: true }
);

savingsGoalSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("SavingsGoal", savingsGoalSchema);

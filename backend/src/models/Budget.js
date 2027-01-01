import mongoose from "mongoose";

const budgetSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    category: {
      type: String,
      required: [true, "Budget category is required."],
      trim: true,
    },
    limit: {
      type: Number,
      required: [true, "Monthly limit is required."],
      min: [1, "Budget limit must be at least 1."],
    },
  },
  { timestamps: true }
);

// One budget limit per category per user
budgetSchema.index({ user: 1, category: 1 }, { unique: true });

budgetSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Budget", budgetSchema);

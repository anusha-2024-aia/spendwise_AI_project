import mongoose from "mongoose";

const categorySchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    name: {
      type: String,
      required: [true, "Category name is required."],
      trim: true,
      maxlength: [40, "Category name must be 40 characters or fewer."],
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Category type is required."],
    },
    isDefault: {
      type: Boolean,
      default: false,
    },
  },
  { timestamps: true }
);

// Prevent duplicate category names of the same type for the same user
categorySchema.index({ user: 1, type: 1, name: 1 }, { unique: true });

categorySchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Category", categorySchema);

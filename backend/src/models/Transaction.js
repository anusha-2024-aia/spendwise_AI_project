import mongoose from "mongoose";

const transactionSchema = new mongoose.Schema(
  {
    user: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true,
    },
    title: {
      type: String,
      required: [true, "Transaction title is required."],
      trim: true,
      maxlength: [100, "Title must be 100 characters or fewer."],
    },
    type: {
      type: String,
      enum: ["income", "expense"],
      required: [true, "Transaction type is required."],
    },
    category: {
      type: String,
      required: [true, "Category is required."],
      trim: true,
      maxlength: [40, "Category name is too long."],
    },
    amount: {
      type: Number,
      required: [true, "Amount is required."],
      min: [0.01, "Amount must be greater than 0."],
    },
    date: {
      type: String, // Stored as "YYYY-MM-DD" to match frontend date inputs cleanly without timezone shift
      required: [true, "Date is required."],
      match: [/^\d{4}-\d{2}-\d{2}$/, "Date must use YYYY-MM-DD format."],
      index: true,
    },
    paymentMethod: {
      type: String,
      default: "UPI",
      trim: true,
    },
    description: {
      type: String,
      default: "",
      trim: true,
      maxlength: [300, "Description must be 300 characters or fewer."],
    },
  },
  { timestamps: true }
);

// Compound index speeds up per-user history & date-range queries
transactionSchema.index({ user: 1, date: -1 });

// Format MongoDB _id as id so the existing React frontend works seamlessly
transactionSchema.set("toJSON", {
  transform: (_doc, ret) => {
    ret.id = ret._id.toString();
    delete ret._id;
    delete ret.__v;
    return ret;
  },
});

export default mongoose.model("Transaction", transactionSchema);

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: [true, "Full name is required."],
      trim: true,
      maxlength: [80, "Name must be 80 characters or fewer."],
    },
    email: {
      type: String,
      required: [true, "Email address is required."],
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^[^\s@]+@[^\s@]+\.[^\s@]+$/, "Please enter a valid email address."],
    },
    password: {
      type: String,
      required: [true, "Password is required."],
      minlength: [8, "Password must be at least 8 characters long."],
      select: false, // Never return password hash by default in queries
    },
    overallBudgetLimit: {
      type: Number,
      default: 0,
      min: [0, "Budget limit cannot be negative."],
    },
    settings: {
      currency: { type: String, enum: ["INR", "USD", "EUR"], default: "INR" },
      theme: { type: String, enum: ["light", "dark"], default: "light" },
      dateFormat: {
        type: String,
        enum: ["DD MMM YYYY", "DD/MM/YYYY", "YYYY-MM-DD"],
        default: "DD MMM YYYY",
      },
      budgetAlerts: { type: Boolean, default: true },
      weeklySummary: { type: Boolean, default: true },
    },
  },
  { timestamps: true }
);

// Hash password automatically before saving when it is new or modified
// (Mongoose 9 async middleware returns a Promise and no longer uses a next() callback)
userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  const salt = await bcrypt.genSalt(10);
  this.password = await bcrypt.hash(this.password, salt);
});

// Compare plain-text login password with stored bcrypt hash
userSchema.methods.matchPassword = function matchPassword(enteredPassword) {
  return bcrypt.compare(enteredPassword, this.password);
};

// Return safe user object without password
userSchema.methods.toSafeObject = function toSafeObject() {
  return {
    id: this._id,
    name: this.name,
    email: this.email,
    overallBudgetLimit: this.overallBudgetLimit,
    settings: this.settings,
  };
};

export default mongoose.model("User", userSchema);

import mongoose from "mongoose";
import bcrypt from "bcryptjs";

const userSchema = new mongoose.Schema(
  {
    name: { type: String, required: true, trim: true, minlength: 2, maxlength: 50 },
    email: { type: String, required: true, unique: true, lowercase: true, trim: true, index: true },
    password: { type: String, required: true, select: false },
    refreshToken: { type: String, default: null, select: false },
    // Daily AI usage for this user
    usage: {
      day: { type: String, default: null }, // date of the last usage, e.g. "2026-12-01"
      tokens: { type: Number, default: 0 }, // total tokens used on that day
    },
  },
  { timestamps: true },
);

userSchema.pre("save", async function hashPassword() {
  if (!this.isModified("password")) return;
  this.password = await bcrypt.hash(this.password, 10);
});

userSchema.methods.comparePassword = function comparePassword(password) {
  return bcrypt.compare(password, this.password);
};

export const UserModel = mongoose.model("User", userSchema);
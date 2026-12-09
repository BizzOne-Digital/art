import { Schema, models, model } from "mongoose";

/** Admin login. Only a bcrypt hash of the password is stored. */
const AdminUserSchema = new Schema(
  {
    email: { type: String, required: true, unique: true, lowercase: true, trim: true },
    passwordHash: { type: String, required: true },
  },
  { timestamps: true }
);

export const AdminUserModel =
  models.AdminUser || model("AdminUser", AdminUserSchema);

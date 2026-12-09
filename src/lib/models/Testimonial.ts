import { Schema, models, model } from "mongoose";

const TestimonialSchema = new Schema(
  {
    id: { type: String, required: true, unique: true, index: true },
    name: { type: String, required: true },
    role: { type: String, default: "" },
    quote: { type: String, required: true },
    image: { type: String, default: "" },
    order: { type: Number, default: 0 },
  },
  { timestamps: true }
);

export const TestimonialModel =
  models.Testimonial || model("Testimonial", TestimonialSchema);

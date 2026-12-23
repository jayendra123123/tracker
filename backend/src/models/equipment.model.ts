import mongoose from "mongoose";

const equipmentSchema = new mongoose.Schema(
  {
    name: {
      type: String,
      required: true,
      trim: true,
      maxlength: 100
    },
    type: {
      type: String,
      required: true,
      trim: true,
      maxlength: 60
    },
    status: {
      type: String,
      enum: ["operational", "maintenance", "offline"],
      default: "operational",
      required: true
    }
  },
  { timestamps: true }
);

export default mongoose.model("Equipment", equipmentSchema);
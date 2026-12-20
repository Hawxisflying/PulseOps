import mongoose, { Schema } from "mongoose";

const endpointSchema = new Schema(
  {
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true,
      index: true
    },
    name: {
      type: String,
      required: true,
      trim: true
    },
    url: {
      type: String,
      required: true
    },
    method: {
      type: String,
      enum: ["GET", "HEAD"],
      default: "GET"
    },
    interval: {
      type: Number,
      default: 60,
      min: 30
    },
    timeout: {
      type: Number,
      default: 5000
    },
    expectedStatus: {
      type: Number,
      default: 200
    },
    status: {
      type: String,
      enum: ["up", "down", "unknown"],
      default: "unknown"
    },
    isActive: {
      type: Boolean,
      default: true
    },
    lastCheckedAt: {
      type: Date,
      default: null
    },
    responseTime: {
      type: Number,
      default: null
    }
  },
  {
    timestamps: true
  }
);

export default mongoose.model("Endpoint", endpointSchema);
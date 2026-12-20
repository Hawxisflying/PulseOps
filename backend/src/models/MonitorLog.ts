import mongoose, { Schema } from "mongoose";

const monitorLogSchema = new Schema(
  {
    endpointId: {
      type: Schema.Types.ObjectId,
      ref: "Endpoint",
      required: true
    },
    status: {
      type: String,
      enum: ["up", "down"],
      required: true
    },
    statusCode: {
      type: Number,
      default: null
    },
    responseTime: {
      type: Number,
      required: true
    },
    errorMessage: {
      type: String,
      default: null
    },
    checkedAt: {
      type: Date,
      default: Date.now
    }
  },
  {
    timestamps: true
  }
);

monitorLogSchema.index({
  endpointId: 1,
  checkedAt: -1
});

monitorLogSchema.index(
  { checkedAt: 1 },
  { expireAfterSeconds: 30 * 24 * 60 * 60 }
);

export default mongoose.model("MonitorLog", monitorLogSchema);
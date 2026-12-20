import mongoose, { Schema } from "mongoose";

const incidentSchema = new Schema(
  {
    endpointId: {
      type: Schema.Types.ObjectId,
      ref: "Endpoint",
      required: true
    },
    userId: {
      type: Schema.Types.ObjectId,
      ref: "User",
      required: true
    },
    status: {
      type: String,
      enum: ["open", "resolved"],
      default: "open"
    },
    reason: {
      type: String,
      required: true
    },
    startedAt: {
      type: Date,
      default: Date.now
    },
    resolvedAt: {
      type: Date,
      default: null
    },
    duration: {
      type: Number,
      default: null
    }
  },
  {
    timestamps: true
  }
);

incidentSchema.index({ endpointId: 1, status: 1 });

incidentSchema.index(
  { endpointId: 1 },
  {
    unique: true,
    partialFilterExpression: {
      status: "open"
    }
  }
);

export default mongoose.model("Incident", incidentSchema);  
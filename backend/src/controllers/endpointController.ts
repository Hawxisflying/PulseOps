import { Response } from "express";
import { z } from "zod";
import mongoose from "mongoose";
import Endpoint from "../models/Endpoint";
import { validateUrl } from "../utils/safeUrl";
import MonitorLog from "../models/MonitorLog";
import Incident from "../models/Incident";
import { AuthRequest } from "../middleware/authMiddleware";

const endpointSchema = z.object({
  name: z.string().trim().min(2).max(100),
  url: z.string().url().refine(
    (value) => /^https?:\/\//i.test(value),
    "Only HTTP and HTTPS URLs are allowed"
  ),
  method: z.enum(["GET", "HEAD"]).default("GET"),
  interval: z.number().int().min(30).max(86400).default(60),
  timeout: z.number().int().min(1000).max(30000).default(5000),
  expectedStatus: z.number().int().min(100).max(599).default(200),
  isActive: z.boolean().default(true)
});

const updateSchema = z.object({
  name: z.string().trim().min(2).max(100).optional(),

  url: z.string().url().refine(
    value => /^https?:\/\//i.test(value),
    "Only HTTP and HTTPS URLs are allowed"
  ).optional(),

  method: z.enum(["GET", "HEAD"]).optional(),

  interval: z.number().int()
    .min(30).max(86400).optional(),

  timeout: z.number().int()
    .min(1000).max(30000).optional(),

  expectedStatus: z.number().int()
    .min(100).max(599).optional(),

  isActive: z.boolean().optional()
});

// CREATE
export const createEndpoint = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const result = endpointSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }
    try {
      await validateUrl(result.data.url);
    } catch {
      res.status(400).json({
        success: false,
        message: "Invalid or restricted endpoint URL"
      });
      return;
    }
    try {
      await validateUrl(result.data.url);
    } catch {
      res.status(400).json({
        success: false,
        message: "Invalid or restricted endpoint URL"
      });
      return;
    }

    const endpoint = await Endpoint.create({
      ...result.data,
      userId: req.user!.userId
    });

    res.status(201).json({
      success: true,
      message: "Endpoint created successfully",
      endpoint
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to create endpoint"
    });
  }
};

// READ ALL
export const getEndpoints = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const endpoints = await Endpoint.find({
      userId: req.user!.userId
    }).sort({ createdAt: -1 });

    res.json({
      success: true,
      count: endpoints.length,
      endpoints
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to fetch endpoints"
    });
  }
};

// UPDATE
export const updateEndpoint = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid endpoint ID"
      });
      return;
    }

    const result = updateSchema.safeParse(req.body);

    if (!result.success) {
      res.status(400).json({
        success: false,
        errors: result.error.issues
      });
      return;
    }

    if (result.data.url) {
      try {
        await validateUrl(result.data.url);
      } catch {
        res.status(400).json({
          success: false,
          message: "Invalid or restricted endpoint URL"
        });
        return;
      }
    }

    const endpoint = await Endpoint.findOneAndUpdate(
      {
        _id: id,
        userId: req.user!.userId
      },
      { $set: result.data },
      { new: true, runValidators: true }
    );

    if (!endpoint) {
      res.status(404).json({
        success: false,
        message: "Endpoint not found"
      });
      return;
    }

    res.json({
      success: true,
      message: "Endpoint updated successfully",
      endpoint
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to update endpoint"
    });
  }
};

// DELETE
export const deleteEndpoint = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = String(req.params.id);

    if (!mongoose.isValidObjectId(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid endpoint ID"
      });
      return;
    }

    const endpoint = await Endpoint.findOneAndDelete({
      _id: id,
      userId: req.user!.userId
    });

    if (!endpoint) {
      res.status(404).json({
        success: false,
        message: "Endpoint not found"
      });
      return;
    }
    await Promise.all([
      MonitorLog.deleteMany({
        endpointId: endpoint._id
      }),
      Incident.deleteMany({
        endpointId: endpoint._id,
        userId: req.user!.userId
      })
    ]);

    res.json({
      success: true,
      message: "Endpoint deleted successfully"
    });
  } catch {
    res.status(500).json({
      success: false,
      message: "Failed to delete endpoint"
    });
  }
};
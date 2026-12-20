import { Response } from "express";
import { Types } from "mongoose";
import { AuthRequest } from "../middleware/authMiddleware";
import Endpoint from "../models/Endpoint";
import MonitorLog from "../models/MonitorLog";
import Incident from "../models/Incident";

export const getDashboard = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const userId = req.user!.userId;

    const endpoints = await Endpoint.find({ userId });
    const endpointIds = endpoints.map(e => e._id);

    const since = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const stats = await MonitorLog.aggregate([
      {
        $match: {
          endpointId: { $in: endpointIds },
          checkedAt: { $gte: since }
        }
      },
      {
        $group: {
          _id: null,
          totalChecks: { $sum: 1 },
          successfulChecks: {
            $sum: {
              $cond: [
                { $eq: ["$status", "up"] },
                1,
                0
              ]
            }
          },
          avgResponseTime: { $avg: "$responseTime" }
        }
      }
    ]);

    const data = stats[0];

    const activeEndpointIds = endpoints
      .filter(e => e.isActive)
      .map(e => e._id);

    const openIncidents = await Incident.countDocuments({
      userId,
      endpointId: { $in: activeEndpointIds },
      status: "open"
    });

    res.json({
      success: true,
      data: {
        totalEndpoints: endpoints.length,
        activeEndpoints: endpoints.filter(
          e => e.isActive
        ).length,
        upEndpoints: endpoints.filter(
          e => e.isActive && e.status === "up"
        ).length,
        downEndpoints: endpoints.filter(
          e => e.isActive && e.status === "down"
        ).length,
        openIncidents,
        totalChecks: data?.totalChecks || 0,
        uptime: data?.totalChecks
          ? Number(
            (
              data.successfulChecks /
              data.totalChecks * 100
            ).toFixed(2)
          )
          : null,
        avgResponseTime: data
          ? Math.round(data.avgResponseTime)
          : null
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load dashboard"
    });
  }
};

export const getEndpointHistory = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const id = String(req.params.id);

    if (!Types.ObjectId.isValid(id)) {
      res.status(400).json({
        success: false,
        message: "Invalid endpoint ID"
      });
      return;
    }

    const endpoint = await Endpoint.findOne({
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

    const logs = await MonitorLog.find({
      endpointId: endpoint._id
    })
      .sort({ checkedAt: -1 })
      .limit(100);

    const since = new Date(
      Date.now() - 24 * 60 * 60 * 1000
    );

    const stats = await MonitorLog.aggregate([
      {
        $match: {
          endpointId: endpoint._id,
          checkedAt: { $gte: since }
        }
      },
      {
        $group: {
          _id: null,
          total: { $sum: 1 },
          successful: {
            $sum: {
              $cond: [
                { $eq: ["$status", "up"] },
                1,
                0
              ]
            }
          },
          average: { $avg: "$responseTime" },
          minimum: { $min: "$responseTime" },
          maximum: { $max: "$responseTime" }
        }
      }
    ]);

    const data = stats[0];

    res.json({
      success: true,
      data: {
        endpoint,
        totalChecks: data?.total || 0,
        uptime: data?.total
          ? Number(
            (
              data.successful /
              data.total * 100
            ).toFixed(2)
          )
          : null,
        avgResponseTime: data
          ? Math.round(data.average)
          : null,
        minResponseTime: data?.minimum ?? null,
        maxResponseTime: data?.maximum ?? null,
        logs
      }
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load monitoring history"
    });
  }
};

export const getIncidents = async (
  req: AuthRequest,
  res: Response
) => {
  try {
    const endpoints = await Endpoint.find({
      userId: req.user!.userId
    }).select("_id");

    const filter: Record<string, unknown> = {
      userId: req.user!.userId,
      endpointId: {
        $in: endpoints.map(endpoint => endpoint._id)
      }
    };

    const status = req.query.status;

    if (status === "open" || status === "resolved") {
      filter.status = status;
    }

    const incidents = await Incident.find(filter)
      .populate("endpointId", "name url isActive")
      .sort({ startedAt: -1 })
      .limit(100);

    res.json({
      success: true,
      data: incidents
    });
  } catch (error) {
    res.status(500).json({
      success: false,
      message: "Unable to load incidents"
    });
  }
};
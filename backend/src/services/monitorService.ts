import axios from "axios";
import http from "node:http";
import https from "node:https";
import Endpoint from "../models/Endpoint";
import MonitorLog from "../models/MonitorLog";
import Incident from "../models/Incident";
import { validateUrl } from "../utils/safeUrl";
import {
    emitMonitorUpdate,
    emitIncidentNotification
} from "../config/socket";

export const checkEndpoint = async (endpointId: string) => {
    const endpoint = await Endpoint.findById(endpointId);

    if (!endpoint || !endpoint.isActive) {
        return;
    }

    const start = Date.now();

    let status: "up" | "down" = "down";
    let statusCode: number | null = null;
    let errorMessage: string | null = null;

    try {
        const target = await validateUrl(endpoint.url);

        const lookup = (
            _hostname: string,
            options: any,
            callback: any
        ) => {
            if (options.all) {
                callback(null, [{
                    address: target.address,
                    family: target.family
                }]);
            } else {
                callback(null, target.address, target.family);
            }
        };

        const httpAgent = new http.Agent({ lookup });
        const httpsAgent = new https.Agent({ lookup });

        try {
            const response = await axios({
                url: target.url.toString(),
                method: endpoint.method,
                timeout: endpoint.timeout,
                maxRedirects: 0,
                proxy: false,
                httpAgent,
                httpsAgent,
                responseType: "stream",
                validateStatus: () => true,
                headers: {
                    "User-Agent": "PulseOps-Monitor/1.0"
                }
            });

            statusCode = response.status;
            response.data.destroy();

            status =
                statusCode === endpoint.expectedStatus
                    ? "up"
                    : "down";

            if (status === "down") {
                errorMessage = `Unexpected HTTP status: ${statusCode}`;
            }
        } finally {
            httpAgent.destroy();
            httpsAgent.destroy();
        }
    } catch (error) {
        errorMessage =
            error instanceof Error
                ? error.message
                : "Health check failed";
    }

    const responseTime = Date.now() - start;
    const checkedAt = new Date();

    const currentEndpoint = await Endpoint.findOne({
        _id: endpoint._id,
        isActive: true,
        updatedAt: endpoint.updatedAt
    });

    if (!currentEndpoint) {
        return;
    }

    await MonitorLog.create({
        endpointId: endpoint._id,
        status,
        statusCode,
        responseTime,
        errorMessage,
        checkedAt
    });

    await Endpoint.findByIdAndUpdate(endpoint._id, {
        status,
        responseTime,
        lastCheckedAt: checkedAt
    });

    // Automatic incident detection
    if (status === "down") {
        const result = await Incident.findOneAndUpdate(
            {
                endpointId: endpoint._id,
                status: "open"
            },
            {
                $setOnInsert: {
                    endpointId: endpoint._id,
                    userId: endpoint.userId,
                    status: "open",
                    reason: errorMessage || "Endpoint unavailable",
                    startedAt: checkedAt
                }
            },
            {
                upsert: true,
                includeResultMetadata: true
            }
        );

        if (result.lastErrorObject?.updatedExisting === false) {
            emitIncidentNotification(
                endpoint.userId.toString(),
                {
                    endpointId: endpoint._id.toString(),
                    name: endpoint.name,
                    status: "open",
                    message: errorMessage || "Endpoint unavailable"
                }
            );
        }
    }

    // Automatic incident recovery
    if (status === "up") {
        const incident = await Incident.findOne({
            endpointId: endpoint._id,
            status: "open"
        });

        if (incident) {
            const duration = Math.max(
                0,
                Math.floor(
                    (checkedAt.getTime() -
                        incident.startedAt.getTime()) / 1000
                )
            );

            const resolved = await Incident.findOneAndUpdate(
                {
                    _id: incident._id,
                    status: "open"
                },
                {
                    $set: {
                        status: "resolved",
                        resolvedAt: checkedAt,
                        duration
                    }
                }
            );

            if (resolved) {
                emitIncidentNotification(
                    endpoint.userId.toString(),
                    {
                        endpointId: endpoint._id.toString(),
                        name: endpoint.name,
                        status: "resolved",
                        message: `Recovered after ${duration} seconds`
                    }
                );
            }
        }
    }

    emitMonitorUpdate(endpoint.userId.toString(), {
        endpointId: endpoint._id.toString(),
        name: endpoint.name,
        status,
        statusCode,
        responseTime,
        checkedAt,
        errorMessage
    });

    console.log(
        `[PulseOps] ${endpoint.name}: ${status.toUpperCase()} | ${responseTime}ms`
    );
};
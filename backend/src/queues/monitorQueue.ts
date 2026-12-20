import { Queue } from "bullmq";
import { createRedisConnection } from "../config/redis";
import Endpoint from "../models/Endpoint";

export const startMonitorScheduler = () => {
  const connection = createRedisConnection();

  const queue = new Queue("monitoring", {
    connection,
    prefix: "pulseops",
    defaultJobOptions: {
      removeOnComplete: true,
      removeOnFail: true,
      attempts: 2,
      backoff: {
        type: "fixed",
        delay: 5000
      }
    }
  });

  let running = false;

  const scheduleChecks = async () => {
    if (running) return;

    running = true;

    try {
      const endpoints = await Endpoint.find({
        isActive: true
      });

      const now = Date.now();

      for (const endpoint of endpoints) {
        const lastCheck =
          endpoint.lastCheckedAt?.getTime() || 0;

        const interval = endpoint.interval * 1000;

        if (now - lastCheck >= interval) {
          await queue.add(
            "health-check",
            {
              endpointId: endpoint._id.toString()
            },
            {
              jobId: endpoint._id.toString()
            }
          );
        }
      }
    } catch (error) {
      console.error("Scheduler error:", error);
    } finally {
      running = false;
    }
  };

  void scheduleChecks();

  setInterval(scheduleChecks, 10000);

  console.log("PulseOps scheduler started");
};
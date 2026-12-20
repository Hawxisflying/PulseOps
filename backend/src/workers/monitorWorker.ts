import { Worker } from "bullmq";
import { createRedisConnection } from "../config/redis";
import { checkEndpoint } from "../services/monitorService";

export const startMonitorWorker = () => {
  const connection = createRedisConnection();

  const worker = new Worker(
    "monitoring",
    async (job) => {
      await checkEndpoint(job.data.endpointId);
    },
    {
      connection,
      prefix: "pulseops",
      concurrency: 5
    }
  );

  worker.on("failed", (job, error) => {
    console.error(
      `Monitoring job ${job?.id} failed:`,
      error.message
    );
  });

  worker.on("error", (error) => {
    console.error("Worker error:", error.message);
  });

  console.log("PulseOps monitoring worker started");

  return worker;
};
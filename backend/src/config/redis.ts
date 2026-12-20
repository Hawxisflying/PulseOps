import Redis from "ioredis";

export const createRedisConnection = () => {
  const url = process.env.REDIS_URL;

  if (!url) {
    throw new Error("REDIS_URL is missing");
  }

  return new Redis(url, {
    maxRetriesPerRequest: null
  });
};
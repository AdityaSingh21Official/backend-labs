import { createClient } from "redis";

const redisClient = createClient({
  url: "redis://127.0.0.1:6379",
});

redisClient.on("error", (err) =>
  console.log("Redis stopped while running : ", err),
);

async function openRedisConnection() {
  try {
    await redisClient.connect();
    console.log("Redis Connected");
  } catch (error) {
    console.log("Redis Error");
    throw new Error(error);
  }
}

export { redisClient, openRedisConnection };

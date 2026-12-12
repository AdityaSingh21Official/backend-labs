import { createClient } from "redis";

const redisConn = createClient({
  url: process.env.REDIS_URL,
});

redisConn.on("error", (err) => {
  console.log("Reddis Stopped while working : ", err);
  process.exit();
});

async function startRedisConnection() {
  try {
    if (!redisConn.isOpen) {
      await redisConn.connect();
      console.log("Redis Connected");
    }
  } catch (error) {
    console.log("Error Connecting to Redis");
    throw error;
  }
}

export { startRedisConnection, redisConn };

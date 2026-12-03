import "dotenv/config";
import express, { json } from "express";
import cors from "cors";
import { testConnection } from "./database.js";
import routes from "./routes.js";
import { openRedisConnection } from "./redis.js";

const app = express();
const port = process.env.PORT || 4320;

app.use(cors());
app.use(json());

app.use("/", routes);

async function dependencies() {
  await testConnection();
  await openRedisConnection();
}

dependencies()
  .then(() => {
    app.listen(port, () => {
      console.log(`server listening on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.log(error);
    process.exit(1);
  });

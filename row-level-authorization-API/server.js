import "dotenv/config";
import express, { json } from "express";
//Config-------------------------------------
import { testSQLConn } from "./config/db.config.js";
import { startRedisConnection } from "./config/redis.config.js";
//Routes--------------------------------------
import loginRouter from "./routes/loginRoutes.js";

const app = express();

const port = process.env.PORT || 7689;

app.use(json());
app.use("/", loginRouter);

async function startDependencies(...dependencies) {
  for (const fun of dependencies) {
    await fun();
  }
}

startDependencies(testSQLConn, startRedisConnection)
  .then(() => {
    app.listen(port, () => {
      console.log(`Server Running on http://localhost:${port}`);
    });
  })
  .catch((error) => {
    console.log(error);
    process.exit();
  });

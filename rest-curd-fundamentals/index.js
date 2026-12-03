import express, { json } from "express";
import { config } from "dotenv";
import cors from "cors";
import { testConnection } from "./db.js";
import routes from "./routes.js";

config();

const port = process.env.PORT || 4500;

const app = express();

app.use(cors());
app.use(json());

app.use("/", routes);

app.listen(port, async () => {
  await testConnection();
  console.log(`app listening on http://localhost:${port}`);
});

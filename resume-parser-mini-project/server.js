import "dotenv/config";
import express, { json } from "express";
import cors from "cors";

import resumeParserRoute from "./routes.js";

const app = express();
const port = process.env.PORT || 4050;

app.use(cors());
app.use(json());

app.use("/", resumeParserRoute);

app.listen(port, () => {
  console.log("Server running on http://localhost:" + port);
});

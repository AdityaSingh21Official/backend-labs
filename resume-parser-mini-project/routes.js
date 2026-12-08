import express from "express";
import saveToMemory from "./pdf.handler.middleware.js";
import { parsingManager } from "./pdf.parse.controller.js";

const router = express.Router();

router.post("/api/rate", saveToMemory.single("resume"), parsingManager);

export default router;

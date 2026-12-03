import express from "express";
import {
  createBookmark,
  getAllBookmarks,
  getThisBookmark,
  updateThisBookmark,
  deleteThisBookMark,
} from "./controller.js";
import { createCheck } from "./middleware.js";
const router = express.Router();

router.post("/bookmarks", createCheck, createBookmark);
router.get("/bookmarks", getAllBookmarks);
router.get("/bookmarks/:id", getThisBookmark);
router.put("/bookmarks/:id", createCheck, updateThisBookmark);
router.delete("/bookmarks/:id", deleteThisBookMark);

export default router;

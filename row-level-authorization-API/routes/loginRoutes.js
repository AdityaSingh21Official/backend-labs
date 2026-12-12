import express from "express";
import { checkNewUser, checkLogin } from "../middlewares/data.validation.js";
import { refreshUser } from "../middlewares/auth.middleware.js";
import { signUser, loginUser } from "../controllers/login.controller.js";

const router = express.Router();

router.post("/signup", checkNewUser, signUser);
router.post("/login", checkLogin, loginUser);
router.post("/refresh", refreshUser);

export default router;

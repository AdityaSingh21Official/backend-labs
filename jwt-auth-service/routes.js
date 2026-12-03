import express from "express";
import {
  createAccount,
  logIn,
  getMyDetails,
  updateMyDetails,
  updateMyPassword,
} from "./controller.js";
import { createCheck, newPasswordCheck } from "./middleware.js";
import { authorizeRequest } from "./auth.js";
const authRouter = express.Router();

authRouter.post("/auth/register", createCheck, createAccount);
authRouter.post("/auth/login", logIn);
authRouter.get("/me", authorizeRequest, getMyDetails);
authRouter.put("/me", authorizeRequest, updateMyDetails);
authRouter.put(
  "/me/password",
  authorizeRequest,
  newPasswordCheck,
  updateMyPassword,
);

export default authRouter;

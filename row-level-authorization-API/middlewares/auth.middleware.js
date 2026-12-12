import jwt from "jsonwebtoken";
import { redisConn } from "../config/redis.config.js";

function authenticateUser(req, res, next) {
  try {
    const data = req.headers.authorization;

    if (!data) {
      return res.status(401).json({
        message: "No Authorization",
        data: null,
      });
    }

    const token = data.split(" ")[1];

    const user = jwt.verify(token, process.env.ACCESS_TOKEN_SECRET);

    req.user = user;
    next();
  } catch (error) {
    if (error.name === "TokenExpiredError") {
      return res.status(401).json({
        message: "Auth Expired",
        data: null,
      });
    } else {
      return res.status(401).json({
        message: "Auth Invalid",
        data: null,
      });
    }
  }
}

async function refreshUser(req, res) {
  try {
    const refreshToken = req.cookies.refresh_token;

    if (!refreshToken) {
      return res.status(401).json({
        message: "No Auth",
        data: null,
      });
    }

    const refresh_hash = crypto.hash("sha256", refreshToken, "hex");
    const userId = await redisConn.get(refresh_hash);

    if (!userId) {
      return res.status(401).json({
        message: "Expired or Invalid Refresh Token",
      });
    }

    const NEW_ACCESS_TOKEN = jwt.sign(
      {
        userId: userId,
        role: "user",
      },
      process.env.ACCESS_TOKEN_SECRET,
      { expiresIn: 600 },
    );

    const NEW_REFRESH_TOKEN = crypto.randomUUID();
    const NEW_REFRESH_HASH = crypto.hash("sha256", NEW_REFRESH_TOKEN, "hex");

    await redisConn.rename(refresh_hash, NEW_REFRESH_HASH);
    const TTL = await redisConn.ttl(NEW_REFRESH_HASH);

    res.cookie("refresh_token", NEW_REFRESH_TOKEN, {
      maxAge: TTL * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    return res.status(200).json({
      message: "Refreh Token Verified",
      data: NEW_ACCESS_TOKEN,
    });
  } catch (error) {
    console.log(error);
    return res.status(500).json({ message: "Server error", data: null });
  }
}

export { refreshUser, authenticateUser };

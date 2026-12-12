import { dbPool } from "../config/db.config.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { redisConn } from "../config/redis.config.js";

async function signUser(req, res) {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 4);

    await dbPool.query(
      `insert into users(email, password, username) values(? , ?, ?)`,
      [email, hashedPassword, username],
    );

    return res.status(201).json({
      message: `${username} signup successfull`,
      data: null,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        meessage: "Email already registered",
        data: null,
      });
    } else {
      console.log(error);
      return res.status(500).json({
        message: "Internal Server Error",
        data: null,
      });
    }
  }
}

async function loginUser(req, res) {
  const userIp = req.ip;

  async function wrongCredentials() {
    const oldTries = await redisConn.get(`user:limit:ip:${userIp}`);
    if (oldTries === null)
      await redisConn.set(`user:limit:ip:${userIp}`, 1, { EX: 600 });
    else
      await redisConn.set(`user:limit:ip:${userIp}`, Number(oldTries) + 1, {
        KEEPTTL: true,
      });

    return res.status(401).json({
      message: "Invalid Credentials",
      data: null,
    });
  }

  try {
    const rateLimiter = await redisConn.get(`user:limit:ip:${userIp}`);
    if (rateLimiter !== null && Number(rateLimiter) >= 5) {
      return res.status(429).json({
        message: "Too Many Requests Please Try again Later",
        data: null,
      });
    }

    const { email, password } = req.body;

    if (password.length > 64 || password.length < 6)
      return await wrongCredentials();

    const [response] = await dbPool.query(
      "select password, id, username from users where email = ?",
      [email],
    );

    if (!response || response.length === 0) return await wrongCredentials();

    const correctPassword = await bcrypt.compare(
      password,
      response[0].password,
    );

    if (!correctPassword) return await wrongCredentials();

    await redisConn.del(`user:limit:ip:${userIp}`);

    const ACCESS_TOKEN = jwt.sign(
      {
        userId: response[0].id,
        role: "user",
      },
      process.env.ACCESS_TOKEN_SECRET,
      {
        expiresIn: "1h",
      },
    );

    const REFRESH_TOKEN = crypto.randomUUID();
    const REFRESH_HASH = crypto.hash("sha256", REFRESH_TOKEN, "hex");

    await redisConn.set(REFRESH_HASH, response[0].id, {
      EX: 43200,
    });

    res.cookie("refresh_token", REFRESH_TOKEN, {
      maxAge: 43200 * 1000,
      httpOnly: true,
      secure: process.env.NODE_ENV === "production",
    });

    return res.status(200).json({
      message: `${response[0].username} login succesfull`,
      data: ACCESS_TOKEN,
    });
  } catch (error) {
    console.log(error);

    return res.status(500).json({
      message: `Internal Server Error`,
      data: null,
    });
  }
}

export { signUser, loginUser };

import { dbPool } from "./database.js";
import bcrypt from "bcryptjs";
import jwt from "jsonwebtoken";
import { redisClient } from "./redis.js";

async function createAccount(req, res) {
  try {
    const { username, email, password } = req.body;

    const hashedPassword = await bcrypt.hash(password, 12);

    await dbPool.query(
      `
            insert into user(username, email, password)
            values(?, ?, ?);
            `,
      [username, email, hashedPassword],
    );

    return res.status(200).json({
      data: null,
      message: "User Created",
      error: null,
    });
  } catch (error) {
    if (error.code === "ER_DUP_ENTRY") {
      return res.status(409).json({
        data: null,
        message: null,
        error: "Email is already registered",
      });
    } else {
      console.log("createAccount controller Error" + error);
      return res.status(500).json({
        data: null,
        message: "User Not Created",
        error: "Internal Server Error",
      });
    }
  }
}

async function logIn(req, res) {
  try {
    const { email, password } = req.body;

    const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

    if (typeof email !== "string" || !emailRegex.test(email)) {
      return res.status(401).json({
        data: null,
        message: null,
        error: "Invaild Email",
      });
    }

    const [response] = await dbPool.query(
      `select id ,username, password from user where email = ?`,
      [email],
    );

    if (!response || response.lenght === 0) {
      return res.status(401).json({
        data: null,
        message: null,
        error: "Wrong Credentials",
      });
    }

    const raw = await redisClient.get(email);
    const tries = raw ? Number(raw) : 0;

    if (tries > 5) {
      return res.status(429).json({
        data: null,
        message: "Login Unsucessfull",
        error: "Too many tries try again later",
      });
    } else if (tries === 0) {
      await redisClient.set(email, 1, { EX: 300 });
    } else {
      await redisClient.set(email, tries + 1, { KEEPTTL: true });
    }

    const correctPassword = await bcrypt.compare(
      password,
      response[0].password,
    );

    if (!correctPassword) {
      return res.status(401).json({
        data: null,
        message: null,
        error: "Wrong Credentials",
      });
    }

    const accessToken = jwt.sign(
      {
        userId: response[0].id,
        role: "user",
      },
      process.env.JWT_SECRET,
      {
        expiresIn: "1h",
      },
    );

    await redisClient.del(email);

    return res.status(200).json({
      data: accessToken,
      message: `welcome ${response[0].username}`,
      error: null,
    });
  } catch (error) {
    console.log("login controller Error" + error);
    return res.status(500).json({
      data: null,
      message: "Unable to login",
      error: "Internal Server Error",
    });
  }
}

async function getMyDetails(req, res) {
  try {
    if (req.user.role !== "user" && req.user.role !== "admin") {
      return res.status(401).json({
        data: null,
        message: "No user Data Found",
        error: "Wrong Role (only users/Admins allowed)",
      });
    }

    const id = req.user.userId;

    const [response] = await dbPool.query(
      "select username, email, createdAt from user where id = ?",
      [id],
    );

    if (!response || response.lenght === 0)
      return res.status(404).json({
        data: null,
        message: "No user Data Found",
        error: "Id does not Exist",
      });

    return res.status(200).json({
      data: {
        usernamee: response[0].username,
        email: response[0].email,
        createdAt: response[0].createdAt,
      },
      message: "User Found",
      error: null,
    });
  } catch (error) {
    console.log("mydata controller Error" + error);
    return res.status(500).json({
      data: null,
      message: "Unable to login",
      error: "Internal Server Error",
    });
  }
}

async function updateMyDetails(req, res) {
  try {
    if (req.user.role !== "user" && req.user.role !== "admin") {
      return res.status(401).json({
        data: null,
        message: "No user Data Found",
        error: "Wrong Role (only users/Admins allowed)",
      });
    }

    const id = req.user.userId;
    const data = req.body;

    const userNameRegex = /^[a-zA-Z0-9][a-zA-Z0-9\s._-]*[a-zA-Z0-9]$/;

    if (
      typeof data.username !== "string" ||
      data.username.length > 100 ||
      data.username.length <= 0
    ) {
      return res.status(400).json({
        data: null,
        message: null,
        error: "Invalid Username (too long or short)",
      });
    }

    if (!userNameRegex.test(data.username)) {
      return res.status(400).json({
        data: null,
        message: null,
        error: "Username should start and end with alphabet or symbol",
      });
    }

    const newUserName = data.username;

    const [response] = await dbPool.query(
      `update user set username = ? where id = ?`,
      [newUserName, id],
    );

    if (response.affectedRows === 0) {
      return res.status(404).json({
        data: null,
        message: "No user Data Found",
        error: "Id does not Exist",
      });
    }

    return res.status(200).json({
      data: null,
      message: `Username updated for id : ${id}`,
      error: null,
    });
  } catch (error) {
    console.log("mydata controller Error" + error);
    return res.status(500).json({
      data: null,
      message: "Unable to login",
      error: "Internal Server Error",
    });
  }
}

async function updateMyPassword(req, res) {
  try {
    const { newPassword, oldPassword } = req.body;
    const id = req.user.userId;

    const [response] = await dbPool.query(
      `select password from user where id = ?`,
      [id],
    );

    if (!response || response.length === 0)
      return res.status(404).json({
        data: null,
        message: "No user Data Found",
        error: "Id does not Exist",
      });

    const correctPassword = await bcrypt.compare(
      oldPassword,
      response[0].password,
    );

    if (!correctPassword) {
      return res.status(401).json({
        data: null,
        message: null,
        error: "Wrong Password",
      });
    }

    const newHashedPassword = await bcrypt.hash(newPassword, 12);

    await dbPool.query(`update user set password = ? where id = ?`, [
      newHashedPassword,
      id,
    ]);

    return res.status(200).json({
      data: null,
      message: "Password Upadated",
      error: null,
    });
  } catch (error) {
    console.log("mydata controller Error" + error);
    return res.status(500).json({
      data: null,
      message: "Unable to login",
      error: "Internal Server Error",
    });
  }
}

export {
  createAccount,
  logIn,
  getMyDetails,
  updateMyDetails,
  updateMyPassword,
};

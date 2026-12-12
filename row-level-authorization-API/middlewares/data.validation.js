import { email, z } from "zod";

const newUserSchema = z.object({
  email: z.email(),
  password: z
    .string()
    .min(6, "Password must be 6 characters minimum")
    .max(64, "Password can be 64 characters at max")
    .regex(/[A-Z]/, "Password must Contain one uppercase letter")
    .regex(/[a-z]/, "Password must contain one lowercase letter")
    .regex(/[0-9]/, "Password must contain a digit")
    .regex(/[^A-Za-z0-9]/, "Password must contain one special character")
    .regex(/^\S*$/, "Password should not contain WhiteSpaces"),
  username: z
    .string()
    .min(2, "Username must be 2 characters minimum")
    .max(24, "Username should be 24 characters maximum")
    .regex(/^\S*$/, "Username cannont contain WhiteSpaces"),
});

const userLoginSchema = z.object({
  email: z.email(),
  password: z.string(),
});

function checkNewUser(req, res, next) {
  const result = newUserSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0].message,
      data: null,
    });
  }
  req.body = result.data;
  next();
}

function checkLogin(req, res, next) {
  const result = userLoginSchema.safeParse(req.body);

  if (!result.success) {
    return res.status(400).json({
      message: result.error.issues[0].message,
      data: null,
    });
  }

  req.body = result.data;
  next();
}

export { checkNewUser, checkLogin };

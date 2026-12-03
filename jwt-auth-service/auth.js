import jwt from "jsonwebtoken";

function authorizeRequest(req, res, next) {
  try {
    const data = req.headers.authorization || req.headers("Authorization");

    if (!data || !data.startsWith("Bearer")) {
      return res.status(401).json({
        data: null,
        message: null,
        error: "NO AUTH",
      });
    }

    const token = data.split(" ")[1];

    const userData = jwt.verify(token, process.env.JWT_SECRET);

    req.user = userData;
    next();
  } catch (error) {
    return res.status(401).json({
      data: null,
      message: null,
      error: "Invalid or Expired Auth",
    });
  }
}

export { authorizeRequest };

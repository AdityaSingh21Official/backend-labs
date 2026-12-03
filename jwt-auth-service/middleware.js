function strongPasswordCheck(password) {
  if (password.length < 6) return false;
  if (/\s/.test(password)) return false;

  const hasSmall = /[a-z]/.test(password);
  const hasCapital = /[A-Z]/.test(password);
  const hasNumber = /[0-9]/.test(password);
  const hasSpecial = /[^a-zA-Z0-9\s]/.test(password);

  return hasSmall && hasCapital && hasNumber && hasSpecial;
}

function createCheck(req, res, next) {
  const data = req.body;

  if (!data || typeof data !== "object" || data === null) {
    return res.status(400).json({
      data: null,
      message: null,
      error: "Invalid requeest body",
    });
  }

  if (Object.keys(data).length !== 3) {
    return res.status(400).json({
      data: null,
      message: null,
      error: "Invalid request body",
    });
  }

  const allowed = ["username", "password", "email"];

  for (let i = 0; i < 3; i++) {
    if (!allowed.includes(Object.keys(data)[i])) {
      return res.status(400).json({
        data: null,
        message: null,
        error: "Invalid request body",
      });
    }
  }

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

  const emailRegex = /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

  if (
    typeof data.email !== "string" ||
    data.email.length === 0 ||
    data.email.length > 250 ||
    !emailRegex.test(data.email)
  ) {
    return res.status(400).json({
      data: null,
      message: null,
      error: "Invalid Email",
    });
  }

  if (typeof data.password != "string" || data.password.length > 250) {
    return res.status(400).json({
      data: null,
      message: null,
      error: "Bad password",
    });
  }

  if (!strongPasswordCheck(data.password)) {
    return res.status(400).json({
      data: null,
      message: null,
      error:
        "Password should have one capital letter, small letter, number and special character and should be minimum 6 chars long",
    });
  }

  next();
}

function newPasswordCheck(req, res, next) {
  const { newPassword } = req.body;

  if (typeof newPassword != "string" || newPassword.length > 250) {
    return res.status(400).json({
      data: null,
      message: null,
      error: "Bad password",
    });
  }

  if (!strongPasswordCheck(newPassword)) {
    return res.status(400).json({
      data: null,
      message: null,
      error:
        "Password should have one capital letter, small letter, number and special character and should be minimum 6 chars long",
    });
  }

  next();
}

export { createCheck, newPasswordCheck };

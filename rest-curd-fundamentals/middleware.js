function isValidUrl(inputUrl) {
  try {
    const url = new URL(inputUrl);
    return url.protocol === "http:" || url.protocol === "https:";
  } catch (error) {
    return false;
  }
}

function createCheck(req, res, next) {
  const data = req.body;
  if (Object.keys(data).length > 3 || Object.keys(data).length < 2)
    return res.status(400).json({
      message: null,
      error: "bad input 1",
    });

  const allowed = ["title", "url", "tags"];
  let isNotValid = false;
  Object.keys(data).forEach((i) => {
    if (!allowed.includes(i)) isNotValid = true;
  });

  if (isNotValid)
    return res.status(400).json({
      message: null,
      error: "bad input 2",
    });

  if (typeof data.title !== "string" || data.title.length > 100)
    return res.status(400).json({
      message: null,
      error: "bad input 3",
    });

  if (data.tags) {
    if (!Array.isArray(data.tags))
      return res.status(400).json({
        message: null,
        error: "bad input 4",
      });

    if (data.tags.length > 5)
      return res.status(400).json({
        message: null,
        error: "bad input 5",
      });

    data.tags.forEach((e) => {
      if (typeof e !== "string" || e.length > 50)
        return res.status(400).json({
          message: null,
          error: "bad input 6",
        });
    });
  }

  if (!isValidUrl(data.url))
    return res.status(400).json({
      message: null,
      error: "url is invalid",
    });

  next();
}

export { createCheck };

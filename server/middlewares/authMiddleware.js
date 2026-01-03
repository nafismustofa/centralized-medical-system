const { verify } = require("jsonwebtoken");

const validateToken = (req, res, next) => {
  const accessToken = req.header("accessToken");

  if (!accessToken) {
    return res.status(401).json({ error: "User not logged in" });
  }

  try {
    const validToken = verify(accessToken, process.env.AUTH_SECRET);
    req.user = validToken;
    next();
  } catch (err) {
    return res.status(401).json({ error: err });
  }
};

module.exports = { validateToken };

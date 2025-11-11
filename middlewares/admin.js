const jwt = require("jsonwebtoken");

const adminMiddleware = (req, res, next) => {
  const token = req.headers.authorization;

  if (!token) return res.status(403).json({ message: "No token provided!" });

  const decoded = jwt.verify(token, process.env.JWT_ADMIN_SECRET);

  if (decoded) {
    req.userId = decoded.id;
    next();
  } else {
    res.status(403).json({ message: "Invalid token" });
  }
};

module.exports = { adminMiddleware };

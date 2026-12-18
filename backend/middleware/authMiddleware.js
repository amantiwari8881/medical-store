const jwt = require("jsonwebtoken");

// Check karta hai ki user logged-in hai ya nahi
const protect = (req, res, next) => {
  const authHeader = req.headers.authorization;

  if (!authHeader || !authHeader.startsWith("Bearer ")) {
    return res.status(401).json({ message: "Access denied. Login required." });
  }

  const token = authHeader.split(" ")[1];

  try {
    const decoded = jwt.verify(token, process.env.JWT_SECRET);
    req.user = decoded; // { id, role }
    next();
  } catch (err) {
    return res.status(401).json({ message: "Invalid or expired token." });
  }
};

// Check karta hai ki logged-in user "owner" hai ya nahi
const ownerOnly = (req, res, next) => {
  if (req.user && req.user.role === "owner") {
    return next();
  }
  return res.status(403).json({ message: "Access denied. Owner only." });
};

module.exports = { protect, ownerOnly };
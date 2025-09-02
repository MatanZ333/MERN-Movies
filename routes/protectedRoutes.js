const express = require("express");
const router = express.Router();
const authMiddleware = require("../middleware/authMiddleware");
const { readUsers, readPermissions } = require("../utils/jsonHandler");
const {
  checkPermission,
  isAdminOnly,
} = require("../middleware/permissionMiddleware");

router.get("/profile", authMiddleware, (req, res) => {
  const userId = req.user.id;
  const user = readUsers().find((u) => u.id === userId);
  const permissions =
    readPermissions().find((p) => p.id === userId)?.permissions || [];

  if (!user) return res.status(404).json({ message: "User not found" });

  res.json({
    user,
    permissions,
  });
  console.log("Looking for user ID:", req.user.id);
  console.log("All users:", readUsers());
});

router.get("/admin-only", authMiddleware, isAdminOnly, (req, res) => {
  res.json({ message: "Welcome Admin!" });
});

router.get(
  "/can-create-movies",
  authMiddleware,
  checkPermission(["Create Movies"]),
  (req, res) => {
    res.json({ message: "You can create movies" });
  }
);

module.exports = router;

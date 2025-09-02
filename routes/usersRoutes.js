const express = require("express");
const router = express.Router();
const {
  readUsers,
  writeUsers,
  readPermissions,
  writePermissions,
} = require("../utils/jsonHandler");
const authMiddleware = require("../middleware/authMiddleware");
const { isAdminOnly } = require("../middleware/permissionMiddleware");

router.get("/", authMiddleware, isAdminOnly, (req, res) => {
  try {
    const users = readUsers();
    const permissions = readPermissions();
    const merged = users.map((u) => ({
      ...u,
      permissions: permissions.find((p) => p.id === u.id)?.permissions || [],
    }));
    res.json(merged);
  } catch (err) {
    console.error("Error fetching users:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.post("/", authMiddleware, isAdminOnly, (req, res) => {
  try {
    const { id, firstName, lastName, username, sessionTimeOut, permissions } =
      req.body;

    const users = readUsers();
    users.push({
      id,
      firstName,
      lastName,
      username,
      createdDate: new Date().toISOString().split("T")[0],
      sessionTimeOut,
    });
    writeUsers(users);

    const perms = readPermissions();
    perms.push({ id, permissions });
    writePermissions(perms);

    res.status(201).json({ message: "User added successfully" });
  } catch (err) {
    console.error("Error adding user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", authMiddleware, isAdminOnly, (req, res) => {
  try {
    const userId = req.params.id;
    const { firstName, lastName, sessionTimeOut, permissions } = req.body;

    let users = readUsers();
    users = users.map((u) =>
      u.id === userId ? { ...u, firstName, lastName, sessionTimeOut } : u
    );
    writeUsers(users);

    let perms = readPermissions();
    perms = perms.map((p) => (p.id === userId ? { ...p, permissions } : p));
    writePermissions(perms);

    res.json({ message: "User updated successfully" });
  } catch (err) {
    console.error("Error updated user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.delete("/:id", authMiddleware, isAdminOnly, (req, res) => {
  try {
    const userId = req.params.id;

    let users = readUsers().filter((u) => u.id !== userId);
    writeUsers(users);

    let perms = readPermissions().filter((p) => p.id !== userId);
    writePermissions(perms);

    res.json({ message: "User deleted successfully" });
  } catch (err) {
    console.error("Error deleting user:", err);
    res.status(500).json({ message: "Server error" });
  }
});

module.exports = router;

const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const {
  readUsers,
  writeUsers,
  readPermissions,
  writePermissions,
} = require("../utils/jsonHandler");

const login = async (req, res) => {
  try {
    const { username, password } = req.body;
    console.log("Login attempt:", username);

    const user = await User.findOne({ username });
    console.log("User DB:", user);
    if (!user) return res.status(400).json({ message: "Invalid credentials" });

    const isMatch = await bcrypt.compare(password, user.password);
    console.log("Password match:", isMatch);
    if (!isMatch)
      return res.status(400).json({ message: "Invalid credentials" });

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1h",
    });

    res.json({ token, username: user.username, userId: user._id });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error" });
  }
};

const register = async (req, res) => {
  try {
    const {
      username,
      password,
      firstName,
      lastName,
      sessionTimeOut,
      permissions: userPermissions,
    } = req.body;

    const existing = await User.findOne({ username });
    if (existing)
      return res.status(400).json({ message: "Username already exists" });

    const hashedPassword = await bcrypt.hash(password, 10);
    const user = new User({ username, password: hashedPassword });

    await user.save();

    const userId = user._id.toString();

    // ✅ Add to Users.json
    const allUsers = readUsers();
    allUsers.push({
      id: userId,
      firstName,
      lastName,
      createdDate: new Date().toISOString().split("T")[0],
      sessionTimeOut: sessionTimeOut || 30,
    });
    writeUsers(allUsers);
    console.log("✅ User written to Users.json");

    // ✅ Add to Permissions.json
    const validPermissions = [
      "View Subscriptions",
      "Create Subscriptions",
      "Delete Subscriptions",
      "Update Subscriptions",
      "View Movies",
      "Create Movies",
      "Delete Movies",
      "Update Movie",
    ];
    const filteredPermissions =
      userPermissions?.filter((p) => validPermissions.includes(p)) || [];

    const permissions = readPermissions();
    permissions.push({
      id: userId,
      permissions: filteredPermissions,
    });
    writePermissions(permissions);
    console.log("✅ Permissions written to Permissions.json");

    res.status(201).json({ message: "User created successfully" });
  } catch (err) {
    console.error("❌ Register error:", err);
    res.status(500).json({ message: "Server error" });
  }
};

module.exports = { login, register };

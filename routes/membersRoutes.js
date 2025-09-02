const express = require("express");
const router = express.Router();
const Member = require("../models/Member");
const auth = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/permissionMiddleware");

router.use(auth);

router.get("/", checkPermission(["View Subscriptions"]), async (req, res) => {
  const members = await Member.find();
  res.json(members);
});

router.post(
  "/",
  checkPermission(["Create Subscriptions"]),
  async (req, res) => {
    const { name, email, city } = req.body;
    const member = new Member({ name, email, city });
    await member.save();
    res.status(201).json(member);
  }
);

router.put(
  "/:id",
  checkPermission(["Update Subscription"]),
  async (req, res) => {
    const member = await Member.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
    });
    res.json(member);
  }
);

router.delete(
  "/:id",
  checkPermission(["Delete Subscriptions"]),
  async (req, res) => {
    await Member.findByIdAndDelete(req.params.id);
    res.json({ message: "Member deleted" });
  }
);

module.exports = router;

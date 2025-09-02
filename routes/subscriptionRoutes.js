const express = require("express");
const router = express.Router();
const Subscription = require("../models/Subscription");
const auth = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/permissionMiddleware");

router.use(auth);

router.get("/", checkPermission(["View Subscriptions"]), async (req, res) => {
  const subs = await Subscription.find()
    .populate("memberId")
    .populate("movies.movieId");
  res.json(subs);
});

router.get(
  "/:memberId",
  checkPermission(["View Subscriptions"]),
  async (req, res) => {
    const sub = await Subscription.findOne({
      memberId: req.params.memberId,
    }).populate("movies.movieId");
    res.json(sub);
  }
);

router.post(
  "/",
  checkPermission(["Create Subscriptions"]),
  async (req, res) => {
    const { memberId, movieId, date } = req.body;

    let sub = await Subscription.findOne({ memberId });

    if (!sub) {
      sub = new Subscription({
        memberId,
        movies: [{ movieId, date }],
      });
    } else {
      const alreadyWatched = sub.movies.some(
        (m) => m.movieId.toString() === movieId
      );
      if (alreadyWatched) {
        return res
          .status(400)
          .json({ message: "Movie already watched by this member" });
      }
      sub.movies.push({ movieId, date });
    }

    await sub.save();
    res.status(201).json(sub);
  }
);

router.delete(
  "/:memberId",
  checkPermission(["Delete Subscriptions"]),
  async (req, res) => {
    await Subscription.deleteOne({ memberId: req.params.memberId });
    res.json({ message: "Subscription deleted" });
  }
);

module.exports = router;

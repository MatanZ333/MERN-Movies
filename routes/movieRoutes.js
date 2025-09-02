const express = require("express");
const router = express.Router();
const Movie = require("../models/Movie");
const auth = require("../middleware/authMiddleware");
const { checkPermission } = require("../middleware/permissionMiddleware");

router.use(auth);

router.get("/", checkPermission(["View Movies"]), async (req, res) => {
  try {
    const movies = await Movie.find();
    res.json(movies);
  } catch (err) {
    console.error("Error fetching movies:", err);
    res.status(500).json({ message: "Server Error" });
  }
});

router.post("/", checkPermission(["Create Movies"]), async (req, res) => {
  try {
    const { name, genres, image, permiered } = req.body;
    const movie = new Movie({ name, genres, image, premiered });
    await movie.save();
    res.status(201).json(movie);
  } catch (err) {
    console.error("Error adding movie:", err);
    res.status(500).json({ message: "Server error" });
  }
});

router.put("/:id", checkPermission(["Update Movie"]), async (req, res) => {
  const movie = await Movie.findByIdAndUpdate(req.params.id, req.body, {
    new: true,
  });
  res.json(movie);
});

router.delete("/:id", checkPermission(["Delete Movies"]), async (req, res) => {
  await Movie.findByIdAndDelete(req.params.id);
  res.json({ message: "Movie deleted" });
});

module.exports = router;

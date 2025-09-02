const axios = require("axios");
const Movie = require("../models/Movie");
const Member = require("../models/Member");

const seedData = async () => {
  const movieCount = await Movie.countDocuments();
  const memberCount = await Member.countDocuments();

  if (movieCount === 0) {
    const movieRes = await axios.get("http://api.tvmaze.com/shows");
    const movies = movieRes.data.map((m) => ({
      name: m.name,
      genres: m.genres,
      image: m.image?.medium || "",
      premiered: m.premiered,
    }));
    await Movie.insertMany(movies);
    console.log("Movie seeded");
  }

  if (memberCount === 0) {
    const memberRes = await axios.get(
      "http://jsonplaceholder.typicode.com/users"
    );
    const members = memberRes.data.map((u) => ({
      name: u.name,
      email: u.email,
      city: u.address.city,
    }));
    await Member.insertMany(members);
    console.log("Members seeded");
  }
};

module.exports = seedData;

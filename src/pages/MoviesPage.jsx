import axios from "axios";
import React, { useEffect, useState } from "react";
import {
  Box,
  Button,
  Card,
  CardContent,
  CardMedia,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import { useSelector } from "react-redux";

const MoviesPage = () => {
  const [movies, setMovies] = useState([]);
  const [search, setSearch] = useState("");
  const [editingMovie, setEditingMovie] = useState(null);
  const [formData, setFormData] = useState({
    name: "",
    image: "",
    genres: "",
    premiered: "",
  });
  const { token } = useSelector((state) => state.auth);

  const fetchMovies = async () => {
    try {
      const res = await axios.get("/api/movies", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setMovies(res.data);
    } catch (err) {
      console.error("Failed to fetch movies:", err);
    }
  };

  useEffect(() => {
    fetchMovies();
  }, []);

  const handleEdit = (movie) => {
    setEditingMovie(movie._id);
    setFormData({
      name: movie.name,
      image: movie.image,
      genres: movie.genres.join(", "),
      premiered: movie.premiered.slice(0, 10),
    });
  };

  const handleUpdate = async () => {
    await axios.put(
      `/api/movies/${editingMovie}`,
      {
        name: formData.name,
        image: formData.image,
        genres: formData.genres.split(",").map((g) => g.trim()),
        premiered: formData.premiered,
      },
      { headers: { Authorization: `Bearer ${token}` } }
    );
    setEditingMovie(null);
    fetchMovies();
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this movie?")) return;
    await axios.delete(`/api/movies/${id}`, {
      headers: { Authorization: `Bearer ${token}` },
    });
    fetchMovies();
  };

  const filteredMovies = movies.filter((m) =>
    m.name.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        All Movies
      </Typography>
      <TextField
        placeholder="Search movies..."
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        fullWidth
        sx={{ mb: 3 }}
      />

      <Grid container spacing={3}>
        {filteredMovies.map((movie) => (
          <Grid item xs={12} md={6} lg={4} key={movie._id}>
            <Card>
              {editingMovie === movie._id ? (
                <CardContent>
                  <TextField
                    label="Name"
                    fullWidth
                    value={formData.name}
                    onChange={(e) =>
                      setFormData({ ...formData, name: e.target.value })
                    }
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    label="Image URL"
                    fullWidth
                    value={formData.image}
                    onChange={(e) =>
                      setFormData({ ...formData, image: e.target.value })
                    }
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    label="Genres"
                    fullWidth
                    value={formData.genres}
                    onChange={(e) =>
                      setFormData({ ...formData, genres: e.target.value })
                    }
                    sx={{ mb: 2 }}
                  />
                  <TextField
                    label="Premiered"
                    fullWidth
                    type="date"
                    value={formData.premiered}
                    onChange={(e) =>
                      setFormData({ ...formData, premiered: e.target.value })
                    }
                    sx={{ mb: 2 }}
                  />
                  <Button
                    variant="contained"
                    color="primary"
                    onClick={handleUpdate}
                    sx={{ mr: 1 }}
                  >
                    Update
                  </Button>
                  <Button
                    variant="outlined"
                    onClick={() => setEditingMovie(null)}
                  >
                    Cancel
                  </Button>
                </CardContent>
              ) : (
                <>
                  <CardMedia
                    component="img"
                    height="200"
                    image={movie.image}
                    alt={movie.name}
                  />
                  <CardContent>
                    <Typography variant="h6">
                      {movie.name} ({new Date(movie.premiered).getFullYear()})
                    </Typography>
                    <img src={movie.image} alt={movie.name} width="100" />
                    <Typography variant="body2" sx={{ mb: 1 }}>
                      Genres: {movie.genres.join(", ")}
                    </Typography>
                    <Button
                      variant="contained"
                      onClick={() => handleEdit(movie)}
                      sx={{ mr: 1 }}
                    >
                      Edit
                    </Button>
                    <Button
                      variant="outlined"
                      color="error"
                      onClick={() => handleDelete(movie._id)}
                    >
                      Delete
                    </Button>
                  </CardContent>
                </>
              )}
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default MoviesPage;

import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  FormControl,
  Grid,
  InputLabel,
  List,
  ListItem,
  MenuItem,
  Select,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import React, { act, useEffect, useState } from "react";
import { useSelector } from "react-redux";

const MembersPage = () => {
  const [members, setMembers] = useState([]);
  const [subscriptions, setSubscriptions] = useState([]);
  const [movies, setMovies] = useState([]);
  const [activeMember, setActiveMember] = useState(null);
  const [selectedMovie, setSelectedMovie] = useState("");
  const [watchDate, setWatchDate] = useState("");
  const [editingMember, setEditingMember] = useState(null);
  const [memberForm, setMemberForm] = useState({
    name: "",
    email: "",
    city: "",
  });
  const { token } = useSelector((state) => state.auth);

  useEffect(() => {
    const fetchData = async () => {
      try {
        const [memRes, subRes, movRes] = await Promise.all([
          axios.get("/api/members", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("/api/subscriptions", {
            headers: { Authorization: `Bearer ${token}` },
          }),
          axios.get("api/movies", {
            headers: { Authorization: `Bearer ${token}` },
          }),
        ]);
        setMembers(memRes.data);
        setSubscriptions(subRes.data);
        setMovies(movRes.data);
      } catch (err) {
        console.error("Error loading members/subscriptions:", err);
      }
    };

    fetchData();
  }, []);

  const getWatchedMovies = (memberId) => {
    const sub = subscriptions.find((s) => s.memberId._id === memberId);
    return sub?.movies.map((m) => m.movieId._id) || [];
  };

  const handleSubscribe = async () => {
    if (!selectedMovie || !watchDate) return;
    try {
      await axios.post(
        "/api/subscriptions",
        { memberId: activeMember, movieId: selectedMovie, date: watchDate },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      setSelectedMovie("");
      setWatchDate("");
      setActiveMember(null);
      const res = await axios.get("/api/subscriptions", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setSubscriptions(res.data);
    } catch (err) {
      console.error("Subscription failed", err);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        All Members
      </Typography>

      <Grid container spacing={3}>
        {members.map((member) => {
          const watched = getWatchedMovies(member._id);
          const unwatched = movies.filter((m) => !watched.includes(m._id));
          const sub = subscriptions.find((s) => s.memberId._id === member._id);

          return (
            <Grid item xs={12} md={6} lg={4} key={member._id}>
              <Card>
                <CardContent>
                  <Typography variant="h6">{member.name}</Typography>
                  <Typography variant="body2">Email: {member.email}</Typography>
                  <Typography variant="body2">City: {member.city}</Typography>

                  <Typography variant="subtitle2" sx={{ mt: 2 }}>
                    Watched Movies:
                  </Typography>
                  <List dense>
                    {sub?.movies.map((m) => (
                      <ListItem key={m.movieId._id}>
                        {m.movieId.name} -{" "}
                        {new Date(m.date).toLocaleDateString()}
                      </ListItem>
                    )) || <ListItem>Mo movies watched</ListItem>}
                  </List>

                  {activeMember === member._id ? (
                    <Box sx={{ mt: 2 }}>
                      <FormControl fullWidth sx={{ mb: 2 }}>
                        <InputLabel>Select Movie</InputLabel>
                        <Select
                          value={selectedMovie}
                          onChange={(e) => setSelectedMovie(e.target.value)}
                          label="Select Movie"
                        >
                          {unwatched.map((m) => (
                            <MenuItem key={m._id} value={m._id}>
                              {m.name}
                            </MenuItem>
                          ))}
                        </Select>
                      </FormControl>

                      <TextField
                        type="date"
                        label="Watch Date"
                        fullWidth
                        value={watchDate}
                        onChange={(e) => setWatchDate(e.target.value)}
                        sx={{ mb: 2 }}
                      />
                      <Button
                        variant="contained"
                        onClick={handleSubscribe}
                        sx={{ mr: 1 }}
                      >
                        Subscribe
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={() => setActiveMember(null)}
                      >
                        Cancel
                      </Button>
                    </Box>
                  ) : (
                    <Button
                      variant="text"
                      onClick={() => setActiveMember(member._id)}
                      sx={{ mt: 2 }}
                    >
                      Subscribe to New Movie
                    </Button>
                  )}

                  {editingMember === member._id ? (
                    <Box sx={{ mt: 2 }}>
                      <TextField
                        label="Name"
                        fullWidth
                        value={memberForm.name}
                        onChange={(e) =>
                          setMemberForm({ ...memberForm, name: e.target.value })
                        }
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        label="Email"
                        fullWidth
                        value={memberForm.email}
                        onChange={(e) =>
                          setMemberForm({
                            ...memberForm,
                            email: e.target.value,
                          })
                        }
                        sx={{ mb: 2 }}
                      />
                      <TextField
                        label="City"
                        fullWidth
                        value={memberForm.city}
                        onChange={(e) =>
                          setMemberForm({ ...memberForm, city: e.target.value })
                        }
                        sx={{ mb: 2 }}
                      />
                      <Button
                        variant="contained"
                        onClick={async () => {
                          await axios.put(
                            `/api/members/${member._id}`,
                            memberForm,
                            {
                              headers: { Authorization: `Bearer ${token}` },
                            }
                          );
                          setEditingMember(null);
                          const res = await axios.get("/api/members", {
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          setMembers(res.data);
                        }}
                      >
                        Update
                      </Button>
                      <Button
                        variant="outlined"
                        onClick={() => setEditingMember(null)}
                      >
                        Cancel
                      </Button>
                    </Box>
                  ) : (
                    <CardActions sx={{ justifyContent: "space-between" }}>
                      <Button
                        size="small"
                        onClick={() => {
                          setEditingMember(member._id);
                          setMemberForm({
                            name: member.name,
                            email: member.email,
                            city: member.city,
                          });
                        }}
                      >
                        Edit
                      </Button>
                      <Button
                        size="small"
                        color="error"
                        onClick={async () => {
                          if (!window.confirm("Delete this member?")) return;
                          await axios.delete(`/api/members/${member._id}`, {
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          const res = await axios.get("/api/members", {
                            headers: { Authorization: `Bearer ${token}` },
                          });
                          setMembers(res.data);
                        }}
                      >
                        Delete
                      </Button>
                    </CardActions>
                  )}
                </CardContent>
              </Card>
            </Grid>
          );
        })}
      </Grid>
    </Box>
  );
};

export default MembersPage;

import {
  Box,
  Button,
  Card,
  CardActions,
  CardContent,
  Checkbox,
  Divider,
  FormControlLabel,
  FormGroup,
  Grid,
  TextField,
  Typography,
} from "@mui/material";
import axios from "axios";
import React, { useEffect, useState } from "react";
import { useSelector } from "react-redux";

const ALL_PERMISSIONS = [
  "View Subscriptions",
  "Create Subscriptions",
  "Delete Subscritpions",
  "Update Subscriptions",
  "View Movies",
  "Create Movies",
  "Delete Movies",
  "Update Movie",
];

const ManageUsersPage = () => {
  const { token } = useSelector((state) => state.auth);
  const [users, setUsers] = useState([]);
  const [form, setForm] = useState({
    firstName: "",
    lastName: "",
    username: "",
    sessionTimeOut: 30,
    permissions: [],
  });
  const [editindId, setEditingId] = useState(null);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("/api/users", {
        headers: { Authorization: `Bearer ${token}` },
      });
      setUsers(res.data);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  useEffect(() => {
    fetchUsers();
  }, []);

  const handleCheckboxChange = (perm) => {
    setForm((prev) => {
      let updated = [...prev.permissions];

      if (updated.includes(perm)) {
        updated = updated.filter((p) => p !== perm);

        if (perm === "View Movies") {
          updated = updated.filter(
            (p) =>
              !["Create Movies", "Delete Movies", "Update Movie"].includes(p)
          );
        }

        if (perm === "View Subscriptions") {
          updated = updated.filter(
            (p) =>
              ![
                "Create Subscriptions",
                "Delete Subscriptions",
                "Update Subscriptions",
              ].includes(p)
          );
        }
      } else {
        updated.push(perm);

        if (
          ["Create Movies", "Delete Movies", "Update Movie"].includes(perm) &&
          !updated.includes("View Movies")
        ) {
          updated.push("View Movies");
        }
        if (
          [
            "Create Subscriptions",
            "Delete Subscriptions",
            "Update Subscriptions",
          ].includes(perm) &&
          !updated.includes("View Subsctiptions")
        ) {
          updated.push("View Subscriptions");
        }
      }

      return { ...prev, permissions: updated };
    });
  };

  const handleSave = async () => {
    try {
      if (editindId) {
        await axios.put(`/api/users/${editindId}`, form, {
          headers: { Authorization: `Bearer ${token}` },
        });
      } else {
        const newId = crypto.randomUUID();
        await axios.post(
          "/api/users",
          { ...form, id: newId },
          {
            headers: { Authorization: `Bearer ${token}` },
          }
        );
      }
      setForm({
        firstName: "",
        lastName: "",
        username: "",
        sessionTimeOut: 30,
        permissions: [],
      });
      setEditingId(null);
      fetchUsers();
    } catch (err) {
      console.error("Error saving user:", err);
    }
  };

  const handleEdit = (user) => {
    setEditingId(user.id);
    setForm({
      firstName: user.firstName,
      lastName: user.lastName,
      username: user.username || "",
      sessionTimeOut: user.sessionTimeOut,
      permissions: user.permissions || [],
    });
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this user?")) return;
    try {
      await axios.delete(`/api/users/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      fetchUsers();
    } catch (err) {
      console.error("Error deleting user:", err);
    }
  };

  return (
    <Box sx={{ p: 4 }}>
      <Typography variant="h4" gutterBottom>
        {editindId ? "Edit User" : "Add New User"}
      </Typography>

      <Grid container spacing={2} sx={{ mb: 4 }}>
        <Grid item xs={12} md={6}>
          <TextField
            fullWidth
            label="First Name"
            placeholder="First Name"
            value={form.firstName}
            onChange={(e) => setForm({ ...form, firstName: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Last Name"
            placeholder="Last Name"
            value={form.lastName}
            onChange={(e) => setForm({ ...form, lastName: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            label="Username"
            placeholder="Username"
            value={form.username}
            onChange={(e) => setForm({ ...form, username: e.target.value })}
            sx={{ mb: 2 }}
          />
          <TextField
            fullWidth
            type="number"
            label="Session Timeout"
            placeholder="Session Timeout"
            value={form.sessionTimeOut}
            onChange={(e) =>
              setForm({ ...form, sessionTimeOut: e.target.value })
            }
            sx={{ mb: 2 }}
          />

          <Typography variant="subtitle1">Permissions:</Typography>
          <FormGroup>
            {ALL_PERMISSIONS.map((perm) => (
              <FormControlLabel
                key={perm}
                control={
                  <Checkbox
                    checked={form.permissions.includes(perm)}
                    onChange={() => handleCheckboxChange(perm)}
                  />
                }
                label={perm}
              />
            ))}
          </FormGroup>

          <Box sx={{ mt: 2 }}>
            <Button
              variant="contained"
              onClick={handleSave}
              sx={{ mr: 1 }}
              color="primary"
            >
              {editindId ? "Update" : "Create"}
            </Button>
            {editindId && (
              <Button
                variant="outlined"
                onClick={() => {
                  setEditingId(null);
                  setForm({
                    id: "",
                    firstName: "",
                    lastName: "",
                    username: "",
                    sessionTimeOut: 30,
                    permissions: [],
                  });
                }}
              >
                Cancel
              </Button>
            )}
          </Box>
        </Grid>
      </Grid>

      <Divider sx={{ my: 4 }} />

      <Typography variant="h5" gutterBottom>
        All Users
      </Typography>

      <Grid container spacing={2}>
        {users.map((user) => (
          <Grid item xs={12} md={6} lg={4} key={user.id}>
            <Card>
              <CardContent>
                <Typography variant="h6">
                  {user.firstName} {user.lastName}
                </Typography>
                <Typography variant="body2">
                  Username: {user.username}
                </Typography>
                <Typography variant="body2">
                  Session Timeout: {user.sessionTimeOut} min
                </Typography>
                <Typography variant="body2">Permissions:</Typography>

                <ul style={{ paddingLeft: "1.2em" }}>
                  {(user.permissions || []).map((perm) => (
                    <li key={perm}>
                      <Typography variant="body2">{perm}</Typography>
                    </li>
                  ))}
                </ul>
              </CardContent>

              <CardActions>
                <Button size="small" onClick={() => handleEdit(user)}>
                  Edit
                </Button>
                <Button
                  size="small"
                  color="error"
                  onClick={() => handleDelete(user.id)}
                >
                  Delete
                </Button>
              </CardActions>
            </Card>
          </Grid>
        ))}
      </Grid>
    </Box>
  );
};

export default ManageUsersPage;

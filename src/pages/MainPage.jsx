import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";
import axios from "axios";
import { Box, Typography } from "@mui/material";

const MainPage = () => {
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const { user, token } = useSelector((state) => state.auth);
  const [permissions, setPermissions] = useState([]);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  useEffect(() => {
    const fetchProfile = async () => {
      try {
        const res = await axios.get("/api/protected/profile", {
          headers: { Authorization: `Bearer ${token}` },
        });
        setPermissions(res.data.permissions);
      } catch (err) {
        console.error("Profile fetch failed:", err);
        handleLogout();
      }
    };

    if (token) fetchProfile();
    else navigate("/");
  }, [token, navigate]);

  return (
    <Box sx={{ p: 3 }}>
      <Typography variant="h4" gutterBottom>
        Welcome to Cinema Management System
      </Typography>
      <Typography variant="body1">
        Use the navigation bar above to manage movies, subscribe and more
      </Typography>
      {/* <nav style={{ display: "flex", gap: "1rem", marginBottom: "1rem" }}>
        {permissions.includes("View Movies") && (
          <button onClick={() => navigate("/movies")}>Movies</button>
        )}
        {permissions.includes("View Subscriptions") && (
          <button onClick={() => navigate("/members")}>Subscriptions</button>
        )}
        {permissions.includes("Create Movies") &&
          permissions.includes("Create Subscriptions") && (
            <button onClick={() => navigate("/manage-users")}>
              Manage Users
            </button>
          )}
        <button onClick={handleLogout}>Logout</button>
      </nav> */}
    </Box>
  );
};

export default MainPage;

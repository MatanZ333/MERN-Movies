import React from "react";
import AppBar from "@mui/material/AppBar";
import Toolbar from "@mui/material/Toolbar";
import Typography from "@mui/material/Typography";
import Button from "@mui/material/Button";
import { logout } from "../redux/authSlice";
import { useNavigate } from "react-router-dom";
import { useDispatch, useSelector } from "react-redux";

const Navbar = () => {
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const { user, token } = useSelector((state) => state.auth);

  const handleLogout = () => {
    dispatch(logout());
    navigate("/");
  };

  if (!token) return null;

  return (
    <AppBar>
      <Toolbar>
        <Typography variant="h6" sx={{ flexGrow: 1 }}>
          Cinema Management System
        </Typography>
        <Button color="inherit" onClick={() => navigate("/main")}>
          Home
        </Button>
        <Button color="inherit" onClick={() => navigate("/movies")}>
          Movies
        </Button>
        <Button color="inherit" onClick={() => navigate("/members")}>
          Members
        </Button>
        <Button color="inherit" onClick={() => navigate("/manage-users")}>
          Manage Users
        </Button>
        <Typography sx={{ mx: 2 }}>{user?.username}</Typography>
        <Button color="inherit" onClick={handleLogout}>
          Logout
        </Button>
      </Toolbar>
    </AppBar>
  );
};

export default Navbar;

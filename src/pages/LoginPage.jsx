import React from "react";
import axios from "axios";
import { useState } from "react";
import { useDispatch } from "react-redux";
import { Link, useNavigate } from "react-router-dom";
import { loginSuccess } from "../redux/authSlice";
import {
  Alert,
  Button,
  Container,
  Paper,
  TextField,
  Typography,
} from "@mui/material";

const LoginPage = () => {
  const [username, setUsernmae] = useState("");
  const [password, setPassword] = useState("");
  const [errMsg, setErrMsg] = useState("");
  const dispatch = useDispatch();
  const navigate = useNavigate();

  const handleLogin = async () => {
    try {
      const res = await axios.post("/api/auth/login", { username, password });
      dispatch(
        loginSuccess({
          token: res.data.token,
          user: {
            username: res.data.username,
            userId: res.data.userId,
          },
        })
      );
      navigate("/main");
    } catch (err) {
      setErrMsg(err.response?.data?.message || "Login failed");
    }
  };

  return (
    <Container maxWidth="sm">
      <Paper elevation={3} sx={{ p: 4, mt: 8 }}>
        <Typography variant="h4" align="center" gutterBottom>
          Login Page
        </Typography>
        {errMsg && (
          <Alert severity="error" sx={{ mb: 2 }}>
            {errMsg}
          </Alert>
        )}
        <TextField
          label="Username"
          fullWidth
          variant="outlined"
          value={username}
          onChange={(e) => setUsernmae(e.target.value)}
          placeholder="Username"
          sx={{ mb: 2 }}
        />
        <TextField
          label="Password"
          fullWidth
          variant="outlined"
          value={password}
          onChange={(e) => setPassword(e.target.value)}
          placeholder="Password"
          type="password"
          sx={{ mb: 2 }}
        />
        <Button
          variant="contained"
          fullWidth
          color="primary"
          onClick={handleLogin}
        >
          Login
        </Button>
        <Typography variant="body2" align="center" sx={{ mt: 2 }}>
          First time?{" "}
          <Link to="/register" style={{ textDecoration: "none" }}>
            Create Account
          </Link>
        </Typography>
      </Paper>
    </Container>
  );
};

export default LoginPage;

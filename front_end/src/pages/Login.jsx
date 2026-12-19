import { useState } from "react";
import { Link, Navigate, useLocation, useNavigate } from "react-router-dom";
import api from "../api/client";
import "./Login.css";

const Login = () => {
  const navigate = useNavigate();
  const location = useLocation();
  const token = localStorage.getItem("token");

  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [error, setError] = useState("");
  const [success, setSuccess] = useState(location.state?.message || "");
  const [loading, setLoading] = useState(false);

  if (token) {
    return <Navigate to="/dashboard" replace />;
  }

  const handleChange = (e) => {
    setFormData((prev) => ({ ...prev, [e.target.name]: e.target.value }));
    if (error) setError("");
    if (success) setSuccess("");
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setSuccess("");

    if (!formData.email.trim() || !formData.password) {
      setError("All fields are required.");
      return;
    }

    setLoading(true);
    try {
      const response = await api.post("/login", {
        email: formData.email.trim(),
        password: formData.password,
      });

      const { token: jwtToken, user } = response.data;
      if (!jwtToken) {
        setError("Login failed: missing authentication token.");
        return;
      }

      localStorage.setItem("token", jwtToken);
      if (user?.email) {
        localStorage.setItem("userEmail", user.email);
      }

      navigate("/dashboard", { replace: true });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to reach the server. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-page login-page">
      <div className="formdiv">
        <h1>Login</h1>

        {error && (
          <p className="form-message form-error" role="alert">
            {error}
          </p>
        )}
        {success && (
          <p className="form-message form-success" role="status">
            {success}
          </p>
        )}

        <form onSubmit={handleSubmit} className="loginform" noValidate>
          <input
            type="email"
            name="email"
            placeholder="Enter your email"
            autoComplete="email"
            value={formData.email}
            onChange={handleChange}
            required
          />

          <input
            type="password"
            name="password"
            placeholder="Enter your password"
            autoComplete="current-password"
            value={formData.password}
            onChange={handleChange}
            required
          />

          <button type="submit" className="button" disabled={loading}>
            {loading ? "Logging in..." : "Login"}
          </button>
        </form>

        <p>
          Don&apos;t have an account? <Link to="/signup">Create Account</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

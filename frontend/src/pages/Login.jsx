import React, { useState, useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = {
  page: {
    minHeight: "100vh", display: "flex", alignItems: "center",
    justifyContent: "center", padding: "24px",
  },
  card: {
    background: "#fff", borderRadius: "12px", padding: "40px",
    width: "100%", maxWidth: "400px", boxShadow: "0 4px 24px rgba(0,0,0,0.08)",
    border: "1px solid var(--border)",
  },
  title: { fontSize: "1.5rem", fontWeight: 700, marginBottom: "4px" },
  subtitle: { color: "var(--muted)", fontSize: "0.9rem", marginBottom: "28px" },
  field: { marginBottom: "16px" },
  label: { display: "block", marginBottom: "6px", fontWeight: 500, fontSize: "0.875rem" },
  input: {
    width: "100%", padding: "10px 12px", border: "1px solid var(--border)",
    borderRadius: "var(--radius)", fontSize: "0.9rem", outline: "none",
    transition: "border-color 0.15s",
  },
  btn: {
    width: "100%", padding: "11px", background: "var(--primary)", color: "#fff",
    border: "none", borderRadius: "var(--radius)", fontSize: "0.95rem",
    fontWeight: 600, marginTop: "8px", transition: "background 0.15s",
  },
  error: {
    background: "#fef2f2", border: "1px solid #fecaca", color: "var(--danger)",
    padding: "10px 14px", borderRadius: "var(--radius)", marginBottom: "16px",
    fontSize: "0.875rem",
  },
  footer: { textAlign: "center", marginTop: "20px", fontSize: "0.875rem", color: "var(--muted)" },
};

const Login = () => {
  const { login, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ email: "", password: "" });

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
    return () => clearError();
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    const result = await login(form.email, form.password);
    if (result.success) navigate("/dashboard");
  };

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Welcome back</h1>
        <p style={styles.subtitle}>Log in to your account to continue</p>

        {error && <div style={styles.error}>{error}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input} type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="you@example.com" required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input} type="password" name="password"
              value={form.password} onChange={handleChange}
              placeholder="••••••••" required
            />
          </div>
          <button
            type="submit" style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Logging in..." : "Log In"}
          </button>
        </form>

        <p style={styles.footer}>
          Don't have an account? <Link to="/register">Sign up</Link>
        </p>
      </div>
    </div>
  );
};

export default Login;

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
  },
  btn: {
    width: "100%", padding: "11px", background: "var(--primary)", color: "#fff",
    border: "none", borderRadius: "var(--radius)", fontSize: "0.95rem",
    fontWeight: 600, marginTop: "8px",
  },
  error: {
    background: "#fef2f2", border: "1px solid #fecaca", color: "var(--danger)",
    padding: "10px 14px", borderRadius: "var(--radius)", marginBottom: "16px",
    fontSize: "0.875rem",
  },
  footer: { textAlign: "center", marginTop: "20px", fontSize: "0.875rem", color: "var(--muted)" },
};

const Register = () => {
  const { register, loading, error, clearError, user } = useAuth();
  const navigate = useNavigate();
  const [form, setForm] = useState({ name: "", email: "", password: "" });
  const [localError, setLocalError] = useState("");

  useEffect(() => {
    if (user) navigate("/dashboard", { replace: true });
    return () => clearError();
  }, [user]);

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLocalError("");
    if (form.password.length < 6) {
      setLocalError("Password must be at least 6 characters");
      return;
    }
    const result = await register(form.name, form.email, form.password);
    if (result.success) navigate("/dashboard");
  };

  const displayError = localError || error;

  return (
    <div style={styles.page}>
      <div style={styles.card}>
        <h1 style={styles.title}>Create account</h1>
        <p style={styles.subtitle}>Get started — it's free</p>

        {displayError && <div style={styles.error}>{displayError}</div>}

        <form onSubmit={handleSubmit}>
          <div style={styles.field}>
            <label style={styles.label}>Full name</label>
            <input
              style={styles.input} type="text" name="name"
              value={form.name} onChange={handleChange}
              placeholder="Jane Doe" required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Email</label>
            <input
              style={styles.input} type="email" name="email"
              value={form.email} onChange={handleChange}
              placeholder="jane@example.com" required
            />
          </div>
          <div style={styles.field}>
            <label style={styles.label}>Password</label>
            <input
              style={styles.input} type="password" name="password"
              value={form.password} onChange={handleChange}
              placeholder="Min. 6 characters" required
            />
          </div>
          <button
            type="submit" style={{ ...styles.btn, opacity: loading ? 0.7 : 1 }}
            disabled={loading}
          >
            {loading ? "Creating account..." : "Create Account"}
          </button>
        </form>

        <p style={styles.footer}>
          Already have an account? <Link to="/login">Log in</Link>
        </p>
      </div>
    </div>
  );
};

export default Register;

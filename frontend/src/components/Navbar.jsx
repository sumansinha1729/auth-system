import React from "react";
import { Link, useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";

const styles = {
  nav: {
    background: "#fff",
    borderBottom: "1px solid var(--border)",
    padding: "0 24px",
    height: "60px",
    display: "flex",
    alignItems: "center",
    justifyContent: "space-between",
    position: "sticky",
    top: 0,
    zIndex: 100,
  },
  brand: {
    fontWeight: 700,
    fontSize: "1.1rem",
    color: "var(--primary)",
    textDecoration: "none",
  },
  right: {
    display: "flex",
    alignItems: "center",
    gap: "16px",
  },
  userInfo: {
    fontSize: "0.875rem",
    color: "var(--muted)",
  },
  badge: {
    background: "var(--primary)",
    color: "#fff",
    padding: "2px 8px",
    borderRadius: "9999px",
    fontSize: "0.75rem",
    fontWeight: 600,
    textTransform: "uppercase",
  },
  logoutBtn: {
    background: "none",
    border: "1px solid var(--border)",
    borderRadius: "var(--radius)",
    padding: "6px 14px",
    fontSize: "0.875rem",
    color: "var(--text)",
  },
};

const Navbar = () => {
  const { user, logout } = useAuth();
  const navigate = useNavigate();

  const handleLogout = () => {
    logout();
    navigate("/login");
  };

  return (
    <nav style={styles.nav}>
      <Link to="/dashboard" style={styles.brand}>
        TaskManager
      </Link>
      {user && (
        <div style={styles.right}>
          <span style={styles.badge}>{user.role}</span>
          <span style={styles.userInfo}>{user.name}</span>
          {user.role === "admin" && (
            <Link to="/admin" style={{ fontSize: "0.875rem" }}>
              Admin
            </Link>
          )}
          <button onClick={handleLogout} style={styles.logoutBtn}>
            Logout
          </button>
        </div>
      )}
    </nav>
  );
};

export default Navbar;

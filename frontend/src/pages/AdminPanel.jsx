import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import { ToastContainer } from "../components/Toast";

const styles = {
  page: { minHeight: "100vh", background: "var(--bg)" },
  container: { maxWidth: "900px", margin: "0 auto", padding: "32px 24px" },
  title: { fontSize: "1.4rem", fontWeight: 700, marginBottom: "6px" },
  subtitle: { color: "var(--muted)", fontSize: "0.875rem", marginBottom: "32px" },
  statsGrid: { display: "grid", gridTemplateColumns: "repeat(auto-fit, minmax(180px, 1fr))", gap: "16px", marginBottom: "36px" },
  statCard: { background: "#fff", border: "1px solid var(--border)", borderRadius: "10px", padding: "20px 24px" },
  statValue: { fontSize: "2rem", fontWeight: 700, color: "var(--primary)" },
  statLabel: { color: "var(--muted)", fontSize: "0.85rem", marginTop: "4px" },
  sectionTitle: { fontSize: "1rem", fontWeight: 600, marginBottom: "14px" },
  table: { width: "100%", borderCollapse: "collapse", background: "#fff", borderRadius: "10px", overflow: "hidden", border: "1px solid var(--border)" },
  th: { padding: "12px 16px", textAlign: "left", background: "#f9fafb", fontWeight: 600, fontSize: "0.8rem", color: "var(--muted)", borderBottom: "1px solid var(--border)" },
  td: { padding: "12px 16px", fontSize: "0.875rem", borderBottom: "1px solid #f3f4f6" },
  badge: (role) => ({
    padding: "2px 10px", borderRadius: "9999px", fontSize: "0.75rem", fontWeight: 600,
    background: role === "admin" ? "#ede9fe" : "#f0fdf4",
    color: role === "admin" ? "#7c3aed" : "#16a34a",
  }),
  deleteBtn: {
    padding: "4px 12px", border: "1px solid #fecaca", borderRadius: "var(--radius)",
    background: "#fff", color: "var(--danger)", fontSize: "0.8rem", cursor: "pointer",
  },
};

const AdminPanel = () => {
  const { user } = useAuth();
  const navigate = useNavigate();
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(true);
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, onClose: () => setToasts((p) => p.filter((t) => t.id !== id)) }]);
  };

  useEffect(() => {
    if (user?.role !== "admin") {
      navigate("/dashboard");
      return;
    }
    const load = async () => {
      try {
        const [usersRes, statsRes] = await Promise.all([
          api.get("/admin/users"),
          api.get("/admin/stats"),
        ]);
        setUsers(usersRes.data.data.users);
        setStats(statsRes.data.data);
      } catch {
        addToast("Failed to load admin data", "error");
      } finally {
        setLoading(false);
      }
    };
    load();
  }, [user]);

  const handleDelete = async (id, name) => {
    if (!window.confirm(`Delete user "${name}" and all their tasks?`)) return;
    try {
      await api.delete(`/admin/users/${id}`);
      setUsers((prev) => prev.filter((u) => u._id !== id));
      addToast("User deleted");
    } catch (err) {
      addToast(err.response?.data?.message || "Failed to delete user", "error");
    }
  };

  if (loading) {
    return (
      <div style={styles.page}>
        <Navbar />
        <p style={{ textAlign: "center", padding: "60px 0", color: "var(--muted)" }}>Loading...</p>
      </div>
    );
  }

  const taskStatusMap = {};
  stats?.tasksByStatus?.forEach((s) => { taskStatusMap[s._id] = s.count; });

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.container}>
        <h1 style={styles.title}>Admin Panel</h1>
        <p style={styles.subtitle}>Platform overview and user management</p>

        <div style={styles.statsGrid}>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats?.totalUsers ?? 0}</div>
            <div style={styles.statLabel}>Total Users</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{stats?.totalTasks ?? 0}</div>
            <div style={styles.statLabel}>Total Tasks</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{taskStatusMap["done"] ?? 0}</div>
            <div style={styles.statLabel}>Tasks Done</div>
          </div>
          <div style={styles.statCard}>
            <div style={styles.statValue}>{taskStatusMap["in-progress"] ?? 0}</div>
            <div style={styles.statLabel}>In Progress</div>
          </div>
        </div>

        <p style={styles.sectionTitle}>All Users</p>
        <table style={styles.table}>
          <thead>
            <tr>
              <th style={styles.th}>Name</th>
              <th style={styles.th}>Email</th>
              <th style={styles.th}>Role</th>
              <th style={styles.th}>Joined</th>
              <th style={styles.th}>Action</th>
            </tr>
          </thead>
          <tbody>
            {users.map((u) => (
              <tr key={u._id}>
                <td style={styles.td}>{u.name}</td>
                <td style={styles.td}>{u.email}</td>
                <td style={styles.td}><span style={styles.badge(u.role)}>{u.role}</span></td>
                <td style={styles.td}>{new Date(u.createdAt).toLocaleDateString()}</td>
                <td style={styles.td}>
                  {u._id !== user._id ? (
                    <button style={styles.deleteBtn} onClick={() => handleDelete(u._id, u.name)}>Delete</button>
                  ) : (
                    <span style={{ color: "var(--muted)", fontSize: "0.8rem" }}>You</span>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
      <ToastContainer toasts={toasts} />
    </div>
  );
};

export default AdminPanel;

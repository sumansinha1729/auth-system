import React, { useState, useEffect, useCallback } from "react";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";
import Navbar from "../components/Navbar";
import TaskModal from "../components/TaskModal";
import { ToastContainer } from "../components/Toast";

const priorityColor = { high: "#ef4444", medium: "#f59e0b", low: "#22c55e" };
const statusColor = { todo: "#6b7280", "in-progress": "#3b82f6", done: "#22c55e" };

const styles = {
  page: { minHeight: "100vh", background: "var(--bg)" },
  container: { maxWidth: "900px", margin: "0 auto", padding: "32px 24px" },
  header: { display: "flex", alignItems: "center", justifyContent: "space-between", marginBottom: "28px" },
  title: { fontSize: "1.4rem", fontWeight: 700 },
  subtitle: { color: "var(--muted)", fontSize: "0.875rem", marginTop: "2px" },
  addBtn: {
    background: "var(--primary)", color: "#fff", border: "none",
    borderRadius: "var(--radius)", padding: "10px 18px", fontWeight: 600, fontSize: "0.9rem",
  },
  filterBar: { display: "flex", gap: "8px", marginBottom: "20px", flexWrap: "wrap" },
  filterBtn: (active) => ({
    padding: "6px 14px", border: "1px solid var(--border)", borderRadius: "9999px",
    fontSize: "0.8rem", fontWeight: 500, cursor: "pointer",
    background: active ? "var(--primary)" : "#fff",
    color: active ? "#fff" : "var(--text)",
  }),
  taskList: { display: "flex", flexDirection: "column", gap: "10px" },
  taskCard: {
    background: "#fff", border: "1px solid var(--border)", borderRadius: "10px",
    padding: "16px 20px", display: "flex", alignItems: "flex-start", justifyContent: "space-between",
    gap: "12px",
  },
  taskTitle: { fontWeight: 600, marginBottom: "4px" },
  taskDesc: { color: "var(--muted)", fontSize: "0.85rem", marginBottom: "10px" },
  badge: (color) => ({
    display: "inline-block", padding: "2px 10px", borderRadius: "9999px",
    fontSize: "0.75rem", fontWeight: 600, background: color + "20", color: color,
  }),
  taskActions: { display: "flex", gap: "8px", flexShrink: 0 },
  editBtn: {
    padding: "5px 12px", border: "1px solid var(--border)", borderRadius: "var(--radius)",
    background: "#fff", fontSize: "0.8rem",
  },
  deleteBtn: {
    padding: "5px 12px", border: "1px solid #fecaca", borderRadius: "var(--radius)",
    background: "#fff", color: "var(--danger)", fontSize: "0.8rem",
  },
  empty: { textAlign: "center", padding: "60px 0", color: "var(--muted)" },
};

const Dashboard = () => {
  const { user } = useAuth();
  const [tasks, setTasks] = useState([]);
  const [loading, setLoading] = useState(true);
  const [filter, setFilter] = useState("all");
  const [modal, setModal] = useState({ open: false, task: null });
  const [toasts, setToasts] = useState([]);

  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type, onClose: () => removeToast(id) }]);
  };
  const removeToast = (id) => setToasts((prev) => prev.filter((t) => t.id !== id));

  const fetchTasks = useCallback(async () => {
    try {
      const { data } = await api.get("/tasks");
      setTasks(data.data.tasks);
    } catch {
      addToast("Failed to load tasks", "error");
    } finally {
      setLoading(false);
    }
  }, []);

  useEffect(() => { fetchTasks(); }, [fetchTasks]);

  const handleSave = async (form) => {
    try {
      if (modal.task?._id) {
        await api.patch(`/tasks/${modal.task._id}`, form);
        addToast("Task updated");
      } else {
        await api.post("/tasks", form);
        addToast("Task created");
      }
      setModal({ open: false, task: null });
      fetchTasks();
    } catch (err) {
      return { error: err.response?.data?.message || "Failed to save task" };
    }
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Delete this task?")) return;
    try {
      await api.delete(`/tasks/${id}`);
      addToast("Task deleted");
      fetchTasks();
    } catch {
      addToast("Failed to delete task", "error");
    }
  };

  const filtered = filter === "all" ? tasks : tasks.filter((t) => t.status === filter);

  return (
    <div style={styles.page}>
      <Navbar />
      <div style={styles.container}>
        <div style={styles.header}>
          <div>
            <h1 style={styles.title}>My Tasks</h1>
            <p style={styles.subtitle}>Hello, {user?.name} — {tasks.length} task{tasks.length !== 1 ? "s" : ""} total</p>
          </div>
          <button style={styles.addBtn} onClick={() => setModal({ open: true, task: null })}>
            + New Task
          </button>
        </div>

        <div style={styles.filterBar}>
          {["all", "todo", "in-progress", "done"].map((s) => (
            <button key={s} style={styles.filterBtn(filter === s)} onClick={() => setFilter(s)}>
              {s === "all" ? "All" : s.charAt(0).toUpperCase() + s.slice(1)}
            </button>
          ))}
        </div>

        {loading ? (
          <p style={{ color: "var(--muted)", textAlign: "center", padding: "40px 0" }}>Loading tasks...</p>
        ) : filtered.length === 0 ? (
          <div style={styles.empty}>
            <p style={{ fontSize: "1.2rem", marginBottom: "8px" }}>No tasks here</p>
            <p style={{ fontSize: "0.875rem" }}>Click "New Task" to get started</p>
          </div>
        ) : (
          <div style={styles.taskList}>
            {filtered.map((task) => (
              <div key={task._id} style={styles.taskCard}>
                <div style={{ flex: 1 }}>
                  <p style={styles.taskTitle}>{task.title}</p>
                  {task.description && <p style={styles.taskDesc}>{task.description}</p>}
                  <div style={{ display: "flex", gap: "8px", alignItems: "center", flexWrap: "wrap" }}>
                    <span style={styles.badge(statusColor[task.status])}>{task.status}</span>
                    <span style={styles.badge(priorityColor[task.priority])}>{task.priority}</span>
                    {user?.role === "admin" && task.owner && (
                      <span style={{ fontSize: "0.75rem", color: "var(--muted)" }}>
                        by {task.owner.name}
                      </span>
                    )}
                  </div>
                </div>
                <div style={styles.taskActions}>
                  <button style={styles.editBtn} onClick={() => setModal({ open: true, task })}>Edit</button>
                  <button style={styles.deleteBtn} onClick={() => handleDelete(task._id)}>Delete</button>
                </div>
              </div>
            ))}
          </div>
        )}
      </div>

      {modal.open && (
        <TaskModal
          task={modal.task}
          onClose={() => setModal({ open: false, task: null })}
          onSave={handleSave}
        />
      )}
      <ToastContainer toasts={toasts} />
    </div>
  );
};

export default Dashboard;

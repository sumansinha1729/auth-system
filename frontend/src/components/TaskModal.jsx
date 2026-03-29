import React, { useState, useEffect } from "react";

const overlay = {
  position: "fixed", inset: 0, background: "rgba(0,0,0,0.4)",
  display: "flex", alignItems: "center", justifyContent: "center", zIndex: 200,
};

const modal = {
  background: "#fff", borderRadius: "12px", padding: "28px",
  width: "100%", maxWidth: "440px", boxShadow: "0 20px 60px rgba(0,0,0,0.15)",
};

const inputStyle = {
  width: "100%", padding: "10px 12px", border: "1px solid var(--border)",
  borderRadius: "var(--radius)", fontSize: "0.9rem", outline: "none",
};

const labelStyle = { display: "block", marginBottom: "4px", fontWeight: 500, fontSize: "0.875rem" };
const fieldStyle = { marginBottom: "16px" };

const TaskModal = ({ task, onClose, onSave }) => {
  const isEdit = !!task?.title;
  const [form, setForm] = useState({
    title: task?.title || "",
    description: task?.description || "",
    status: task?.status || "todo",
    priority: task?.priority || "medium",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e) => setForm({ ...form, [e.target.name]: e.target.value });

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!form.title.trim()) {
      setError("Title is required");
      return;
    }
    setSaving(true);
    setError("");
    const result = await onSave(form);
    if (result?.error) setError(result.error);
    setSaving(false);
  };

  return (
    <div style={overlay} onClick={(e) => e.target === e.currentTarget && onClose()}>
      <div style={modal}>
        <h2 style={{ marginBottom: "20px", fontSize: "1.1rem" }}>
          {isEdit ? "Edit Task" : "New Task"}
        </h2>
        {error && (
          <p style={{ color: "var(--danger)", marginBottom: "12px", fontSize: "0.875rem" }}>{error}</p>
        )}
        <form onSubmit={handleSubmit}>
          <div style={fieldStyle}>
            <label style={labelStyle}>Title</label>
            <input style={inputStyle} name="title" value={form.title} onChange={handleChange} placeholder="What needs to be done?" />
          </div>
          <div style={fieldStyle}>
            <label style={labelStyle}>Description</label>
            <textarea
              style={{ ...inputStyle, height: "80px", resize: "vertical" }}
              name="description" value={form.description} onChange={handleChange}
              placeholder="Optional details..."
            />
          </div>
          <div style={{ display: "grid", gridTemplateColumns: "1fr 1fr", gap: "12px", marginBottom: "20px" }}>
            <div>
              <label style={labelStyle}>Status</label>
              <select style={inputStyle} name="status" value={form.status} onChange={handleChange}>
                <option value="todo">To Do</option>
                <option value="in-progress">In Progress</option>
                <option value="done">Done</option>
              </select>
            </div>
            <div>
              <label style={labelStyle}>Priority</label>
              <select style={inputStyle} name="priority" value={form.priority} onChange={handleChange}>
                <option value="low">Low</option>
                <option value="medium">Medium</option>
                <option value="high">High</option>
              </select>
            </div>
          </div>
          <div style={{ display: "flex", gap: "10px", justifyContent: "flex-end" }}>
            <button type="button" onClick={onClose}
              style={{ padding: "9px 18px", border: "1px solid var(--border)", borderRadius: "var(--radius)", background: "#fff", fontSize: "0.9rem" }}>
              Cancel
            </button>
            <button type="submit" disabled={saving}
              style={{ padding: "9px 18px", background: "var(--primary)", color: "#fff", border: "none", borderRadius: "var(--radius)", fontSize: "0.9rem", opacity: saving ? 0.7 : 1 }}>
              {saving ? "Saving..." : isEdit ? "Save Changes" : "Create Task"}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
};

export default TaskModal;

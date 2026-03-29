import React, { useEffect } from "react";

const styles = {
  wrapper: {
    position: "fixed",
    bottom: "24px",
    right: "24px",
    zIndex: 999,
    display: "flex",
    flexDirection: "column",
    gap: "8px",
  },
  toast: (type) => ({
    padding: "12px 20px",
    borderRadius: "var(--radius)",
    color: "#fff",
    fontSize: "0.875rem",
    background: type === "error" ? "var(--danger)" : "#16a34a",
    boxShadow: "0 4px 12px rgba(0,0,0,0.15)",
    maxWidth: "320px",
    animation: "slideIn 0.2s ease",
  }),
};

export const Toast = ({ message, type = "success", onClose, duration = 3500 }) => {
  useEffect(() => {
    const timer = setTimeout(onClose, duration);
    return () => clearTimeout(timer);
  }, [onClose, duration]);

  return <div style={styles.toast(type)}>{message}</div>;
};

export const ToastContainer = ({ toasts }) => (
  <>
    <style>{`@keyframes slideIn { from { opacity:0; transform:translateY(8px) } to { opacity:1; transform:translateY(0) } }`}</style>
    <div style={styles.wrapper}>
      {toasts.map((t) => (
        <Toast key={t.id} {...t} />
      ))}
    </div>
  </>
);

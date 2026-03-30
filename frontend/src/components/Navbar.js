import React from "react";

const styles = {
  navbar: {
    height: "60px",
    background: "#111827",
    color: "#fff",
    display: "flex",
    justifyContent: "space-between",
    alignItems: "center",
    padding: "0 20px",
  },

  title: {
    fontWeight: "600",
    fontSize: "18px",
  },

  menu: {
    display: "flex",
    gap: "20px",
  },

  button: {
    border: "none",
    background: "#374151",
    color: "#fff",
    padding: "6px 12px",
    borderRadius: "6px",
    cursor: "pointer",
  },
};

const Navbar = ({ goHome, goProfile }) => {

  const logout = () => {
    localStorage.removeItem("token");
    window.location.href = "/";
  };

  return (
    <div style={styles.navbar}>

      <div style={styles.title}>🚚 NeuroFleetX</div>

      <div style={styles.menu}>

        <button style={styles.button} onClick={goHome}>
          Dashboard
        </button>

        <button style={styles.button} onClick={goProfile}>
          Profile
        </button>

        <button style={styles.button} onClick={logout}>
          Logout
        </button>

      </div>

    </div>
  );
};

export default Navbar;
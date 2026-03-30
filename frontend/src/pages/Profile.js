import React from "react";

const styles = {
  container: {
    background: "#fff",
    padding: "25px",
    borderRadius: "12px",
    boxShadow: "0 6px 14px rgba(0,0,0,0.06)",
    maxWidth: "500px",
  },

  title: {
    marginBottom: "20px",
  },

  row: {
    marginBottom: "12px",
  },

  label: {
    fontWeight: "600",
  },
};

const Profile = () => {

  // Temporary dummy user
  const user = {
    name: "Charan",
    role: "Fleet System User",
    email: "charan@neurofleetx.com",
    phone: "+91 98765 43210",
  };

  return (

    <div style={styles.container}>

      <h2 style={styles.title}>👤 User Profile</h2>

      <div style={styles.row}>
        <span style={styles.label}>Name: </span> {user.name}
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Role: </span> {user.role}
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Email: </span> {user.email}
      </div>

      <div style={styles.row}>
        <span style={styles.label}>Phone: </span> {user.phone}
      </div>

    </div>

  );
};

export default Profile;
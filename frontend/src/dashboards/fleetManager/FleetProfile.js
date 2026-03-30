import React, { useEffect, useState } from "react";

function FleetProfile() {

  const [profile, setProfile] = useState(null);

  useEffect(() => {
    fetchProfile();
  }, []);

  const fetchProfile = async () => {

    try {

      const token = localStorage.getItem("token");

      const res = await fetch(
        "http://localhost:8080/fleet/vehicles/profile",
        {
          headers: {
            Authorization: "Bearer " + token
          }
        }
      );

      const data = await res.json();

      setProfile(data);

    } catch {

      alert("Failed to load profile");

    }
  };

  if (!profile) return <p>Loading profile...</p>;

  return (

    <div style={container}>

      <h3 style={{ marginBottom: "25px" }}>👤 Fleet Manager Profile</h3>

      <div style={card}>

        <p><strong>Name:</strong> {profile.fullName || "N/A"}</p>

        <p><strong>Email:</strong> {profile.email}</p>

        <p><strong>Phone:</strong> {profile.phoneNumber || "N/A"}</p>

        <p><strong>Gender:</strong> {profile.gender || "N/A"}</p>

        <p><strong>Company:</strong> {profile.companyName || "N/A"}</p>

        <p><strong>Role:</strong> {profile.role}</p>

      </div>

    </div>

  );
}

const container = {
  maxWidth: "600px"
};

const card = {
  background: "white",
  padding: "25px",
  borderRadius: "10px",
  boxShadow: "0 4px 12px rgba(0,0,0,0.08)",
  lineHeight: "2"
};

export default FleetProfile;
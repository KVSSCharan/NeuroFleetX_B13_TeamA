import React, { useState } from "react";
import "./App.css";
import "leaflet/dist/leaflet.css";
import AdminDashboard from "./dashboards/AdminDashboard";
import FleetManagerDashboard from "./dashboards/FleetManagerDashboard";
import DriverDashboard from "./dashboards/DriverDashboard";
import CustomerDashboard from "./dashboards/CustomerDashboard";

function App() {

  const [isSignup, setIsSignup] = useState(true);
  const [role, setRole] = useState("");
  const [loggedInRole, setLoggedInRole] = useState(null);

  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [gender, setGender] = useState("");
  const [phone, setPhone] = useState("");
  const [company, setCompany] = useState("");
  const [licenseNo, setLicenseNo] = useState("");
  const [govtId, setGovtId] = useState("");

  const clearFields = () => {
    setName("");
    setEmail("");
    setPassword("");
    setGender("");
    setPhone("");
    setCompany("");
    setLicenseNo("");
    setGovtId("");
  };

  const handleSubmit = async (e) => {

    e.preventDefault();

    const url = isSignup
      ? "http://localhost:8080/api/auth/signup"
      : "http://localhost:8080/api/auth/login";

    const payload = isSignup
  ? {
      fullName: name,
      email,
      password,
      gender,
      phoneNumber: phone,
      companyName: company,
      licenseNo,
      govtId,
      role
    }
      : {
          email,
          password
        };

    try {

      const response = await fetch(url, {
        method: "POST",
        headers: {
          "Content-Type": "application/json"
        },
        body: JSON.stringify(payload)
      });

      let data = {};

      try {
        data = await response.json();
      } catch {
        // response not JSON
      }

      if (!response.ok) {
        alert(data.message || "Invalid email or password");
        return;
      }

      if (isSignup) {

        if (data.message === "Email already exists!") {
          alert("This email is already registered. Please login.");
          return;
        }

        alert("Signup successful! Please login.");
        setIsSignup(false);
        clearFields();

      } else {

        localStorage.setItem("token", data.token);
        localStorage.setItem("role", data.role);

        alert(`Login successful as ${data.role}`);
        setLoggedInRole(data.role);

      }

    } catch (error) {
      alert("Cannot connect to backend");
    }

  };

  /* DASHBOARDS */

  if (loggedInRole === "ADMIN") return <AdminDashboard />;
  if (loggedInRole === "FLEET_MANAGER") return <FleetManagerDashboard />;
  if (loggedInRole === "DRIVER") return <DriverDashboard />;
  if (loggedInRole === "CUSTOMER") return <CustomerDashboard />;

  /* LOGIN / SIGNUP UI */

  return (

    <div className="container">

      <div className="form-wrapper">

        <div className="card">

          <h2>{isSignup ? "Sign Up" : "Login"}</h2>

          <form onSubmit={handleSubmit}>

            {isSignup && (
              <>

                {/* ROLE DROPDOWN FIRST */}
                <select
                  value={role}
                  required
                  onChange={(e) => {
                    setRole(e.target.value);
                    clearFields();
                  }}
                >
                  <option value="">Select Role</option>
                  <option value="ADMIN">Admin</option>
                  <option value="FLEET_MANAGER">Fleet Manager</option>
                  <option value="DRIVER">Driver</option>
                  <option value="CUSTOMER">Customer</option>
                </select>

                <input
                  type="text"
                  placeholder="Full Name"
                  value={name}
                  required
                  onChange={(e) => setName(e.target.value)}
                />

              </>
            )}

            <input
              type="email"
              placeholder="Email ID"
              value={email}
              required
              onChange={(e) => setEmail(e.target.value)}
            />

            <input
              type="password"
              placeholder="Password"
              value={password}
              required
              onChange={(e) => setPassword(e.target.value)}
            />

            {isSignup && (
              <>
                <select
                  value={gender}
                  required
                  onChange={(e) => setGender(e.target.value)}
                >
                  <option value="">Select Gender</option>
                  <option value="Male">Male</option>
                  <option value="Female">Female</option>
                  <option value="Other">Other</option>
                </select>

                <input
                  type="text"
                  placeholder="Phone Number"
                  value={phone}
                  required
                  onChange={(e) => setPhone(e.target.value)}
                />

                {role === "FLEET_MANAGER" && (
                  <input
                    type="text"
                    placeholder="Company Name"
                    value={company}
                    required
                    onChange={(e) => setCompany(e.target.value)}
                  />
                )}

                {role === "DRIVER" && (
                  <input
                    type="text"
                    placeholder="Driver License Number"
                    value={licenseNo}
                    required
                    onChange={(e) => setLicenseNo(e.target.value)}
                  />
                )}

                {role === "CUSTOMER" && (
                  <input
                    type="text"
                    placeholder="Government ID Number"
                    value={govtId}
                    required
                    onChange={(e) => setGovtId(e.target.value)}
                  />
                )}

              </>
            )}

            <button type="submit">
              {isSignup ? "Sign Up" : "Login"}
            </button>

          </form>

          <p className="switch">

            {isSignup ? (
              <>
                Already have an account?{" "}
                <span onClick={() => setIsSignup(false)}>Login</span>
              </>
            ) : (
              <>
                New user?{" "}
                <span onClick={() => setIsSignup(true)}>Sign Up</span>
              </>
            )}

          </p>

        </div>

      </div>

    </div>

  );

}

export default App;
import React from "react";
import {
  BrowserRouter,
  Routes,
  Route,
  Link,
  useNavigate,
  Navigate
} from "react-router-dom";

import Profile from "./Profile";
import EditProfile from "./EditProfile";
import Clothing from "./Clothing";
import SendSwapRequest from "./SendSwapRequest";
import SentRequests from "./SentRequests";

import "./App.css";

function Register() {
  const [name, setName] = React.useState("");
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [message, setMessage] = React.useState("");

  const handleRegister = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/register",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ name, email, password })
        }
      );

      const data = await response.json();

      if (response.ok) {
        setMessage("Registration successful! You can now login.");
      } else {
        setMessage(data.message || "Registration failed.");
      }
    } catch (error) {
      setMessage("Could not connect to the server.");
    }
  };

  return (
    <div className="auth-container">
      <div className="welcome-section">
        <p className="welcome-tagline">
          SECOND-HAND. FIRST CHOICE.
        </p>
        <h2>Find your next favorite.</h2>
        <p>
          Discover pre-loved fashion and give clothes a new life with Rewear.
        </p>
      </div>

      <h1>Create an Account</h1>
      <p>Join Rewear and give clothes a second life.</p>

      <form onSubmit={handleRegister}>
        <input
          type="text"
          placeholder="Full Name"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit">Register</button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Already have an account? <Link to="/login">Login</Link>
      </p>
    </div>
  );
}

function Login() {
  const [email, setEmail] = React.useState("");
  const [password, setPassword] = React.useState("");
  const [message, setMessage] = React.useState("");

  const navigate = useNavigate();

  const handleLogin = async (event) => {
    event.preventDefault();

    try {
      const response = await fetch(
        "http://localhost:3000/api/auth/login",
        {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({ email, password })
        }
      );

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("token", data.token);
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/profile");
      } else {
        setMessage(data.message || "Login failed.");
      }
    } catch (error) {
      setMessage("Could not connect to the server.");
    }
  };

  return (
    <div className="profile-container">
      <h1>Welcome Back</h1>
      <p>Login to your Rewear account.</p>

      <form onSubmit={handleLogin}>
        <input
          type="email"
          placeholder="Email Address"
          value={email}
          onChange={(event) => setEmail(event.target.value)}
          required
        />

        <input
          type="password"
          placeholder="Password"
          value={password}
          onChange={(event) => setPassword(event.target.value)}
          required
        />

        <button type="submit">Login</button>
      </form>

      {message && <p>{message}</p>}

      <p>
        Don't have an account? <Link to="/register">Register</Link>
      </p>
    </div>
  );
}

// Protect swap request pages
function ProtectedRoute({ children }) {
  const token = localStorage.getItem("token");

  if (!token) {
    return <Navigate to="/login" replace />;
  }

  return children;
}

function App() {
  return (
    <BrowserRouter>
      <header className="rewear-header">
        <Link to="/" className="rewear-logo">
          Rewear
        </Link>

        <nav>
          <Link to="/">Register</Link>
          <Link to="/login">Login</Link>
          <Link to="/profile">My Profile</Link>
          <Link to="/clothing">Clothing</Link>
          <Link to="/sent-requests">My Sent Requests</Link>
        </nav>
      </header>

      <Routes>
        <Route path="/" element={<Register />} />
        <Route path="/register" element={<Register />} />
        <Route path="/login" element={<Login />} />
        <Route path="/profile" element={<Profile />} />
        <Route path="/edit-profile" element={<EditProfile />} />
        <Route path="/clothing" element={<Clothing />} />

        {/* Case 4 — Send Swap Request */}
        <Route
          path="/swap-request/:id"
          element={
            <ProtectedRoute>
              <SendSwapRequest />
            </ProtectedRoute>
          }
        />

        {/* Case 4 — View and Manage Sent Requests */}
        <Route
          path="/sent-requests"
          element={
            <ProtectedRoute>
              <SentRequests />
            </ProtectedRoute>
          }
        />

      </Routes>
    </BrowserRouter>
  );
}

export default App;
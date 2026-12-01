import React from "react";
import { Link, useNavigate } from "react-router-dom";

function Profile() {
  const [user, setUser] = React.useState(null);
  const [message, setMessage] = React.useState("Loading profile...");

  const navigate = useNavigate();

  React.useEffect(() => {
    const token = localStorage.getItem("token");

    if (!token) {
      navigate("/login");
      return;
    }

    const getProfile = async () => {
      try {
        const response = await fetch("http://localhost:3000/api/profile", {
          method: "GET",
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setUser(data.user);
          setMessage("");
        } else {
          setMessage(data.message || "Could not load profile.");
        }
      } catch (error) {
        setMessage("Could not connect to the server.");
      }
    };

    getProfile();
  }, [navigate]);

  const handleLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  if (!user) {
    return <p>{message}</p>;
  }

  return (
    <div>
      <h1>My Rewear Profile</h1>

      <h2>{user.name}</h2>
      <p>Email: {user.email}</p>
      <p>Bio: {user.bio || "No bio added yet."}</p>

      {user.profilePicture && (
        <img
          src={user.profilePicture}
          alt="Profile"
          width="120"
        />
      )}

      <p>
        <Link to="/edit-profile">Edit Profile</Link>
      </p>

      <button onClick={handleLogout}>Logout</button>
    </div>
  );
}

export default Profile;
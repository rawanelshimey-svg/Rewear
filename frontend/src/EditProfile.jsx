import React from "react";
import { useNavigate } from "react-router-dom";

function EditProfile() {
  const [name, setName] = React.useState("");
  const [bio, setBio] = React.useState("");
  const [profilePicture, setProfilePicture] = React.useState("");
  const [message, setMessage] = React.useState("");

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
          headers: {
            Authorization: `Bearer ${token}`
          }
        });

        const data = await response.json();

        if (response.ok) {
          setName(data.user.name || "");
          setBio(data.user.bio || "");
          setProfilePicture(data.user.profilePicture || "");
        } else {
          setMessage(data.message || "Could not load profile.");
        }
      } catch (error) {
        setMessage("Could not connect to the server.");
      }
    };

    getProfile();
  }, [navigate]);

  const handleUpdate = async (event) => {
    event.preventDefault();

    const token = localStorage.getItem("token");

    try {
      const response = await fetch("http://localhost:3000/api/profile", {
        method: "PUT",
        headers: {
          "Content-Type": "application/json",
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({
          name,
          bio,
          profilePicture
        })
      });

      const data = await response.json();

      if (response.ok) {
        localStorage.setItem("user", JSON.stringify(data.user));
        navigate("/profile");
      } else {
        setMessage(data.message || "Profile update failed.");
      }
    } catch (error) {
      setMessage("Could not connect to the server.");
    }
  };

  return (
    <div className="auth-container">
      <h1>Edit My Profile</h1>

      <form onSubmit={handleUpdate}>
        <label>Full Name</label>
        <input
          type="text"
          value={name}
          onChange={(event) => setName(event.target.value)}
          required
        />

        <label>Bio</label>
        <textarea
          value={bio}
          onChange={(event) => setBio(event.target.value)}
          placeholder="Tell us a little about yourself"
        />

        <label>Profile Picture URL</label>
        <input
          type="url"
          value={profilePicture}
          onChange={(event) => setProfilePicture(event.target.value)}
          placeholder="Paste an image URL"
        />

        <button type="submit">Save Changes</button>
      </form>

      {message && <p>{message}</p>}
    </div>
  );
}

export default EditProfile;
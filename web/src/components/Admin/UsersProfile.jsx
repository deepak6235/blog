import React, { useEffect, useState } from "react";
import axios from "axios";
import { useParams, useNavigate } from "react-router-dom";
import "./UserProfile.css";

const UserProfile = () => {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const navigate = useNavigate();

  useEffect(() => {
    const fetchUser = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/user/${id}`);
        setUser(res.data);
      } catch (err) {
        console.error("Error fetching user:", err);
      }
    };
    fetchUser();
  }, [id]);

  if (!user) return <p>Loading user profile...</p>;

  return (
    <div className="user-profile-container">
      <div className="user-card">
        <div className="avatar-big">{user.name.charAt(0).toUpperCase()}</div>
        <h2>{user.auth.username}</h2>
        <p><strong>📧 Email:</strong> {user.email}</p>
        <p><strong>📱 Phone:</strong> {user.phone}</p>
        <p><strong>🎂 Age:</strong> {user.age}</p>
        <button className="back-btn" onClick={() => navigate(-1)}>⬅ Back</button>
      </div>
    </div>
  );
};

export default UserProfile;

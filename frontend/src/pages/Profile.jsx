import { useState } from 'react';
import { User } from 'lucide-react';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import '../styles/profile.css';



const Profile = () => {
  const loggedInEmail = localStorage.getItem("userEmail") || "admin@test.com";
  const loggedInRole = localStorage.getItem("userRole") || "Viewer";

  const [oldPassword, setOldPassword] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");

  const handleChangePassword = (e) => {
    e.preventDefault();

    if (!oldPassword || !newPassword || !confirmPassword) {
      alert("Please fill in all password fields.");
      return;
    }

    if (newPassword !== confirmPassword) {
      alert("New password and confirmation do not match.");
      return;
    }

    if (newPassword.length < 4) {
      alert("Password must be at least 4 characters long.");
      return;
    }

    fetch("http://127.0.0.1:5000/profile/password", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: loggedInEmail,
        old_password: oldPassword,
        new_password: newPassword
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Password updated successfully!");
          setOldPassword("");
          setNewPassword("");
          setConfirmPassword("");
        } else {
          alert(data.error || "Password change failed.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error updating system password.");
      });
  };



  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div className="profile-container">
        
        {/* Header */}
        <header className="profile-header" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <User size={28} color="#4f46e5" /> Profile
          </h1>
        </header>

        {/* Profile Split Layout */}
        <div className="profile-grid">
          
          {/* User Meta Card */}
          <div className="profile-card">
            <h2>Account Details</h2>
            <div className="profile-avatar-large">
              {loggedInEmail.substring(0, 2).toUpperCase()}
            </div>
            
            <div className="profile-details-list">
              <div className="profile-details-item">
                <span className="label">Registered Email</span>
                <span className="value" title={loggedInEmail}>{loggedInEmail}</span>
              </div>
              <div className="profile-details-item">
                <span className="label">System Role</span>
                <span className="value">
                  <span className="role-badge-large">{loggedInRole}</span>
                </span>
              </div>
              <div className="profile-details-item">
                <span className="label">Status</span>
                <span className="value" style={{ color: '#16a34a', fontWeight: 'bold' }}>Active</span>
              </div>
            </div>
          </div>

          {/* Change Password Card */}
          <div className="profile-card">
            <h2>Update Security Password</h2>
            <form className="profile-form" onSubmit={handleChangePassword}>
              <div className="profile-input-group">
                <label>Current Password</label>
                <input
                  type="password"
                  placeholder="Enter current password"
                  value={oldPassword}
                  onChange={(e) => setOldPassword(e.target.value)}
                  required
                />
              </div>
              <div className="profile-input-group">
                <label>New Password</label>
                <input
                  type="password"
                  placeholder="Enter new password"
                  value={newPassword}
                  onChange={(e) => setNewPassword(e.target.value)}
                  required
                />
              </div>
              <div className="profile-input-group">
                <label>Confirm New Password</label>
                <input
                  type="password"
                  placeholder="Confirm new password"
                  value={confirmPassword}
                  onChange={(e) => setConfirmPassword(e.target.value)}
                  required
                />
              </div>
              <button className="btn-profile-submit" type="submit">
                Save Changes
              </button>
            </form>
          </div>

        </div>



      </div>
    </div>
  );
};

export default Profile;
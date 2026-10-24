import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { Users as UsersIcon, ShieldAlert, Trash2, Search, UserPlus, CheckCircle, Clock, Key } from 'lucide-react';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import '../styles/users.css';

const Users = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [newEmail, setNewEmail] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [newRole, setNewRole] = useState("Viewer");
  const [creating, setCreating] = useState(false);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [passwordResets, setPasswordResets] = useState([]);
  const [resetTempPasswords, setResetTempPasswords] = useState({});
  const navigate = useNavigate();

  const loggedInEmail = localStorage.getItem("userEmail") || "admin@test.com";
  const loggedInRole = localStorage.getItem("userRole") || "Viewer";

  const fetchUsers = useCallback(() => {
    queueMicrotask(() => setLoading(true));
    fetch("http://127.0.0.1:5000/users")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUsers(data.users);
        } else {
          toast.error("Failed to load users database.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error communicating with authentication server.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, []);

  const handleCreateUser = (e) => {
    e.preventDefault();
    if (!newEmail || !newPassword) {
      toast.warning("Email and password are required.");
      return;
    }
    if (newPassword.length < 4) {
      toast.warning("Password must be at least 4 characters long.");
      return;
    }
    setCreating(true);

    fetch("http://127.0.0.1:5000/users/create", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        email: newEmail,
        password: newPassword,
        role: newRole,
        admin_user: loggedInEmail
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("User created successfully!");
          setNewEmail("");
          setNewPassword("");
          setNewRole("Viewer");
          fetchUsers(); // Refresh list
        } else {
          toast.error(data.error || "Failed to create user.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error creating user.");
      })
      .finally(() => {
        setCreating(false);
      });
  };

  const fetchPendingRequests = useCallback(() => {
    fetch("http://127.0.0.1:5000/permissions/pending")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setPendingRequests(data.pending);
        }
      })
      .catch((err) => console.error("Error loading pending requests:", err));
  }, []);

  const handleApproveRequest = (permissionId) => {
    fetch("http://127.0.0.1:5000/permissions/approve", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        permission_id: permissionId,
        admin_user: loggedInEmail
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Access granted successfully!");
          setPendingRequests(pendingRequests.filter(r => r.id !== permissionId));
        } else {
          toast.error(data.error || "Failed to grant access.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error approving request.");
      });
  };

  const fetchPasswordResets = useCallback(() => {
    fetch("http://127.0.0.1:5000/password-reset/pending")
      .then((res) => res.json())
      .then((data) => { if (data.success) setPasswordResets(data.resets); })
      .catch((err) => console.error("Error loading password resets:", err));
  }, []);

  const handleApproveReset = (resetId) => {
    const tempPwd = (resetTempPasswords[resetId] || "").trim();
    if (!tempPwd || tempPwd.length < 4) {
      toast.warning("Please enter a temporary password (min 4 characters).");
      return;
    }
    fetch("http://127.0.0.1:5000/password-reset/approve", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ reset_id: resetId, temp_password: tempPwd, admin_user: loggedInEmail }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Temp password sent! User can log in with it.");
          fetchPasswordResets();
          setResetTempPasswords((prev) => { const n = { ...prev }; delete n[resetId]; return n; });
        } else {
          toast.error(data.error || "Failed to approve reset.");
        }
      })
      .catch((err) => { console.error(err); toast.error("Error approving reset."); });
  };

  useEffect(() => {
    if (loggedInRole === "Admin") {
      fetchUsers();
      fetchPendingRequests();
      fetchPasswordResets();
    }
  }, [loggedInRole, fetchUsers, fetchPendingRequests, fetchPasswordResets]);

  const handleRoleChange = (userId, newRole) => {
    // Prevent self downgrade
    const userToChange = users.find(u => u.id === userId);
    if (userToChange && userToChange.email === loggedInEmail) {
      toast.warning("You cannot downgrade or change your own admin account role.");
      return;
    }

    fetch("http://127.0.0.1:5000/users/role", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        id: userId,
        role: newRole,
        admin_user: loggedInEmail
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("User role updated successfully!");
          setUsers(users.map(u => u.id === userId ? { ...u, role: newRole } : u));
        } else {
          toast.error(data.error || "Failed to update role.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error updating user role.");
      });
  };

  const handleDeleteUser = (userId) => {
    const userToDelete = users.find(u => u.id === userId);
    if (!userToDelete) return;

    if (userToDelete.email === loggedInEmail) {
      toast.error("You cannot delete your own admin account.");
      return;
    }

    fetch(`http://127.0.0.1:5000/users/delete/${userId}?admin_user=${encodeURIComponent(loggedInEmail)}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("User account deleted successfully!");
          setUsers(users.filter(u => u.id !== userId));
        } else {
          toast.error(data.error || "Failed to delete account.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error deleting user profile.");
      });
  };

  // Filtered users
  const filteredUsers = users.filter(user => 
    user.email.toLowerCase().includes(searchTerm.toLowerCase())
  );

  // Render Restricted Warning if User is NOT Admin
  if (loggedInRole !== "Admin") {
    return (
      <div style={{ display: 'flex', height: '100vh' }}>
        <Sidebar />
        <div className="restricted-container">
          <div className="restricted-card">
            <div className="restricted-icon-box">
              <ShieldAlert size={36} />
            </div>
            <h2>Privilege Authorization Required</h2>
            <p>
              Your account <strong>({loggedInEmail})</strong> is logged in with <strong>{loggedInRole}</strong> privileges. 
              Only system administrators have permissions to view logs, assign roles, or manage users.
            </p>
            <button 
              className="btn-restricted-back"
              onClick={() => navigate('/dashboard')}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div className="users-container">
        
        {/* Header */}
        <header className="users-header" style={{ marginBottom: '24px' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
            <UsersIcon size={28} color="#4f46e5" /> Users
          </h1>
        </header>

        {/* Create User Form Card */}
        <div className="user-creation-card">
          <h2>
            <UserPlus size={20} color="#4f46e5" /> Create New User Account
          </h2>
          <form className="user-creation-form" onSubmit={handleCreateUser}>
            <div className="form-group">
              <label>Email Address</label>
              <input
                type="email"
                placeholder="Enter user email..."
                value={newEmail}
                onChange={(e) => setNewEmail(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>Password</label>
              <input
                type="password"
                placeholder="Enter password..."
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                required
              />
            </div>
            <div className="form-group">
              <label>System Role</label>
              <select
                value={newRole}
                onChange={(e) => setNewRole(e.target.value)}
              >
                <option value="Admin">Admin</option>
                <option value="Employee">Employee</option>
                <option value="Viewer">Viewer</option>
              </select>
            </div>
            <button className="btn-create-submit" type="submit" disabled={creating}>
              {creating ? "Creating..." : "Create Account"}
            </button>
          </form>
        </div>

        {/* Viewer Document Access Requests Card - directly below Create User */}
        <div className="users-table-card" style={{ marginTop: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
            <CheckCircle size={20} color="#7e22ce" /> Viewer Document Access Requests
          </h2>
          {pendingRequests.length > 0 ? (
            <table className="users-table">
              <thead>
                <tr>
                  <th>Viewer (Who)</th>
                  <th>Document (What)</th>
                  <th>Requested At (When)</th>
                  <th>Purpose (Why)</th>
                  <th style={{ width: '120px', textAlign: 'center' }}>Approve</th>
                </tr>
              </thead>
              <tbody>
                {pendingRequests.map((req) => (
                  <tr key={req.id}>
                    <td><span className="user-email-text">{req.user_email}</span></td>
                    <td>
                      <div style={{ display: 'inline-flex', alignItems: 'center', gap: '6px', fontWeight: 600, color: '#4f46e5' }}>
                        <code>{req.document_name}</code>
                      </div>
                    </td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '12px' }}>
                        <Clock size={12} />
                        {req.requested_at ? new Date(req.requested_at * 1000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'N/A'}
                      </span>
                    </td>
                    <td>
                      <span style={{ fontSize: '13px', color: '#374151' }}>{req.purpose || <em style={{ color: '#94a3b8' }}>Not provided</em>}</span>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn-create-submit"
                        onClick={() => handleApproveRequest(req.id)}
                        style={{ height: '30px', padding: '0 12px', fontSize: '12px' }}
                      >
                        Grant Access
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
              No pending Viewer access requests.
            </div>
          )}
        </div>

        {/* Password Reset Requests Card */}
        <div className="users-table-card" style={{ marginTop: '24px' }}>
          <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: '20px', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
            <Key size={20} color="#7e22ce" /> Password Reset Requests
          </h2>
          {passwordResets.length > 0 ? (
            <table className="users-table">
              <thead>
                <tr>
                  <th>User (Who)</th>
                  <th>Requested At (When)</th>
                  <th>Set Temporary Password</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>Approve</th>
                </tr>
              </thead>
              <tbody>
                {passwordResets.map((reset) => (
                  <tr key={reset.id}>
                    <td><span className="user-email-text">{reset.email}</span></td>
                    <td>
                      <span style={{ display: 'flex', alignItems: 'center', gap: '5px', color: '#64748b', fontSize: '12px' }}>
                        <Clock size={12} />
                        {new Date(reset.requested_at * 1000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                      </span>
                    </td>
                    <td>
                      <input
                        type="text"
                        placeholder="Enter temp password (min 4 chars)"
                        value={resetTempPasswords[reset.id] || ""}
                        onChange={(e) => setResetTempPasswords((prev) => ({ ...prev, [reset.id]: e.target.value }))}
                        style={{ padding: '6px 10px', border: '1px solid #d8b4fe', borderRadius: '6px', fontSize: '12px', fontFamily: 'monospace', width: '220px', outline: 'none' }}
                      />
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn-create-submit"
                        onClick={() => handleApproveReset(reset.id)}
                        style={{ height: '30px', padding: '0 12px', fontSize: '12px', backgroundColor: '#7e22ce', border: 'none' }}
                      >
                        Send Password
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '30px', textAlign: 'center', color: '#64748b' }}>
              No pending password reset requests.
            </div>
          )}
        </div>

        {/* Accounts Card Table */}
        <div className="users-table-card" style={{ marginTop: '24px', marginBottom: '30px' }}>
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '20px', borderBottom: '1px solid #f1f5f9' }}>
            <h2 style={{ fontSize: '18px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
              <UsersIcon size={20} color="#4f46e5" /> User Profiles
            </h2>
            <div className="search-input-wrapper" style={{ margin: 0, width: '300px' }}>
              <Search className="search-icon" size={16} />
              <input
                type="text"
                placeholder="Search users by email address..."
                className="search-input"
                value={searchTerm}
                onChange={(e) => setSearchTerm(e.target.value)}
                style={{ padding: '8px 12px 8px 36px', fontSize: '13px' }}
              />
            </div>
          </div>

          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
              Fetching users index from PostgreSQL database...
            </div>
          ) : filteredUsers.length > 0 ? (
            <table className="users-table">
              <thead>
                <tr>
                  <th>User Profile</th>
                  <th>ID</th>
                  <th>Current Role</th>
                  <th style={{ width: '100px', textAlign: 'center' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {filteredUsers.map((user) => (
                  <tr key={user.id}>
                    <td>
                      <div className="user-identity-cell">
                        <div className="user-avatar">
                          {user.email.substring(0, 2).toUpperCase()}
                        </div>
                        <span className="user-email-text">{user.email}</span>
                      </div>
                    </td>
                    <td><code>#{user.id}</code></td>
                    <td>
                      <select
                        className="role-select-box"
                        value={user.role}
                        onChange={(e) => handleRoleChange(user.id, e.target.value)}
                        disabled={user.email === loggedInEmail}
                      >
                        <option value="Admin">Admin</option>
                        <option value="Employee">Employee</option>
                        <option value="Viewer">Viewer</option>
                      </select>
                    </td>
                    <td style={{ textAlign: 'center' }}>
                      <button
                        className="btn-action delete"
                        onClick={() => handleDeleteUser(user.id)}
                        disabled={user.email === loggedInEmail}
                        title={user.email === loggedInEmail ? "You cannot delete yourself" : "Delete user"}
                      >
                        <Trash2 size={15} />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          ) : (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
              No user accounts found matching '{searchTerm}'.
            </div>
          )}
        </div>

      </div>
    </div>
  );
};

export default Users;
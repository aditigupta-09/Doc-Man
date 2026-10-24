import {
  LayoutDashboard,
  FolderOpen,
  Search,
  Users,
  User,
  LogOut,
} from "lucide-react";
import { useNavigate, useLocation } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/sidebar.css";

export default function Sidebar() {
  const navigate = useNavigate();
  const location = useLocation();

  const handleLogout = () => {
    localStorage.removeItem("userEmail");
    localStorage.removeItem("userRole");
    toast.info("Logged out successfully.");
    navigate('/');
  };

  const userEmail = localStorage.getItem("userEmail") || "Guest User";
  const userRole = localStorage.getItem("userRole") || "Viewer";

  return (
    <aside className="sidebar">
      <div>
        <div className="logo-box">
          <div>
            <h2>Doc-Man</h2>
          </div>
        </div>

        <div className="menu">
          <div 
            className={`menu-item ${location.pathname === '/dashboard' ? 'active' : ''}`} 
            onClick={() => navigate('/dashboard')}
            style={{ cursor: "pointer" }}
          >
            <LayoutDashboard size={20}/>
            Dashboard
          </div>

          <div 
            className={`menu-item ${location.pathname === '/documents' ? 'active' : ''}`} 
            onClick={() => navigate('/documents')}
            style={{ cursor: "pointer" }}
          >
            <FolderOpen size={20}/>
            Documents
          </div>

          <div 
            className={`menu-item ${location.pathname === '/search' ? 'active' : ''}`} 
            onClick={() => navigate('/search')}
            style={{ cursor: "pointer" }}
          >
            <Search size={20}/>
            AI Search
          </div>

          {userRole === "Admin" && (
            <div 
              className={`menu-item ${location.pathname === '/users' ? 'active' : ''}`} 
              onClick={() => navigate('/users')}
              style={{ cursor: "pointer" }}
            >
              <Users size={20}/>
              Users
            </div>
          )}

          <div 
            className={`menu-item ${location.pathname === '/profile' ? 'active' : ''}`} 
            onClick={() => navigate('/profile')}
            style={{ cursor: "pointer" }}
          >
            <User size={20}/>
            Profile
          </div>
        </div>
      </div>

      <div style={{ display: 'flex', flexDirection: 'column', gap: '10px' }}>
        <div style={{
          padding: '12px 14px',
          backgroundColor: '#1e293b',
          borderRadius: '10px',
          border: '1px solid #334155',
          marginBottom: '5px'
        }}>
          <div style={{
            fontSize: '13px',
            color: '#f8fafc',
            fontWeight: 600,
            whiteSpace: 'nowrap',
            overflow: 'hidden',
            textOverflow: 'ellipsis'
          }} title={userEmail}>
            {userEmail}
          </div>
          <div style={{
            fontSize: '11px',
            color: '#38bdf8',
            marginTop: '4px',
            display: 'inline-block',
            padding: '2px 8px',
            borderRadius: '12px',
            backgroundColor: '#0f172a',
            fontWeight: 700,
            textTransform: 'uppercase',
            letterSpacing: '0.05em'
          }}>
            {userRole}
          </div>
        </div>

        <div 
          className="logout" 
          onClick={handleLogout} 
          style={{ cursor: "pointer" }}
        >
          <LogOut size={20}/>
          Logout
        </div>
      </div>
    </aside>
  );
}
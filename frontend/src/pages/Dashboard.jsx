import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { useDropzone } from 'react-dropzone';
import { toast } from 'react-toastify';
import { 
  Folder, 
  FolderOpen, 
  FileText, 
  ChevronRight, 
  Star, 
  Users, 
  HardDrive, 
  Files, 
  UploadCloud, 
  Trash2, 
  Download, 
  Eye,
  X,
  Brain,
  Upload,
  Edit3,
  FileEdit,
  FileMinus,
  FolderPlus,
  FolderMinus,
  Share2,
  RotateCcw,
  Lock,
  UserPlus,
  UserX,
  Shield,
  ShieldCheck,
  ShieldAlert,
  Key,
  CheckCircle,
  AlertCircle,
  LogOut
} from "lucide-react";
import Sidebar from '../components/Sidebar';
import '../styles/dashboard.css';

const renderActionBadge = (rawAction) => {
  const act = rawAction ? rawAction.toUpperCase().trim() : "UNKNOWN";
  
  let label;
  let icon;
  let bg;
  let color;
  let border;

  switch (act) {
    case "LOGIN_SUCCESS":
    case "LOGIN":
      label = "Successful Login";
      icon = <CheckCircle size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "LOGIN_FAILURE":
      label = "Failed Login";
      icon = <AlertCircle size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    case "LOGOUT":
      label = "Logged Out";
      icon = <LogOut size={12} />;
      bg = "#fffbeb";
      color = "#b45309";
      border = "#fde68a";
      break;

    case "UPLOAD":
    case "FILE_UPLOAD":
      label = "File Uploaded";
      icon = <Upload size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "DOWNLOAD":
    case "FILE_DOWNLOAD":
      label = "File Downloaded";
      icon = <Download size={12} />;
      bg = "#eff6ff";
      color = "#1d4ed8";
      border = "#bfdbfe";
      break;

    case "DELETE_SOFT":
    case "DELETE":
    case "FILE_DELETE":
      label = "File Deleted";
      icon = <Trash2 size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    case "RENAME":
    case "FILE_UPDATE":
    case "UPDATE":
      label = "File Updated";
      icon = <Edit3 size={12} />;
      bg = "#eff6ff";
      color = "#1d4ed8";
      border = "#bfdbfe";
      break;

    case "ANNOTATE":
    case "ANNOTATION":
      label = "Annotation Added";
      icon = <FileEdit size={12} />;
      bg = "#eff6ff";
      color = "#1d4ed8";
      border = "#bfdbfe";
      break;

    case "ANNOTATE_DELETE":
      label = "Annotation Removed";
      icon = <FileMinus size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    case "CREATE_FOLDER":
      label = "Folder Created";
      icon = <FolderPlus size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "DELETE_FOLDER":
      label = "Folder Deleted";
      icon = <FolderMinus size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    case "SHARE":
    case "SHARE_FILE":
      label = "File Shared";
      icon = <Share2 size={12} />;
      bg = "#eff6ff";
      color = "#1d4ed8";
      border = "#bfdbfe";
      break;

    case "RESTORE_FILE":
      label = "File Restored";
      icon = <RotateCcw size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "PASSWORD_CHANGE":
    case "PASSWORD_CHANGED":
      label = "Password Changed";
      icon = <Lock size={12} />;
      bg = "#fffbeb";
      color = "#b45309";
      border = "#fde68a";
      break;

    case "REGISTER":
    case "USER_CREATE":
      label = "User Created";
      icon = <UserPlus size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "USER_DELETE":
      label = "User Deleted";
      icon = <UserX size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    case "ROLE_CHANGE":
      label = "Role Changed";
      icon = <Shield size={12} />;
      bg = "#f3e8ff";
      color = "#6b21a8";
      border = "#d8b4fe";
      break;

    case "ACCESS_REQUEST":
      label = "Access Requested";
      icon = <Key size={12} />;
      bg = "#fffbeb";
      color = "#b45309";
      border = "#fde68a";
      break;

    case "ACCESS_APPROVE":
    case "ACCESS_GRANTED":
      label = "Access Granted";
      icon = <ShieldCheck size={12} />;
      bg = "#ecfdf5";
      color = "#047857";
      border = "#a7f3d0";
      break;

    case "ACCESS_DENIED":
      label = "Access Denied";
      icon = <ShieldAlert size={12} />;
      bg = "#fef2f2";
      color = "#b91c1c";
      border = "#fecaca";
      break;

    default:
      label = act.replace(/_/g, " ").toLowerCase().replace(/\b\w/g, c => c.toUpperCase());
      break;
  }

  return (
    <span style={{
      display: 'inline-flex',
      alignItems: 'center',
      gap: '5px',
      padding: '4px 8px',
      borderRadius: '6px',
      fontSize: '11px',
      fontWeight: 600,
      backgroundColor: bg,
      color: color,
      border: `1px solid ${border}`,
      lineHeight: 1,
      whiteSpace: 'nowrap'
    }}>
      {icon}
      <span>{label}</span>
    </span>
  );
};

// TreeNode sub-component for rendering nested directories recursively (Folders only)
const TreeNode = ({ name, node, path = "", level = 0, onFolderClick }) => {
  const [expanded, setExpanded] = useState(level === 0); // Keep top folders open by default
  const isFolder = node.type === "folder";
  const currentPath = path ? `${path}/${name}` : name;

  if (!isFolder) return null;

  const childrenKeys = Object.keys(node.children).filter(key => node.children[key].type === "folder");
  
  return (
    <div className="tree-node" style={{ paddingLeft: level > 0 ? "10px" : "0px", fontFamily: 'Inter, sans-serif' }}>
      <div 
        className="tree-row" 
        style={{ display: 'flex', alignItems: 'center', cursor: 'pointer', padding: '6px 8px', borderRadius: '6px', transition: 'background-color 0.15s ease' }}
        onMouseEnter={(e) => e.currentTarget.style.backgroundColor = '#f1f5f9'}
        onMouseLeave={(e) => e.currentTarget.style.backgroundColor = 'transparent'}
        onClick={(e) => {
          e.stopPropagation();
          onFolderClick(currentPath);
        }}
      >
        <span 
          className={`tree-chevron ${expanded ? "expanded" : ""}`}
          onClick={(e) => {
            e.stopPropagation();
            setExpanded(!expanded);
          }}
          style={{ display: 'flex', alignItems: 'center', padding: '4px', cursor: 'pointer', color: '#64748b' }}
        >
          <ChevronRight size={14} style={{ transform: expanded ? 'rotate(90deg)' : 'none', transition: 'transform 0.15s ease' }} />
        </span>
        <span className="tree-icon folder-icon" style={{ marginRight: '8px', display: 'flex', alignItems: 'center', color: '#f59e0b' }}>
          {expanded ? <FolderOpen size={18} fill="#fef3c7" /> : <Folder size={18} fill="#fef3c7" />}
        </span>
        <span className="tree-label" style={{ fontWeight: level === 0 ? "600" : "500", fontSize: '13px', color: '#334155' }}>{name}</span>
      </div>
      
      {expanded && (
        <div className="tree-children" style={{ borderLeft: '1px dashed #cbd5e1', marginLeft: '14px', paddingLeft: '8px' }}>
          {childrenKeys.length > 0 ? (
            childrenKeys.map((key) => (
              <TreeNode
                key={key}
                name={key}
                node={node.children[key]}
                path={currentPath}
                level={level + 1}
                onFolderClick={onFolderClick}
              />
            ))
          ) : (
            <div className="tree-empty-msg" style={{ fontSize: '11px', color: '#94a3b8', padding: '4px 16px' }}>Empty folder</div>
          )}
        </div>
      )}
    </div>
  );
};

const Dashboard = () => {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const [aiStatus, setAiStatus] = useState("");
  const [aiSubtext, setAiSubtext] = useState("");
  const [usersCount, setUsersCount] = useState(0);
  const [pendingRequests, setPendingRequests] = useState([]);
  const [loadingRequests, setLoadingRequests] = useState(false);
  const [auditLogs, setAuditLogs] = useState([]);
  const [loadingLogs, setLoadingLogs] = useState(false);
  const [passwordResets, setPasswordResets] = useState([]);
  const [showFavoritesList, setShowFavoritesList] = useState(false);

  const navigate = useNavigate();
  const userEmail = localStorage.getItem("userEmail") || "admin@test.com";
  const userRole = localStorage.getItem("userRole") || "Viewer";

  // Load Starred Favorites from persistent storage
  const [favorites, setFavorites] = useState(() => {
    try {
      const stored = localStorage.getItem("docman_favorites");
      return stored ? JSON.parse(stored) : [];
    } catch {
      return [];
    }
  });

  const fetchFiles = useCallback(() => {
    queueMicrotask(() => setLoading(true));
    fetch(`http://127.0.0.1:5000/files?role=${userRole}&email=${encodeURIComponent(userEmail)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setFiles(data.files);
        }
      })
      .catch((err) => console.error("Error loading files:", err))
      .finally(() => setLoading(false));
  }, [userRole, userEmail]);

  const handleRequestAccess = (documentId) => {
    fetch("http://127.0.0.1:5000/permissions/request", {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        document_id: documentId,
        user_email: userEmail
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Access requested successfully! Wait for Admin approval.");
          fetchFiles();
        } else {
          toast.error(data.error || "Failed to request access.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error requesting access.");
      });
  };

  const fetchUsers = useCallback(() => {
    fetch("http://127.0.0.1:5000/users")
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setUsersCount(data.users.length);
        }
      })
      .catch((err) => console.error("Error loading users count:", err));
  }, []);

  const fetchPendingRequests = useCallback(() => {
    if (userRole !== "Admin") return;
    queueMicrotask(() => setLoadingRequests(true));
    fetch("http://127.0.0.1:5000/permissions/pending")
      .then((res) => res.json())
      .then((data) => { if (data.success) setPendingRequests(data.pending); })
      .catch((err) => console.error("Error loading requests:", err))
      .finally(() => setLoadingRequests(false));
  }, [userRole]);

  const fetchPasswordResets = useCallback(() => {
    if (userRole !== "Admin") return;
    fetch("http://127.0.0.1:5000/password-reset/pending")
      .then((res) => res.json())
      .then((data) => { if (data.success) setPasswordResets(data.resets); })
      .catch((err) => console.error("Error loading password resets:", err));
  }, [userRole]);

  const fetchAuditLogs = useCallback(() => {
    if (userRole !== "Admin") return;
    queueMicrotask(() => setLoadingLogs(true));
    fetch(`http://127.0.0.1:5000/audit-logs?email=${encodeURIComponent(userEmail)}&role=${userRole}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setAuditLogs(data.logs);
        }
      })
      .catch((err) => console.error("Error loading audit logs:", err))
      .finally(() => setLoadingLogs(false));
  }, [userRole, userEmail]);

  useEffect(() => {
    fetchFiles();
    fetchUsers();
    if (userRole === "Admin") {
      fetchPendingRequests();
      fetchPasswordResets();
      fetchAuditLogs();
    }
  }, [fetchFiles, fetchUsers, fetchPendingRequests, fetchPasswordResets, fetchAuditLogs, userRole]);

  const handleDownload = (filename) => {
    const link = document.createElement("a");
    link.href = `http://localhost:5000/download/${encodeURIComponent(filename)}?user=${encodeURIComponent(userEmail)}`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading document...");
  };

  const handleDelete = (filePath) => {
    const fileTarget = files.find(f => f.path === filePath);
    if (fileTarget && fileTarget.uploaded_by && fileTarget.uploaded_by !== userEmail && userRole === "Employee") {
      toast.error("You cannot delete this document as it was uploaded by another employee.", { autoClose: 4500 });
      return;
    }

    fetch(`http://localhost:5000/delete/${encodeURIComponent(filePath)}?user=${encodeURIComponent(userEmail)}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("File deleted successfully!");
          setFiles(prev => prev.filter((f) => f.path !== filePath));
          // Remove from favorites if it was there
          if (favorites.includes(filePath)) {
            const updated = favorites.filter(p => p !== filePath);
            setFavorites(updated);
            localStorage.setItem("docman_favorites", JSON.stringify(updated));
          }
        } else {
          toast.error(data.error || "You cannot delete this document.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error deleting file.");
      });
  };

  const handleToggleStar = (filePath) => {
    let updated;
    if (favorites.includes(filePath)) {
      updated = favorites.filter(p => p !== filePath);
      toast.info("Removed from Starred Favorites");
    } else {
      updated = [...favorites, filePath];
      toast.success("Added to Starred Favorites!");
    }
    setFavorites(updated);
    localStorage.setItem("docman_favorites", JSON.stringify(updated));
  };

  const handleViewDetails = (file) => {
    const formatBytes = (bytes) => {
      if (bytes === 0) return "0 Bytes";
      const k = 1024;
      const sizes = ["Bytes", "KB", "MB", "GB"];
      const i = Math.floor(Math.log(bytes) / Math.log(k));
      return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
    };

    const formatDate = (timestamp) => {
      if (!timestamp) return "N/A";
      const date = new Date(timestamp * 1000);
      return date.toLocaleString("en-US", {
        month: "short",
        day: "numeric",
        year: "numeric",
        hour: "2-digit",
        minute: "2-digit",
      });
    };

    const getFileTypeLabel = (mimeType, ext) => {
      const extension = ext ? ext.toLowerCase() : "";
      if (extension === ".pdf") return "PDF Document";
      if ([".doc", ".docx"].includes(extension)) return "Word Document";
      if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(extension)) return "Image File";
      return mimeType || "Unknown File";
    };

    const formattedSize = formatBytes(file.size);
    const formattedUploadDate = formatDate(file.created_time);
    const formattedLastModified = formatDate(file.modified_time);
    const typeLabel = getFileTypeLabel(file.type, file.extension);

    navigate("/document-details", {
      state: {
        document: {
          name: file.name,
          size: formattedSize,
          uploadDate: formattedUploadDate,
          lastModified: formattedLastModified,
          type: file.type,
          extension: file.extension,
          category: typeLabel.split(" ")[0] || "General",
          status: "AI Classified",
          path: file.path,
          uploaded_by: file.uploaded_by,
          keywords: ["DMS", "AI Classifier", file.extension.replace(".", "").toUpperCase() || "FILE"]
        }
      }
    });
  };

  // Upload handler with mock AI-Classification steps
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);

    try {
      setAiStatus("Scanning Document Structure...");
      setAiSubtext("Reading character layout and file signatures...");
      await new Promise(r => setTimeout(r, 950));

      setAiStatus("Semantic OCR Classifier Running...");
      setAiSubtext("Analyzing card patterns (Aadhaar, PAN, College ID)...");
      await new Promise(r => setTimeout(r, 950));

      setAiStatus("Standardizing Target File Name...");
      setAiSubtext("Auto-renaming document and sync-writing directories...");
      await new Promise(r => setTimeout(r, 850));

      const formData = new FormData();
      formData.append('file', file);
      formData.append('user', userEmail);

      const response = await axios.post('http://localhost:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.is_renamed) {
        toast.success(
          <div style={{ padding: '2px' }}>
            <strong style={{ display: 'block', marginBottom: '4px' }}>AI OCR Classified & Renamed!</strong>
            <span style={{ fontSize: '12px', color: '#374151', display: 'block' }}>
              Renamed generic file: <code>{response.data.original_filename}</code> &rarr; <strong>{response.data.filename}</strong>
            </span>
            <span style={{ fontSize: '12px', color: '#4f46e5', display: 'block', marginTop: '2px' }}>
              Folder: <code>/{response.data.classification}</code>
            </span>
          </div>,
          { autoClose: 7500 }
        );
      } else {
        toast.success(
          <div style={{ padding: '2px' }}>
            <strong style={{ display: 'block', marginBottom: '4px' }}>AI Self-Classification Complete!</strong>
            <span style={{ fontSize: '12px', color: '#374151' }}>
              Placed document in <code>/{response.data.classification}</code>
            </span>
          </div>,
          { autoClose: 6000 }
        );
      }

      // Reload files to trigger tree update
      fetchFiles();
    } catch (error) {
      console.error('Upload Error:', error);
      toast.error('Upload or classification failed. Check console.');
    } finally {
      setUploading(false);
      setAiStatus("");
      setAiSubtext("");
    }
  }, [userEmail, fetchFiles]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, disabled: uploading });

  // JS tree builder helper
  const buildTree = (fileList) => {
    const root = { name: "Root", type: "folder", children: {} };
    
    fileList.forEach(file => {
      const parts = file.path.split('/');
      let current = root;
      
      parts.forEach((part, index) => {
        const isLast = index === parts.length - 1;
        if (isLast) {
          if (part === ".keep") return;
          current.children[part] = {
            name: part,
            type: "file",
            fileData: file
          };
        } else {
          if (!current.children[part]) {
            current.children[part] = {
              name: part,
              type: "folder",
              children: {}
            };
          }
          current = current.children[part];
        }
      });
    });
    
    return root;
  };

  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  const fileTree = buildTree(files);
  const rootChildren = Object.keys(fileTree.children);
  const totalSpace = files.reduce((acc, c) => acc + c.size, 0);
  const activeFavorites = files.filter(file => 
    file.name !== ".keep" && favorites.includes(file.path)
  );

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div className="dashboard-container">
        
        {/* Header */}
        <header className="dashboard-header" style={{ marginBottom: '24px', display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
          <h1 style={{ fontSize: '28px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Dashboard</h1>
          {["employee", "admin"].includes(userRole.toLowerCase()) && (
            <button 
              onClick={() => {
                const name = prompt("Enter folder path to create (e.g. Finance/Q3_Invoices or NewFolder):");
                if (name) {
                  fetch("http://127.0.0.1:5000/create-folder", {
                    method: "POST",
                    headers: { "Content-Type": "application/json" },
                    body: JSON.stringify({ folder_path: name, user: userEmail })
                  })
                    .then(res => res.json())
                    .then(data => {
                      if (data.success) {
                        toast.success(data.message);
                        fetchFiles();
                      } else {
                        toast.error(data.error);
                      }
                    })
                    .catch(() => toast.error("Error creating folder."));
                }
              }}
              style={{ padding: '10px 16px', backgroundColor: '#4f46e5', color: '#ffffff', borderRadius: '8px', border: 'none', fontWeight: 600, cursor: 'pointer', display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px' }}
            >
              <FolderPlus size={16} /> Create Folder
            </button>
          )}
        </header>

        {/* Dynamic Analytics Grid */}
        <section className="dashboard-stats">
          <div className="dashboard-stat-card">
            <div className="stat-icon blue">
              <Files size={24} />
            </div>
            <div className="stat-info">
              <h3>{files.length}</h3>
              <p>Total Documents</p>
            </div>
          </div>
          <div className="dashboard-stat-card">
            <div className="stat-icon green">
              <HardDrive size={24} />
            </div>
            <div className="stat-info">
              <h3>{formatBytes(totalSpace)}</h3>
              <p>Storage Used</p>
            </div>
          </div>
          <div 
            className="dashboard-stat-card" 
            onClick={() => setShowFavoritesList(prev => !prev)}
            style={{ cursor: 'pointer', transition: 'transform 0.15s ease, box-shadow 0.15s ease' }}
            onMouseEnter={(e) => { e.currentTarget.style.transform = 'translateY(-2px)'; e.currentTarget.style.boxShadow = '0 10px 15px -3px rgba(0,0,0,0.1)'; }}
            onMouseLeave={(e) => { e.currentTarget.style.transform = 'none'; e.currentTarget.style.boxShadow = 'none'; }}
          >
            <div className="stat-icon yellow">
              <Star size={24} fill="#eab308" color="#eab308" />
            </div>
            <div className="stat-info">
              <h3>{activeFavorites.length}</h3>
              <p>Favourites</p>
            </div>
          </div>
          {userRole === "Admin" && (
            <div className="dashboard-stat-card">
              <div className="stat-icon purple">
                <Users size={24} />
              </div>
              <div className="stat-info">
                <h3>{usersCount}</h3>
                <p>Active Users</p>
              </div>
            </div>
          )}
        </section>

        {showFavoritesList && (
          <section className="dashboard-favorites-section" style={{ marginBottom: '24px', padding: '20px', backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)', fontFamily: 'Inter, sans-serif' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '16px' }}>
              <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0, display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Star size={18} fill="#eab308" color="#eab308" /> Favourites List
              </h2>
              <button 
                onClick={() => setShowFavoritesList(false)}
                style={{ background: 'none', border: 'none', color: '#64748b', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
              >
                <X size={16} />
              </button>
            </div>
            {activeFavorites.length === 0 ? (
              <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>No favourite documents found.</p>
            ) : (
              <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(280px, 1fr))', gap: '12px' }}>
                {activeFavorites.map(file => (
                  <div key={file.id} style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '12px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px', overflow: 'hidden' }}>
                      <FileText size={18} color="#4f46e5" style={{ flexShrink: 0 }} />
                      <div style={{ overflow: 'hidden' }}>
                        <div style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>{file.name}</div>
                        <div style={{ fontSize: '11px', color: '#64748b', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis' }}>/{file.path}</div>
                      </div>
                    </div>
                    <button 
                      onClick={() => navigate('/documents', { state: { openFile: file } })}
                      style={{ padding: '6px 12px', backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', borderRadius: '6px', fontSize: '11px', fontWeight: 600, cursor: 'pointer', flexShrink: 0, marginLeft: '8px' }}
                    >
                      View
                    </button>
                  </div>
                ))}
              </div>
            )}
          </section>
        )}

        {/* Split Grid: Upload / Explorer or Admin Console */}
        {userRole === "Admin" ? (
          <div className="dashboard-grid" style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '30px', width: '100%' }}>
            
            {/* Left panel: Notifications (read-only) */}
            <div className="dashboard-card" style={{ flex: 1, backgroundColor: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                <span style={{ fontSize: '18px' }}>🔔</span>
                <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>Notifications</h2>
                {(pendingRequests.length + passwordResets.length) > 0 && (
                  <span style={{ marginLeft: 'auto', backgroundColor: '#ef4444', color: '#fff', borderRadius: '999px', padding: '2px 8px', fontSize: '11px', fontWeight: 700 }}>
                    {pendingRequests.length + passwordResets.length} new
                  </span>
                )}
              </div>
              <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '-8px', marginBottom: '14px' }}>
                Go to <strong>Users</strong> to take action on requests.
              </p>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '10px', maxHeight: '400px', overflowY: 'auto' }}>
                {loadingRequests ? (
                  <div style={{ padding: '20px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>Loading...</div>
                ) : (pendingRequests.length + passwordResets.length) === 0 ? (
                  <div style={{ padding: '30px', color: '#94a3b8', fontSize: '13px', textAlign: 'center', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #e2e8f0' }}>
                    No pending notifications.
                  </div>
                ) : (
                  <>
                    {/* Password Reset Notifications */}
                    {passwordResets.map((reset) => (
                      <div key={`reset-${reset.id}`} style={{ backgroundColor: '#fdf4ff', border: '1px solid #e9d5ff', borderRadius: '10px', padding: '14px 16px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#7e22ce' }}>🔑 Password Reset Request</span>
                        <div style={{ fontSize: '11px', color: '#64748b', margin: '3px 0 8px' }}>
                          {new Date(reset.requested_at * 1000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' })}
                        </div>
                        <div style={{ fontSize: '12px', color: '#374151' }}>
                          <span style={{ color: '#64748b' }}>👤 User: </span>
                          <code style={{ color: '#7e22ce', fontWeight: 600 }}>{reset.email}</code>
                        </div>
                      </div>
                    ))}

                    {/* Document Access Notifications */}
                    {pendingRequests.map((req) => (
                      <div key={`access-${req.id}`} style={{ backgroundColor: '#fefce8', border: '1px solid #fde68a', borderRadius: '10px', padding: '14px 16px' }}>
                        <span style={{ fontSize: '13px', fontWeight: 700, color: '#0f172a' }}>🔔 Document Access Request</span>
                        <div style={{ fontSize: '11px', color: '#64748b', margin: '3px 0 8px' }}>
                          {req.requested_at ? new Date(req.requested_at * 1000).toLocaleString('en-US', { month: 'short', day: 'numeric', year: 'numeric', hour: '2-digit', minute: '2-digit' }) : 'Unknown time'}
                        </div>
                        <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '5px', fontSize: '12px' }}>
                          <div><span style={{ color: '#64748b' }}>👤 Who: </span><code style={{ color: '#4f46e5', fontWeight: 600 }}>{req.user_email}</code></div>
                          <div><span style={{ color: '#64748b' }}>📄 Doc: </span><span style={{ color: '#0f172a', fontWeight: 600 }}>{req.document_name}</span></div>
                          {req.purpose && (
                            <div style={{ gridColumn: '1 / -1' }}><span style={{ color: '#64748b' }}>💬 Purpose: </span><span style={{ color: '#374151' }}>{req.purpose}</span></div>
                          )}
                        </div>
                      </div>
                    ))}
                  </>
                )}
              </div>
            </div>

            {/* Right panel: System Audit Logs */}
            <div className="dashboard-card" style={{ flex: 1.2, backgroundColor: '#fff', borderRadius: '12px', padding: '24px', border: '1px solid #e2e8f0', boxShadow: '0 4px 6px -1px rgba(0,0,0,0.05)' }}>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '16px', borderBottom: '1px solid #f1f5f9', paddingBottom: '10px' }}>
                <Brain size={18} color="#9333ea" />
                <h2 style={{ fontSize: '16px', fontWeight: '700', color: '#0f172a', margin: 0 }}>System Audit Logs</h2>
              </div>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '-5px', marginBottom: '15px' }}>
                Inspect real-time operations activity logs recursively updated in the system.
              </p>
              
              <div style={{ overflowX: 'auto', maxHeight: '420px', overflowY: 'auto' }}>
                {loadingLogs ? (
                  <div style={{ padding: '20px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>Loading system logs...</div>
                ) : auditLogs.length > 0 ? (
                  <table style={{ width: '100%', borderCollapse: 'collapse', fontSize: '12px' }}>
                    <thead>
                      <tr style={{ borderBottom: '1px solid #e2e8f0', textAlign: 'left', color: '#475569' }}>
                        <th style={{ padding: '8px', fontWeight: 600 }}>Time</th>
                        <th style={{ padding: '8px', fontWeight: 600 }}>User</th>
                        <th style={{ padding: '8px', fontWeight: 600 }}>Action</th>
                        <th style={{ padding: '8px', fontWeight: 600 }}>Change Type</th>
                        <th style={{ padding: '8px', fontWeight: 600 }}>Details</th>
                      </tr>
                    </thead>
                    <tbody>
                      {auditLogs.slice(0, 30).map((log) => {
                        const act = log.action ? log.action.toUpperCase() : "";
                        const isMod = ["UPLOAD", "RENAME", "DELETE_SOFT", "REGISTER", "PASSWORD_CHANGE", "ROLE_CHANGE", "USER_CREATE", "USER_DELETE", "ANNOTATE", "ANNOTATE_DELETE", "SHARE"].includes(act);
                        
                        return (
                          <tr key={log.id} style={{ borderBottom: '1px solid #f1f5f9' }}>
                            <td style={{ padding: '10px 8px', color: '#64748b', whiteSpace: 'nowrap' }}>
                              {new Date(log.timestamp * 1000).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                            </td>
                            <td style={{ padding: '10px 8px', color: '#0f172a', whiteSpace: 'nowrap', overflow: 'hidden', textOverflow: 'ellipsis', maxWidth: '120px' }} title={log.username}>
                              <code>{log.username}</code>
                            </td>
                            <td style={{ padding: '10px 8px' }}>
                              {renderActionBadge(log.action)}
                            </td>
                            <td style={{ padding: '10px 8px', whiteSpace: 'nowrap' }}>
                              {isMod ? (
                                <span style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold', backgroundColor: '#ecfdf5', color: '#047857', border: '1px solid #a7f3d0' }}>
                                  Modified
                                </span>
                              ) : (
                                <span style={{ padding: '2px 6px', borderRadius: '4px', fontSize: '9px', fontWeight: 'bold', backgroundColor: '#eff6ff', color: '#1d4ed8', border: '1px solid #bfdbfe' }}>
                                  Access
                                </span>
                              )}
                            </td>
                            <td style={{ padding: '10px 8px', color: '#475569', minWidth: '150px' }}>{log.details}</td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                ) : (
                  <div style={{ padding: '30px', color: '#94a3b8', fontSize: '13px', textAlign: 'center' }}>
                    No system audit logs found.
                  </div>
                )}
              </div>
            </div>

          </div>
        ) : (
          <div className="dashboard-grid">
            
            {/* Left panel: Upload & Classify */}
            <div className="dashboard-card">
              <h2>AI Self-Classification</h2>
              <p>Upload new files here. Our AI engine will inspect the document and place it inside the respective folder hierarchy automatically.</p>
              
              {userRole !== "Employee" ? (
                <div 
                  className="upload-dropzone" 
                  style={{ cursor: 'not-allowed', borderColor: '#e2e8f0', background: '#f8fafc' }}
                >
                  <div style={{ color: '#94a3b8', display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', padding: '20px' }}>
                    <Brain size={48} style={{ marginBottom: '12px' }} />
                    <p style={{ fontWeight: 600, color: '#64748b', fontSize: '14px', margin: 0 }}>Upload Access Restricted</p>
                    <p style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px', margin: 0 }}>Only Employees are authorized to add documents.</p>
                  </div>
                </div>
              ) : (
                <div 
                  {...getRootProps()} 
                  className={`upload-dropzone ${isDragActive ? 'active' : ''}`}
                >
                  <input {...getInputProps()} />
                  
                  {uploading ? (
                     <div className="ai-processing-overlay">
                      <div className="ai-pulse-circle">
                        <Brain size={32} />
                      </div>
                      <div className="ai-status-text">{aiStatus}</div>
                      <div className="ai-status-subtext">{aiSubtext}</div>
                    </div>
                  ) : (
                    <>
                      <UploadCloud size={54} color={isDragActive ? '#2563eb' : '#94a3b8'} style={{ marginBottom: '15px' }} />
                      <p>
                        <span>Click to upload</span> or drag and drop files here
                      </p>
                      <p className="hint">Supports PDF, DOCX, DOC, PNG, JPG, ZIP (Max 10MB)</p>
                    </>
                  )}
                </div>
              )}
            </div>

            {/* Right panel: Dynamic Folder Tree Browser */}
            <div className="dashboard-card" style={{ alignSelf: 'start', width: '100%', maxHeight: '550px', overflowY: 'auto' }}>
              <h2>Directory Tree Explorer</h2>
              <p>Browse dynamically created nested folders to navigate directly to their location.</p>
              
              <div className="folder-tree">
                {loading ? (
                  <div className="tree-empty-msg">Syncing tree structure...</div>
                ) : rootChildren.length > 0 ? (
                  rootChildren.map((key) => (
                    <TreeNode
                      key={key}
                      name={key}
                      node={fileTree.children[key]}
                      path=""
                      level={0}
                      onFolderClick={(folderPath) => navigate('/documents', { state: { openFolder: folderPath } })}
                    />
                  ))
                ) : (
                  <div className="tree-empty-msg">
                    No folders present. Upload files to let AI organize them into directories!
                  </div>
                )}
              </div>
            </div>

          </div>
        )}

      </div>
    </div>
  );
};

export default Dashboard;
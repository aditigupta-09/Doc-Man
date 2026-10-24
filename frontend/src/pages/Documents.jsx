import { useState, useEffect, useCallback } from "react";
import { useNavigate, useLocation } from "react-router-dom";
import { useDropzone } from "react-dropzone";
import axios from "axios";
import { 
  Search, 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Files, 
  HardDrive, 
  Upload, 
  AlertCircle,
  X,
  Brain,
  UploadCloud,
  Share2,
  Info,
  Users,
  ExternalLink,
  Loader2,
  FolderPlus,
  Edit2,
  ArrowLeft,
  Folder,
  FolderOpen
} from "lucide-react";
import { toast } from "react-toastify";
import Sidebar from "../components/Sidebar";
import "../styles/documents.css";

// Enhanced Drawer Panel with AI Summary and Share
function DrawerPanel({ selectedFile, setSelectedFile, userEmail, userRole, formatBytes, formatDate, getFileTypeLabel, handleDownload, handleDelete, navigate }) {
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);
  const [showShareInDrawer, setShowShareInDrawer] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [sharing, setSharing] = useState(false);
  const [shares, setShares] = useState([]);

  // Preview text state
  const [previewText, setPreviewText] = useState("");
  const [previewTextLoading, setPreviewTextLoading] = useState(false);

  useEffect(() => {
    if (selectedFile?.path && selectedFile?.extension) {
      const ext = selectedFile.extension.toLowerCase();
      const isImg = [".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(ext);
      const isPdf = ext === ".pdf";
      
      if (!isImg && !isPdf) {
        setPreviewTextLoading(true);
        fetch(`http://127.0.0.1:5000/preview/${encodeURIComponent(selectedFile.path)}?user=${encodeURIComponent(userEmail)}`)
          .then(res => res.json())
          .then(data => {
            if (data.success) {
              setPreviewText(data.content || "No previewable text content extracted.");
            } else {
              setPreviewText("Could not generate preview content.");
            }
          })
          .catch(() => setPreviewText("Error loading preview content."))
          .finally(() => setPreviewTextLoading(false));
      }
    }
  }, [selectedFile?.path, selectedFile?.extension, userEmail]);

  useEffect(() => {
    if (selectedFile?.path) {
      fetch(`http://127.0.0.1:5000/summary/${encodeURIComponent(selectedFile.path)}`)
        .then(res => res.json())
        .then(data => setSummary(data.summary || "Summary not available."))
        .catch(() => setSummary("Failed to load summary."))
        .finally(() => setSummaryLoading(false));
    }
  }, [selectedFile?.path]);

  useEffect(() => {
    if (showShareInDrawer) {
      fetch("http://127.0.0.1:5000/employees")
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            const others = data.employees.filter(e => e.email !== userEmail);
            setEmployees(others);
            if (others.length > 0) setSelectedEmployee(others[0].email);
          }
        })
        .catch(() => {});
      fetch(`http://127.0.0.1:5000/shares/${encodeURIComponent(selectedFile.path)}`)
        .then(res => res.json())
        .then(data => { if (data.success) setShares(data.shares); })
        .catch(() => {});
    }
  }, [showShareInDrawer, selectedFile?.path, userEmail]);

  const handleShareDoc = () => {
    if (!selectedEmployee) return;
    setSharing(true);
    fetch("http://127.0.0.1:5000/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_path: selectedFile.path, shared_by: userEmail, shared_with: selectedEmployee })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success(data.message);
          fetch(`http://127.0.0.1:5000/shares/${encodeURIComponent(selectedFile.path)}`)
            .then(res => res.json())
            .then(d => { if (d.success) setShares(d.shares); });
        } else {
          toast.error(data.error || "Failed to share.");
        }
      })
      .catch(() => toast.error("Error sharing document."))
      .finally(() => setSharing(false));
  };

  const handleViewFullDetails = () => {
    const fmtSize = formatBytes(selectedFile.size);
    const fmtDate = formatDate(selectedFile.created_time);
    const typeLabel = getFileTypeLabel(selectedFile.type, selectedFile.extension);
    navigate("/document-details", {
      state: {
        document: {
          name: selectedFile.name, size: fmtSize, uploadDate: fmtDate,
          lastModified: formatDate(selectedFile.modified_time),
          type: selectedFile.type, extension: selectedFile.extension,
          category: typeLabel.split(" ")[0] || "General", status: "AI Classified",
          path: selectedFile.path,
          uploaded_by: selectedFile.uploaded_by,
          keywords: ["DMS", "AI Classifier", (selectedFile.extension || "").replace(".", "").toUpperCase() || "FILE"]
        }
      }
    });
  };

  const formatShareDate = (ts) => {
    if (!ts) return "";
    return new Date(ts * 1000).toLocaleString("en-US", { month: "short", day: "numeric", hour: "2-digit", minute: "2-digit" });
  };

  return (
    <div style={{ width: '450px', backgroundColor: '#ffffff', borderLeft: '1px solid #e2e8f0', position: 'fixed', right: 0, top: 0, bottom: 0, display: 'flex', flexDirection: 'column', overflowY: 'auto', padding: '24px', boxShadow: '-4px 0 15px -3px rgba(0, 0, 0, 0.05)', zIndex: 100, fontFamily: 'Inter, sans-serif' }}>
      {/* Header */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
        <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px', display: 'flex', alignItems: 'center', gap: '8px' }}>
          <FileText size={18} color="#4f46e5" /> {selectedFile.name}
        </h3>
        <button onClick={() => setSelectedFile(null)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}>
          <X size={20} />
        </button>
      </div>

      {/* Preview Box */}
      <div style={{ height: '220px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: '16px' }}>
        {selectedFile.extension && [".png", ".jpg", ".jpeg", ".webp"].includes(selectedFile.extension.toLowerCase()) ? (
          <img src={`http://127.0.0.1:5000/view/${selectedFile.path}?user=${encodeURIComponent(userEmail)}`} alt={selectedFile.name} style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }} />
        ) : selectedFile.extension && selectedFile.extension.toLowerCase() === ".pdf" ? (
          <iframe src={`http://127.0.0.1:5000/view/${selectedFile.path}?user=${encodeURIComponent(userEmail)}`} title={selectedFile.name} style={{ width: '100%', height: '100%', border: 'none' }} />
        ) : (
          <div style={{ width: '100%', height: '100%', backgroundColor: '#ffffff', padding: '15px', overflowY: 'auto', boxSizing: 'border-box', textAlign: 'left', fontFamily: 'monospace', fontSize: '11px', color: '#1f2937', whiteSpace: 'pre-wrap', alignSelf: 'stretch' }}>
            {previewTextLoading ? (
              <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '8px', color: '#6b7280' }}>
                <Loader2 size={20} style={{ animation: 'spin 1s linear infinite' }} />
                <span style={{ fontSize: '11px' }}>Loading preview...</span>
              </div>
            ) : (
              previewText
            )}
          </div>
        )}
      </div>

      {/* AI Summary */}
      <div style={{ marginBottom: '16px', padding: '14px', backgroundColor: '#fafbff', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
        <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#334155', margin: '0 0 8px 0', display: 'flex', alignItems: 'center', gap: '6px' }}>
          <Info size={14} color="#4f46e5" /> AI Summary
        </h4>
        {summaryLoading ? (
          <p style={{ fontSize: '12px', color: '#94a3b8', margin: 0 }}>Analyzing content...</p>
        ) : (
          <p style={{ fontSize: '12px', color: '#4b5563', lineHeight: '1.6', margin: 0, maxHeight: '80px', overflow: 'hidden', textOverflow: 'ellipsis' }}>{summary}</p>
        )}
      </div>

      {/* File Details */}
      <div style={{ display: 'flex', flexDirection: 'column', gap: '8px', marginBottom: '16px' }}>
        <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#334155', margin: '0 0 2px 0' }}>File Information</h4>
        {[["Size", formatBytes(selectedFile.size)], ["Type", getFileTypeLabel(selectedFile.type, selectedFile.extension)], ["Uploaded By", selectedFile.uploaded_by], ["Uploaded On", formatDate(selectedFile.created_time)]].map(([label, value]) => (
          <div key={label} style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '6px' }}>
            <span style={{ fontSize: '12px', color: '#64748b' }}>{label}</span>
            <span style={{ fontSize: '12px', fontWeight: 600, color: '#0f172a' }}>{value}</span>
          </div>
        ))}
      </div>

      {/* Share section (employee only) */}
      {userRole === "Employee" && (
        <div style={{ marginBottom: '16px' }}>
          {!showShareInDrawer ? (
            <button onClick={() => setShowShareInDrawer(true)} style={{ width: '100%', padding: '10px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, fontSize: '13px', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}>
              <Share2 size={15} /> Share with Employee
            </button>
          ) : (
            <div style={{ padding: '14px', backgroundColor: '#fafbff', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '10px' }}>
                <h4 style={{ fontSize: '13px', fontWeight: 700, color: '#334155', margin: 0, display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <Share2 size={14} color="#4f46e5" /> Share
                </h4>
                <button onClick={() => setShowShareInDrawer(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                  <X size={14} />
                </button>
              </div>
              <div style={{ fontSize: '11px', color: '#4338ca', backgroundColor: '#eef2ff', padding: '6px 10px', borderRadius: '6px', marginBottom: '10px', display: 'flex', alignItems: 'center', gap: '6px' }}>
                <Users size={12} /> Employee-only sharing
              </div>
              {employees.length > 0 ? (
                <div style={{ display: 'flex', gap: '8px', marginBottom: '10px' }}>
                  <select value={selectedEmployee} onChange={(e) => setSelectedEmployee(e.target.value)} style={{ flex: 1, padding: '8px', borderRadius: '6px', border: '1px solid #d1d5db', fontSize: '12px' }}>
                    {employees.map(emp => <option key={emp.id} value={emp.email}>{emp.email}</option>)}
                  </select>
                  <button onClick={handleShareDoc} disabled={sharing} style={{ padding: '8px 14px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '6px', cursor: 'pointer', fontWeight: 600, fontSize: '12px' }}>
                    {sharing ? "..." : "Share"}
                  </button>
                </div>
              ) : (
                <p style={{ fontSize: '12px', color: '#94a3b8', margin: '0 0 8px 0' }}>No other employees found.</p>
              )}
              {shares.length > 0 && (
                <div style={{ display: 'flex', flexDirection: 'column', gap: '4px' }}>
                  {shares.map(s => (
                    <div key={s.id} style={{ fontSize: '11px', color: '#334155', display: 'flex', justifyContent: 'space-between', alignItems: 'center', padding: '4px 8px', backgroundColor: '#f1f5f9', borderRadius: '4px' }}>
                      <span>{s.shared_with}</span>
                      <span style={{ color: '#94a3b8' }}>{formatShareDate(s.shared_at)}</span>
                    </div>
                  ))}
                </div>
              )}
            </div>
          )}
        </div>
      )}

      {/* Action Footer */}
      <div style={{ display: 'flex', gap: '8px', marginTop: 'auto', borderTop: '1px solid #f1f5f9', paddingTop: '14px', flexWrap: 'wrap' }}>
        <button onClick={() => handleDownload(selectedFile.path)} style={{ flex: 1, padding: '10px 14px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <Download size={15} /> Download
        </button>
        <button onClick={handleViewFullDetails} style={{ padding: '10px 14px', backgroundColor: '#f1f5f9', color: '#334155', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', alignItems: 'center', gap: '6px', fontSize: '12px' }}>
          <ExternalLink size={15} /> Details
        </button>
        {userRole === "Employee" && selectedFile.uploaded_by === userEmail && (
          <button onClick={() => { handleDelete(selectedFile.path); setSelectedFile(null); }} style={{ padding: '10px 14px', backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }} title="Delete">
            <Trash2 size={15} />
          </button>
        )}
      </div>
    </div>
  );
}

export default function Documents() {
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");
  const [showUploadModal, setShowUploadModal] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [aiStatus, setAiStatus] = useState("");
  const [aiSubtext, setAiSubtext] = useState("");
  const [selectedFile, setSelectedFile] = useState(null);
  const [currentPath, setCurrentPath] = useState("");
  const [uploadMode, setUploadMode] = useState('manual'); // Default to manual upload to let users upload directly into their opened folder!
  const [selectedFolder, setSelectedFolder] = useState('General/PDF_Documents');
  const [customFolder, setCustomFolder] = useState('General/PDF_Documents');
  
  const navigate = useNavigate();
  const location = useLocation();

  const userEmail = localStorage.getItem("userEmail") || "admin@test.com";
  const userRole = localStorage.getItem("userRole") || "Viewer";

  // Monitor router state to auto-trigger the upload modal when navigating from Sidebar
  useEffect(() => {
    if (location.state?.openUpload) {
      queueMicrotask(() => setShowUploadModal(true));
      window.history.replaceState({}, document.title);
    } else if (location.state?.openFile) {
      setSelectedFile(location.state.openFile);
      window.history.replaceState({}, document.title);
    } else if (location.state?.openFolder) {
      setCurrentPath(location.state.openFolder);
      window.history.replaceState({}, document.title);
    }
  }, [location.state]);

  const fetchFiles = useCallback(() => {
    queueMicrotask(() => setLoading(true));
    fetch(`http://127.0.0.1:5000/files?role=${userRole}&email=${encodeURIComponent(userEmail)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setFiles(data.files);
        } else {
          toast.error("Failed to load documents.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error connecting to server.");
      })
      .finally(() => {
        setLoading(false);
      });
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

  // Create Folder
  const handleCreateFolder = () => {
    const name = prompt("Enter folder name:");
    if (!name) return;
    const folderPath = currentPath ? `${currentPath}/${name}` : name;
    
    fetch("http://127.0.0.1:5000/create-folder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder_path: folderPath, user: userEmail })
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
  };

  // Rename File
  const handleRenameFile = (docId, currentName) => {
    const newName = prompt("Enter new filename:", currentName);
    if (!newName || newName === currentName) return;
    
    fetch("http://127.0.0.1:5000/rename-file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_id: docId, new_name: newName, user: userEmail })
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
      .catch(() => toast.error("Error renaming file."));
  };

  // Delete File
  const handleDeleteFile = (docId) => {
    if (!confirm("Are you sure you want to permanently delete this file?")) return;
    
    fetch(`http://127.0.0.1:5000/delete-file?document_id=${docId}&user=${encodeURIComponent(userEmail)}`, {
      method: "DELETE"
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
      .catch(() => toast.error("Error deleting file."));
  };

  // Move File
  const handleMoveFile = (docId, currentPath) => {
    const targetFolder = prompt("Enter target folder path (e.g. Identity/Mess_Cards or leave empty for root):");
    if (targetFolder === null) return;
    
    fetch("http://127.0.0.1:5000/move-file", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ document_id: docId, new_folder_path: targetFolder, user: userEmail })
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
      .catch(() => toast.error("Error moving file."));
  };

  // Rename Folder
  const handleRenameFolder = (oldPath) => {
    const folderName = oldPath.split('/').pop();
    const newName = prompt("Enter new folder name:", folderName);
    if (!newName || newName === folderName) return;
    
    const parent = oldPath.split('/').slice(0, -1).join('/');
    const newPath = parent ? `${parent}/${newName}` : newName;
    
    fetch("http://127.0.0.1:5000/rename-folder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ old_folder_path: oldPath, new_folder_path: newPath, user: userEmail })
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
      .catch(() => toast.error("Error renaming folder."));
  };

  // Delete Folder
  const handleDeleteFolder = (path) => {
    if (!confirm("Are you sure you want to delete this folder and all its contents?")) return;
    
    fetch(`http://127.0.0.1:5000/delete-folder?folder_path=${encodeURIComponent(path)}&user=${encodeURIComponent(userEmail)}`, {
      method: "DELETE"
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
      .catch(() => toast.error("Error deleting folder."));
  };

  // Move Folder
  const handleMoveFolder = (path) => {
    const newParent = prompt("Enter new parent folder path (e.g. Identity or leave empty for root):");
    if (newParent === null) return;
    
    fetch("http://127.0.0.1:5000/move-folder", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ folder_path: path, new_parent_path: newParent, user: userEmail })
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
      .catch(() => toast.error("Error moving folder."));
  };

  // Trigger backend semantic search when searchTerm changes
  useEffect(() => {
    if (!searchTerm.trim()) {
      fetchFiles();
      return;
    }
    
    const delayDebounceFn = setTimeout(() => {
      queueMicrotask(() => setLoading(true));
      fetch(`http://127.0.0.1:5000/search?q=${encodeURIComponent(searchTerm)}&role=${userRole}&email=${encodeURIComponent(userEmail)}`)
        .then((res) => res.json())
        .then((data) => {
          if (data.success) {
            setFiles(data.files);
          } else {
            setFiles([]);
          }
        })
        .catch((err) => {
          console.error(err);
          setFiles([]);
        })
        .finally(() => {
          setLoading(false);
        });
    }, 300); // 300ms debounce to prevent backend overloading

    return () => clearTimeout(delayDebounceFn);
  }, [searchTerm, userRole, userEmail, fetchFiles]);

  useEffect(() => {
    fetchFiles();
  }, [fetchFiles]);

  // Modal Dropzone Upload Handler
  const onDrop = useCallback(async (acceptedFiles) => {
    const file = acceptedFiles[0];
    if (!file) return;

    setUploading(true);

    try {
      if (uploadMode === 'ai') {
        setAiStatus("Scanning Document Structure...");
        setAiSubtext("Reading headers and character sequences...");
        await new Promise(r => setTimeout(r, 900));

        setAiStatus("Extracting Folder Tags...");
        setAiSubtext("Tokenizing keywords for dynamic folder naming...");
        await new Promise(r => setTimeout(r, 900));

        setAiStatus("Naming & Creating Folders...");
        setAiSubtext("Deploying directories and moving document...");
        await new Promise(r => setTimeout(r, 800));
      } else {
        setAiStatus("Uploading document...");
        setAiSubtext("Saving file to selected folder path...");
        await new Promise(r => setTimeout(r, 450));
      }

      const formData = new FormData();
      formData.append('file', file);
      formData.append('user', userEmail);
      if (uploadMode === 'manual') {
        formData.append('manual_folder', customFolder || 'General/PDF_Documents');
      }

      const response = await axios.post('http://127.0.0.1:5000/upload', formData, {
        headers: { 'Content-Type': 'multipart/form-data' },
      });

      if (response.data.is_renamed) {
        toast.success(
          <div style={{ padding: '2px' }}>
            <strong style={{ display: 'block', marginBottom: '4px' }}>AI OCR Classified & Renamed!</strong>
            <span style={{ fontSize: '12px', color: '#374151', display: 'block' }}>
              Renamed file: <code>{response.data.original_filename}</code> &rarr; <strong>{response.data.filename}</strong>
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
            <strong style={{ display: 'block', marginBottom: '4px' }}>Upload Complete!</strong>
            <span style={{ fontSize: '12px', color: '#374151', display: 'block' }}>
              Placed in: <code>/{response.data.classification}</code>
            </span>
          </div>,
          { autoClose: 6000 }
        );
      }

      // Close modal and refresh dynamic listing
      setShowUploadModal(false);
      fetchFiles();
    } catch (error) {
      console.error('Upload Error:', error);
      toast.error('Upload or classification failed. Check console.');
    } finally {
      setUploading(false);
      setAiStatus("");
      setAiSubtext("");
    }
  }, [userEmail, fetchFiles, uploadMode, customFolder]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ onDrop, disabled: uploading });

  // Render Restricted Warning if User is Admin
  if (userRole === "Admin") {
    return (
      <div style={{ display: 'flex', height: '100vh' }}>
        <Sidebar />
        <div className="restricted-container">
          <div className="restricted-card">
            <div className="restricted-icon-box" style={{ background: '#fee2e2', color: '#dc2626' }}>
              <AlertCircle size={36} />
            </div>
            <h2>Privilege Authorization Required</h2>
            <p>
              Your account <strong>({userEmail})</strong> is logged in with <strong>{userRole}</strong> privileges. 
              Administrators are restricted from accessing documents or uploading new files.
            </p>
            <button 
              className="btn-restricted-back"
              style={{ background: '#dc2626' }}
              onClick={() => navigate('/dashboard')}
            >
              Return to Dashboard
            </button>
          </div>
        </div>
      </div>
    );
  }

  const handleDownload = (filename) => {
    const link = document.createElement("a");
    link.href = `http://127.0.0.1:5000/download/${encodeURIComponent(filename)}?user=${encodeURIComponent(userEmail)}`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading file...");
  };

  const handleDelete = (filePath) => {
    const fileTarget = files.find(f => f.path === filePath);
    if (fileTarget && fileTarget.uploaded_by && fileTarget.uploaded_by !== userEmail && userRole === "Employee") {
      toast.error("You cannot delete this document as it was uploaded by another employee.", { autoClose: 4500 });
      return;
    }

    fetch(`http://127.0.0.1:5000/delete/${encodeURIComponent(filePath)}?user=${encodeURIComponent(userEmail)}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("File deleted successfully!");
          setFiles((prev) => prev.filter((f) => f.path !== filePath));
        } else {
          toast.error(data.error || "You cannot delete this document.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error deleting file.");
      });
  };

  const handleViewDetails = (file) => {
    setSelectedFile(file);
  };

  // Helper: Format Bytes to human readable size
  const formatBytes = (bytes) => {
    if (bytes === 0) return "0 Bytes";
    const k = 1024;
    const sizes = ["Bytes", "KB", "MB", "GB"];
    const i = Math.floor(Math.log(bytes) / Math.log(k));
    return parseFloat((bytes / Math.pow(k, i)).toFixed(2)) + " " + sizes[i];
  };

  // Helper: Format Timestamp to locale date-time string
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

  // Helper: Get specific style class for file types
  const getFileIconClass = (ext) => {
    const extension = ext ? ext.toLowerCase() : "";
    if (extension === ".pdf") return "pdf";
    if ([".doc", ".docx"].includes(extension)) return "word";
    if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(extension)) return "image";
    if ([".zip", ".tar", ".gz", ".rar", ".7z"].includes(extension)) return "archive";
    return "";
  };

  // Helper: Get label for mime type
  const getFileTypeLabel = (mimeType, ext) => {
    const extension = ext ? ext.toLowerCase() : "";
    if (extension === ".pdf") return "PDF Document";
    if ([".doc", ".docx"].includes(extension)) return "Word Document";
    if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(extension)) return "Image File";
    if ([".zip", ".tar", ".gz", ".rar", ".7z"].includes(extension)) return "Archive File";
    if ([".txt"].includes(extension)) return "Text Document";
    if ([".csv"].includes(extension)) return "CSV Sheet";
    if ([".xlsx", ".xls"].includes(extension)) return "Excel Spreadsheet";
    return mimeType || "Unknown File";
  };

  // Dynamic file system browser items logic
  const items = (() => {
    // If search term is active, show flat list of matched files (ignoring directory structure)
    if (searchTerm.trim()) {
      return files.filter(f => f.name !== ".keep").map(f => ({ ...f, type: "file" }));
    }

    const foldersMap = {};
    const filesList = [];
    
    files.forEach(file => {
      if (file.name === ".keep") {
        const parts = file.path.split('/');
        parts.pop(); // remove ".keep"
        const folderParent = parts.slice(0, -1).join('/');
        const folderName = parts[parts.length - 1];
        if (folderParent === currentPath && folderName) {
          foldersMap[folderName] = {
            name: folderName,
            type: "folder",
            path: parts.join('/')
          };
        }
        return;
      }
      
      const parts = file.path.split('/');
      const parentPath = parts.slice(0, -1).join('/');
      
      if (parentPath === currentPath) {
        filesList.push({
          ...file,
          type: "file"
        });
      } else if (parts.length > 1) {
        const currentPathParts = currentPath ? currentPath.split('/') : [];
        let matches = true;
        for (let i = 0; i < currentPathParts.length; i++) {
          if (parts[i] !== currentPathParts[i]) {
            matches = false;
            break;
          }
        }
        if (matches) {
          const nextSegment = parts[currentPathParts.length];
          if (nextSegment && nextSegment !== file.name) {
            foldersMap[nextSegment] = {
              name: nextSegment,
              type: "folder",
              path: currentPath ? `${currentPath}/${nextSegment}` : nextSegment
            };
          }
        }
      }
    });
    
    return [
      ...Object.values(foldersMap),
      ...filesList
    ];
  })();

  // Statistics
  const totalFilesCount = files.filter(f => f.name !== ".keep").length;
  const totalStorageBytes = files.filter(f => f.name !== ".keep").reduce((acc, curr) => acc + curr.size, 0);

  return (
    <div style={{ display: "flex", height: "100vh" }}>
      <Sidebar />
      <div 
        className="documents-container"
        style={{
          flex: 1,
          marginRight: selectedFile ? "450px" : "0px",
          transition: "margin-right 0.2s ease-in-out"
        }}
      >
        
        {/* Header */}
        <header className="documents-header" style={{ borderBottom: '1px solid #e2e8f0', paddingBottom: '16px', marginBottom: '20px' }}>
          <div className="documents-title-section">
            <h1 style={{ fontSize: '24px', fontWeight: '700', color: '#0f172a', margin: '0 0 4px 0' }}>File Manager</h1>
            <p style={{ fontSize: '13px', color: '#64748b', margin: 0 }}>Create nested folders, manage documents, and upload files directly.</p>
          </div>
          {["employee", "admin"].includes(userRole.toLowerCase()) && (
            <div style={{ display: 'flex', gap: '12px' }}>
              <button 
                className="btn-upload-shortcut"
                onClick={handleCreateFolder}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#f1f5f9', color: '#334155', border: '1px solid #cbd5e1', cursor: 'pointer', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}
              >
                <FolderPlus size={16} /> Create Folder
              </button>
              <button 
                className="btn-upload-shortcut"
                onClick={() => {
                  setUploadMode('manual');
                  setCustomFolder(currentPath || 'General/PDF_Documents');
                  setSelectedFolder('custom');
                  setShowUploadModal(true);
                }}
                style={{ display: 'flex', alignItems: 'center', gap: '8px', backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', cursor: 'pointer', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}
              >
                <Upload size={16} /> Upload Document
              </button>
            </div>
          )}
        </header>

        {/* Toolbar & Breadcrumbs */}
        <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', gap: '16px', marginBottom: '20px', flexWrap: 'wrap', fontFamily: 'Inter, sans-serif' }}>
          {/* Back Button */}
          {currentPath && (
            <button
              onClick={() => {
                const parts = currentPath.split('/');
                parts.pop();
                setCurrentPath(parts.join('/'));
              }}
              style={{ display: 'flex', alignItems: 'center', gap: '6px', border: '1px solid #e2e8f0', backgroundColor: '#ffffff', color: '#334155', padding: '6px 12px', borderRadius: '6px', cursor: 'pointer', fontSize: '13px', fontWeight: 600 }}
            >
              <ArrowLeft size={16} /> Back
            </button>
          )}

          {/* Breadcrumb Navigation */}
          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: '#64748b', flex: 1, minWidth: '200px' }}>
            <span 
              style={{ cursor: 'pointer', color: '#4f46e5', fontWeight: 600 }}
              onClick={() => setCurrentPath("")}
            >
              Home
            </span>
            {currentPath && currentPath.split('/').map((part, index, arr) => {
              const partPath = arr.slice(0, index + 1).join('/');
              return (
                <span key={index} style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                  <span style={{ color: '#cbd5e1' }}>/</span>
                  <span 
                    style={{ cursor: 'pointer', color: index === arr.length - 1 ? '#0f172a' : '#4f46e5', fontWeight: index === arr.length - 1 ? 600 : 500 }}
                    onClick={() => setCurrentPath(partPath)}
                  >
                    {part}
                  </span>
                </span>
              );
            })}
          </div>

          {/* Search Input */}
          <div className="search-input-wrapper" style={{ margin: 0, minWidth: '260px' }}>
            <Search className="search-icon" size={18} />
            <input
              type="text"
              placeholder="Search documents by content or name..."
              className="search-input"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              style={{ width: '100%' }}
            />
          </div>
        </div>

        {/* Explorer Table */}
        <div className="table-container" style={{ backgroundColor: '#ffffff', borderRadius: '12px', border: '1px solid #e2e8f0', padding: '8px', overflow: 'hidden' }}>
          {loading ? (
            <div style={{ padding: "60px", textAlign: "center", color: "#64748b", fontFamily: 'Inter, sans-serif' }}>
              <Loader2 size={32} className="animate-spin" style={{ margin: '0 auto 12px auto', color: '#4f46e5' }} />
              <span>Loading folder contents...</span>
            </div>
          ) : items.length > 0 ? (
            <table className="documents-table" style={{ width: '100%', borderCollapse: 'collapse' }}>
              <thead>
                <tr style={{ borderBottom: '1px solid #f1f5f9', textAlign: 'left' }}>
                  <th style={{ padding: '12px 16px', color: '#475569', fontSize: '13px', fontWeight: 600 }}>Name</th>
                  <th style={{ padding: '12px 16px', color: '#475569', fontSize: '13px', fontWeight: 600 }}>Size</th>
                  <th style={{ padding: '12px 16px', color: '#475569', fontSize: '13px', fontWeight: 600 }}>Type</th>
                  <th style={{ padding: '12px 16px', color: '#475569', fontSize: '13px', fontWeight: 600 }}>Uploaded On</th>
                  <th style={{ padding: '12px 16px', color: '#475569', fontSize: '13px', fontWeight: 600, width: '150px' }}>Actions</th>
                </tr>
              </thead>
              <tbody>
                {items.map((item, idx) => {
                  const isFolder = item.type === "folder";
                  const isSelected = !isFolder && selectedFile?.path === item.path;
                  
                  return (
                    <tr 
                      key={idx} 
                      style={{ 
                        borderBottom: '1px solid #f8fafc', 
                        backgroundColor: isSelected ? "#f1f5f9" : "transparent",
                        cursor: isFolder ? 'pointer' : 'default',
                        transition: 'background-color 0.15s ease'
                      }}
                      onClick={() => {
                        if (isFolder) {
                          setCurrentPath(item.path);
                        }
                      }}
                      onMouseEnter={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = '#f8fafc'; }}
                      onMouseLeave={(e) => { if (!isSelected) e.currentTarget.style.backgroundColor = 'transparent'; }}
                    >
                      <td style={{ padding: '12px 16px' }}>
                        <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
                          {isFolder ? (
                            <Folder size={18} color="#f59e0b" fill="#fef3c7" style={{ flexShrink: 0 }} />
                          ) : (
                            <FileText size={18} color="#4f46e5" style={{ flexShrink: 0 }} />
                          )}
                          <span style={{ fontSize: '14px', color: '#0f172a', fontWeight: isFolder ? 600 : 400, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap' }} title={item.name}>
                            {item.name}
                          </span>
                        </div>
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>
                        {isFolder ? "--" : formatBytes(item.size)}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>
                        {isFolder ? (
                          <span style={{ fontSize: '11px', color: '#d97706', backgroundColor: '#fef3c7', padding: '2px 8px', borderRadius: '4px', fontWeight: 600 }}>Folder</span>
                        ) : (
                          <span className="type-badge" title={item.type}>
                            {getFileTypeLabel(item.type, item.extension)}
                          </span>
                        )}
                      </td>
                      <td style={{ padding: '12px 16px', fontSize: '13px', color: '#64748b' }}>
                        {isFolder ? "--" : formatDate(item.created_time)}
                      </td>
                      <td style={{ padding: '12px 16px' }} onClick={(e) => e.stopPropagation()}>
                        <div style={{ display: 'flex', gap: '8px', alignItems: 'center' }}>
                          {isFolder ? (
                            <>
                              {["employee", "admin"].includes(userRole.toLowerCase()) && (
                                <>
                                  <button
                                    onClick={() => handleRenameFolder(item.path)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
                                    title="Rename Folder"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleMoveFolder(item.path)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
                                    title="Move Folder"
                                  >
                                    <ExternalLink size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteFolder(item.path)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', padding: '4px' }}
                                    title="Delete Folder"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                            </>
                          ) : (
                            <>
                              {item.permission_status === "APPROVED" ? (
                                <>
                                  <button
                                    className="btn-action"
                                    title="View Details"
                                    onClick={() => handleViewDetails(item)}
                                  >
                                    <Eye size={15} />
                                  </button>
                                  <button
                                    className="btn-action"
                                    title="Download"
                                    onClick={() => handleDownload(item.path)}
                                  >
                                    <Download size={15} />
                                  </button>
                                </>
                              ) : item.permission_status === "PENDING" ? (
                                <span style={{ fontSize: '11px', color: '#b45309', fontWeight: 600, backgroundColor: '#fffbeb', border: '1px solid #fef3c7', padding: '2px 8px', borderRadius: '4px' }}>
                                  Pending
                                </span>
                              ) : (
                                <button
                                  className="btn-action-request"
                                  onClick={() => handleRequestAccess(item.id)}
                                  style={{ fontSize: '11px', color: '#4f46e5', fontWeight: 600, backgroundColor: '#eef2ff', border: '1px solid #c7d2fe', padding: '2px 8px', borderRadius: '4px', cursor: 'pointer' }}
                                >
                                  Request Access
                                </button>
                              )}
                              
                              {["employee", "admin"].includes(userRole.toLowerCase()) && (
                                <>
                                  <button
                                    onClick={() => handleRenameFile(item.id, item.name)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
                                    title="Rename File"
                                  >
                                    <Edit2 size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleMoveFile(item.id, item.path)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#64748b', display: 'flex', padding: '4px' }}
                                    title="Move File"
                                  >
                                    <ExternalLink size={14} />
                                  </button>
                                  <button
                                    onClick={() => handleDeleteFile(item.id)}
                                    style={{ border: 'none', background: 'none', cursor: 'pointer', color: '#ef4444', display: 'flex', padding: '4px' }}
                                    title="Delete File"
                                  >
                                    <Trash2 size={14} />
                                  </button>
                                </>
                              )}
                            </>
                          )}
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          ) : (
            <div className="empty-state" style={{ padding: '60px 20px', textAlign: 'center', fontFamily: 'Inter, sans-serif' }}>
              <FolderOpen className="empty-state-icon" size={48} style={{ color: '#cbd5e1', marginBottom: '16px' }} />
              <h3 style={{ fontSize: '16px', fontWeight: 600, color: '#1e293b', margin: '0 0 8px 0' }}>This folder is empty</h3>
              <p style={{ fontSize: '13px', color: '#64748b', margin: '0 0 16px 0' }}>There are no files or subfolders here.</p>
              {["employee", "admin"].includes(userRole.toLowerCase()) && (
                <button 
                  className="btn-upload-shortcut"
                  onClick={() => {
                    setUploadMode('manual');
                    setCustomFolder(currentPath || 'General/PDF_Documents');
                    setSelectedFolder('custom');
                    setShowUploadModal(true);
                  }}
                  style={{ display: 'inline-flex', alignItems: 'center', gap: '8px', backgroundColor: '#4f46e5', color: '#ffffff', border: 'none', cursor: 'pointer', padding: '8px 16px', borderRadius: '6px', fontSize: '13px', fontWeight: 600 }}
                >
                  <Upload size={16} /> Upload Document
                </button>
              )}
            </div>
          )}
        </div>

      </div>

      {/* Pop-out Upload Modal */}
      {showUploadModal && (
        <div className="modal-backdrop">
          <div className="upload-modal-card">
            <div className="modal-header">
              <div>
                <h2>AI Upload & Classifier</h2>
                <p>
                  Upload a document to let AI automatically generate dynamic folder names and classify it.
                </p>
              </div>
              <button 
                className="btn-close-modal"
                onClick={() => setShowUploadModal(false)}
              >
                <X size={18} />
              </button>
            </div>
            <div className="modal-body">
              {/* Upload Mode Selector */}
              <div style={{ marginBottom: '18px', display: 'flex', flexDirection: 'column', gap: '8px', fontFamily: 'Inter, sans-serif' }}>
                <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Upload Type</label>
                <div style={{ display: 'flex', gap: '20px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569', cursor: 'pointer', fontWeight: uploadMode === 'ai' ? 600 : 400 }}>
                    <input 
                      type="radio" 
                      name="uploadMode" 
                      checked={uploadMode === 'ai'} 
                      onChange={() => setUploadMode('ai')} 
                      style={{ accentColor: '#4f46e5' }}
                    />
                    AI Classifier (Auto)
                  </label>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px', fontSize: '13px', color: '#475569', cursor: 'pointer', fontWeight: uploadMode === 'manual' ? 600 : 400 }}>
                    <input 
                      type="radio" 
                      name="uploadMode" 
                      checked={uploadMode === 'manual'} 
                      onChange={() => setUploadMode('manual')} 
                      style={{ accentColor: '#4f46e5' }}
                    />
                    Manual Folder Path
                  </label>
                </div>
              </div>

              {uploadMode === 'manual' && (
                <div style={{ marginBottom: '18px', display: 'flex', flexDirection: 'column', gap: '6px', fontFamily: 'Inter, sans-serif' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#334155' }}>Destination Folder Path</label>
                  <select 
                    value={selectedFolder} 
                    onChange={(e) => {
                      setSelectedFolder(e.target.value);
                      if (e.target.value !== 'custom') setCustomFolder(e.target.value);
                    }}
                    style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', color: '#0f172a', outline: 'none', backgroundColor: '#f8fafc', cursor: 'pointer' }}
                  >
                    <option value="General/PDF_Documents">General / PDF Documents</option>
                    <option value="General/Word_Documents">General / Word Documents</option>
                    <option value="General/Image_Files">General / Image Files</option>
                    <option value="General/Spreadsheets">General / Spreadsheets</option>
                    <option value="General/Text_Files">General / Text Files</option>
                    <option value="HR/Oracle_Resumes">HR / Oracle Resumes</option>
                    <option value="Identity/Aadhaar_ID_Cards">Identity / Aadhaar ID Cards</option>
                    <option value="Identity/PAN_ID_Cards">Identity / PAN ID Cards</option>
                    <option value="Identity/College_IDs">Identity / College IDs</option>
                    <option value="Identity/Mess_Cards">Identity / Mess Cards</option>
                    <option value="Education/Doc-man_Assignments">Education / Doc-Man Assignments</option>
                    <option value="custom">-- Type Custom Path --</option>
                  </select>
                  
                  {(selectedFolder === 'custom' || !["General/PDF_Documents", "General/Word_Documents", "General/Image_Files", "General/Spreadsheets", "General/Text_Files", "HR/Oracle_Resumes", "Identity/Aadhaar_ID_Cards", "Identity/PAN_ID_Cards", "Identity/College_IDs", "Identity/Mess_Cards", "Education/Doc-man_Assignments"].includes(selectedFolder)) && (
                    <input 
                      type="text" 
                      placeholder="e.g. Finance/Invoices_2026"
                      value={customFolder}
                      onChange={(e) => setCustomFolder(e.target.value)}
                      style={{ padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', color: '#0f172a', outline: 'none', marginTop: '6px' }}
                    />
                  )}
                </div>
              )}

              <div 
                {...getRootProps()} 
                className={`modal-dropzone ${isDragActive ? 'active' : ''}`}
              >
                <input {...getInputProps()} />
                
                {uploading ? (
                  <div className="modal-ai-overlay">
                    <div className="modal-ai-pulse">
                      <Brain size={28} />
                    </div>
                    <div className="modal-ai-status">{aiStatus}</div>
                    <div className="modal-ai-subtext">{aiSubtext}</div>
                  </div>
                ) : (
                  <>
                    <UploadCloud size={48} color={isDragActive ? '#2563eb' : '#94a3b8'} style={{ marginBottom: '12px' }} />
                    <p style={{ fontSize: '14px', color: '#475569' }}>
                      <span style={{ color: '#2563eb', fontWeight: 600 }}>Click to upload</span> or drag and drop
                    </p>
                    <p className="hint" style={{ fontSize: '12px', color: '#94a3b8', marginTop: '4px' }}>
                      PDF, PNG, JPG, DOCX, ZIP (MAX. 10MB)
                    </p>
                  </>
                )}
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Side Preview Drawer Panel */}
      {selectedFile && (
        <DrawerPanel 
          selectedFile={selectedFile} 
          setSelectedFile={setSelectedFile} 
          userEmail={userEmail} 
          userRole={userRole}
          formatBytes={formatBytes}
          formatDate={formatDate}
          getFileTypeLabel={getFileTypeLabel}
          handleDownload={handleDownload}
          handleDelete={handleDelete}
          navigate={navigate}
        />
      )}
    </div>
  );
}
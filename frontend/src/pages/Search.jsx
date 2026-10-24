import { useState, useEffect, useCallback } from 'react';
import { useNavigate } from 'react-router-dom';
import { 
  Search as SearchIcon, 
  FileText, 
  Download, 
  Trash2, 
  Eye, 
  Brain, 
  AlertCircle,
  HelpCircle,
  X
} from 'lucide-react';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';
import '../styles/search.css';

const Search = () => {
  const [query, setQuery] = useState("");
  const [results, setResults] = useState([]);
  const [loading, setLoading] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const navigate = useNavigate();
  const userRole = localStorage.getItem("userRole") || "Viewer";
  const userEmail = localStorage.getItem("userEmail") || "employee@test.com";

  const handleSearch = useCallback((searchQuery) => {
    const q = searchQuery.trim();
    if (!q) {
      setResults([]);
      return;
    }
    setLoading(true);
    fetch(`http://127.0.0.1:5000/search?q=${encodeURIComponent(q)}&role=${userRole}&email=${encodeURIComponent(userEmail)}`)
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          setResults(data.files);
        } else {
          toast.error("Failed to perform AI search.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error communicating with search engine.");
      })
      .finally(() => {
        setLoading(false);
      });
  }, [userRole, userEmail]);

  // Run search when typing query (debounced/on submit or just simple effect)
  useEffect(() => {
    const timer = setTimeout(() => {
      if (query.trim()) {
        handleSearch(query);
      } else {
        setResults([]);
      }
    }, 400);

    return () => clearTimeout(timer);
  }, [query, handleSearch]);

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
              Administrators are restricted from searching or accessing documents.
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

  const handleSuggestionClick = (suggestionText) => {
    setQuery(suggestionText);
  };

  const handleDownload = (filename) => {
    const link = document.createElement("a");
    link.href = `http://127.0.0.1:5000/download/${encodeURIComponent(filename)}?user=${encodeURIComponent(userEmail)}`;
    link.setAttribute("download", filename);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading document...");
  };

  const handleDelete = (filePath) => {
    const fileTarget = results.find(f => f.path === filePath);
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
          setResults((prev) => prev.filter((f) => f.path !== filePath));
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

  // Helper formatting functions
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

  const getFileIconClass = (ext) => {
    const extension = ext ? ext.toLowerCase() : "";
    if (extension === ".pdf") return "pdf";
    if ([".doc", ".docx"].includes(extension)) return "word";
    if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(extension)) return "image";
    if ([".zip", ".tar", ".gz", ".rar", ".7z"].includes(extension)) return "archive";
    return "";
  };

  const getFileTypeLabel = (mimeType, ext) => {
    const extension = ext ? ext.toLowerCase() : "";
    if (extension === ".pdf") return "PDF Document";
    if ([".doc", ".docx"].includes(extension)) return "Word Document";
    if ([".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(extension)) return "Image File";
    if ([".zip", ".tar", ".gz", ".rar", ".7z"].includes(extension)) return "Archive File";
    return mimeType || "Unknown File";
  };

  const getRelevanceClass = (score) => {
    if (score >= 80) return "high";
    if (score >= 40) return "medium";
    return "low";
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div 
        className="search-container"
        style={{
          flex: 1,
          marginRight: selectedFile ? "450px" : "0px",
          transition: "margin-right 0.2s ease-in-out"
        }}
      >
        
        {/* Header */}
        <header className="search-header">
          <h1>
            <Brain size={28} color="#4f46e5" /> AI Search Console
          </h1>
          <p>Retrieve documents semantically using natural language queries and category synonym mapping.</p>
        </header>

        {/* Search Console Input Panel */}
        <div className="search-console-card">
          <div className="search-bar-wrapper">
            <SearchIcon className="search-bar-icon" size={22} />
            <input
              type="text"
              className="search-bar-input"
              placeholder="Ask AI to find files (e.g. 'aadhaar card', 'fusion consultancy CVs', 'edp project report')..."
              value={query}
              onChange={(e) => setQuery(e.target.value)}
            />
          </div>

          <div className="suggestion-section">
            <span>Try asking:</span>
            <button 
              className="suggestion-chip"
              onClick={() => handleSuggestionClick("identity card")}
            >
              "identity card"
            </button>
            <button 
              className="suggestion-chip"
              onClick={() => handleSuggestionClick("candidate resume")}
            >
              "candidate resume"
            </button>
            <button 
              className="suggestion-chip"
              onClick={() => handleSuggestionClick("invoice 2026")}
            >
              "invoice 2026"
            </button>
            <button 
              className="suggestion-chip"
              onClick={() => handleSuggestionClick("assignment")}
            >
              "assignments"
            </button>
          </div>
        </div>

        {/* Results Heading */}
        {query.trim() && (
          <h2 className="results-heading">
            {loading ? "Searching..." : `Search Results (${results.length} matched files)`}
          </h2>
        )}

        {/* Search Results List */}
        <div className="results-list">
          {loading ? (
            <div style={{ padding: '40px', textAlign: 'center', color: '#64748b' }}>
              Querying AI index database...
            </div>
          ) : results.length > 0 ? (
            results.map((file, idx) => (
              <div 
                className="result-card" 
                key={idx}
                style={{
                  border: selectedFile?.path === file.path ? '1px solid #c7d2fe' : '1px solid #e2e8f0',
                  backgroundColor: selectedFile?.path === file.path ? '#f8fafc' : '#ffffff'
                }}
              >
                
                <div className="result-main">
                  
                  {/* File icon and text */}
                  <div className="result-doc-info">
                    <div className={`result-doc-icon ${getFileIconClass(file.extension)}`}>
                      <FileText size={22} />
                    </div>
                    <div className="result-doc-text">
                      <h3 title={file.name}>{file.name}</h3>
                      <p>
                        {getFileTypeLabel(file.type, file.extension)} &bull; {formatBytes(file.size)} &bull; Modified: {formatDate(file.modified_time)}
                      </p>
                    </div>
                  </div>

                  {/* Relevance and Actions */}
                  <div className="result-meta-actions">
                    <div className={`relevance-badge ${getRelevanceClass(file.relevance_score)}`}>
                      <Brain size={14} /> {file.relevance_score}% Match
                    </div>
                    
                    <button
                      className="btn-action"
                      onClick={() => handleViewDetails(file)}
                      title="View Details"
                    >
                      <Eye size={15} />
                    </button>
                    <button
                      className="btn-action"
                      onClick={() => handleDownload(file.path)}
                      title="Download"
                    >
                      <Download size={15} />
                    </button>
                    {userRole === "Employee" && (
                      <button
                        className="btn-action delete"
                        onClick={() => handleDelete(file.path)}
                        title="Delete"
                      >
                        <Trash2 size={15} />
                      </button>
                    )}
                  </div>

                </div>

                {/* AI Summary Panel */}
                {file.ai_summary && (
                  <div style={{ marginTop: '10px', fontSize: '13px', color: '#1e293b', backgroundColor: '#f8fafc', padding: '10px 14px', borderRadius: '8px', borderLeft: '3px solid #4f46e5', lineHeight: '1.5' }}>
                    <strong style={{ color: '#4f46e5' }}>AI Summary:</strong> {file.ai_summary}
                  </div>
                )}

                {/* AI Reasoning Panel */}
                {file.ai_reasoning && (
                  <div className="ai-reasoning-box">
                    <div style={{ flexShrink: 0, marginTop: '2px' }}>
                      <HelpCircle size={14} color="#7e22ce" />
                    </div>
                    <div>
                      <div className="ai-reasoning-title">
                        AI Reasoning explanation
                      </div>
                      <p className="ai-reasoning-text">
                        {file.ai_reasoning}
                      </p>
                    </div>
                  </div>
                )}

              </div>
            ))
          ) : (
            query.trim() && (
              <div className="search-empty">
                <AlertCircle className="search-empty-icon" size={48} />
                <h3>No search matches</h3>
                <p>AI was unable to resolve files matching '{query}'. Try different terms.</p>
              </div>
            )
          )}
        </div>

      </div>

      {/* Side Preview Drawer Panel */}
      {selectedFile && (
        <div style={{
          width: '450px',
          backgroundColor: '#ffffff',
          borderLeft: '1px solid #e2e8f0',
          position: 'fixed',
          right: 0,
          top: 0,
          bottom: 0,
          display: 'flex',
          flexDirection: 'column',
          overflowY: 'auto',
          padding: '24px',
          boxShadow: '-4px 0 15px -3px rgba(0, 0, 0, 0.05)',
          zIndex: 100,
          fontFamily: 'Inter, sans-serif'
        }}>
          {/* Header */}
          <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '20px', borderBottom: '1px solid #f1f5f9', paddingBottom: '12px' }}>
            <h3 style={{ fontSize: '16px', fontWeight: 700, color: '#0f172a', margin: 0, overflow: 'hidden', textOverflow: 'ellipsis', whiteSpace: 'nowrap', maxWidth: '350px', display: 'flex', alignItems: 'center', gap: '8px' }}>
              <FileText size={18} color="#4f46e5" /> {selectedFile.name}
            </h3>
            <button 
              onClick={() => setSelectedFile(null)}
              style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8', display: 'flex', alignItems: 'center' }}
            >
              <X size={20} />
            </button>
          </div>

          {/* Preview Box */}
          <div style={{ height: '320px', backgroundColor: '#f8fafc', borderRadius: '12px', border: '1px solid #e2e8f0', display: 'flex', justifyContent: 'center', alignItems: 'center', overflow: 'hidden', marginBottom: '20px', position: 'relative' }}>
            {selectedFile.extension && [".png", ".jpg", ".jpeg", ".webp"].includes(selectedFile.extension.toLowerCase()) ? (
              <img 
                src={`http://127.0.0.1:5000/view/${selectedFile.path}?user=${encodeURIComponent(userEmail)}`} 
                alt={selectedFile.name} 
                style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain' }}
              />
            ) : selectedFile.extension && selectedFile.extension.toLowerCase() === ".pdf" ? (
              <iframe 
                src={`http://127.0.0.1:5000/view/${selectedFile.path}?user=${encodeURIComponent(userEmail)}`} 
                title={selectedFile.name} 
                style={{ width: '100%', height: '100%', border: 'none' }}
              />
            ) : (
              <div style={{ textAlign: 'center' }}>
                <FileText size={48} color="#cbd5e1" style={{ marginBottom: '10px' }} />
                <p style={{ color: '#94a3b8', fontSize: '13px', margin: 0 }}>Preview not available for this file type</p>
              </div>
            )}
          </div>

          {/* File Details */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '12px', marginBottom: '24px' }}>
            <h4 style={{ fontSize: '14px', fontWeight: 700, color: '#334155', margin: '0 0 4px 0' }}>File Information</h4>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Size</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{formatBytes(selectedFile.size)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Type</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{getFileTypeLabel(selectedFile.type, selectedFile.extension)}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Uploaded By</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{selectedFile.uploaded_by || "Unknown"}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', borderBottom: '1px solid #f1f5f9', paddingBottom: '8px' }}>
              <span style={{ fontSize: '13px', color: '#64748b' }}>Uploaded On</span>
              <span style={{ fontSize: '13px', fontWeight: 600, color: '#0f172a' }}>{formatDate(selectedFile.created_time)}</span>
            </div>
          </div>

          {/* Action Footer */}
          <div style={{ display: 'flex', gap: '10px', marginTop: 'auto', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
            <button 
              onClick={() => handleDownload(selectedFile.path)}
              style={{ flex: 1, padding: '10px 16px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: 600, display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', fontSize: '13px' }}
            >
              <Download size={16} /> Download
            </button>
            {userRole === "Employee" && (
              <button 
                onClick={() => { handleDelete(selectedFile.path); setSelectedFile(null); }}
                style={{ padding: '10px 16px', backgroundColor: '#fee2e2', color: '#ef4444', border: 'none', borderRadius: '8px', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
                title="Delete Document"
              >
                <Trash2 size={16} />
              </button>
            )}
          </div>
        </div>
      )}
    </div>
  );
};

export default Search;
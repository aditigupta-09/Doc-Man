import { useState, useEffect, useCallback } from 'react';
import { FileText, Download, Trash2, Share2, Clock, Tag, Info, CheckCircle, ArrowLeft, Edit2, Check, X, Users, Loader2, HardDrive, FolderOpen } from 'lucide-react';
import { useNavigate, useLocation } from 'react-router-dom';
import { toast } from 'react-toastify';
import Sidebar from '../components/Sidebar';

const DocumentDetails = () => {
  const navigate = useNavigate();
  const location = useLocation();

  const mockDoc = {
    name: "Invoice_2026.pdf",
    size: "1.2 MB",
    uploadDate: "Today, 10:30 AM",
    category: "Finance",
    status: "AI Processed",
    keywords: ["Invoice", "Finance", "Q3", "Billing", "Software"]
  };

  const loggedInEmail = localStorage.getItem("userEmail") || "admin@test.com";
  const userRole = localStorage.getItem("userRole") || "Viewer";

  const [documentInfo, setDocumentInfo] = useState(location.state?.document || mockDoc);
  const doc = documentInfo;

  const [isEditing, setIsEditing] = useState(false);
  const [newName, setNewName] = useState(doc.name);
  const [renaming, setRenaming] = useState(false);

  // AI Summary state
  const [summary, setSummary] = useState("");
  const [summaryLoading, setSummaryLoading] = useState(true);

  // Preview text state
  const [previewText, setPreviewText] = useState("");
  const [previewTextLoading, setPreviewTextLoading] = useState(false);

  // Share modal state
  const [showShareModal, setShowShareModal] = useState(false);
  const [employees, setEmployees] = useState([]);
  const [selectedEmployee, setSelectedEmployee] = useState("");
  const [shares, setShares] = useState([]);
  const [sharesLoading, setSharesLoading] = useState(false);
  const [sharing, setSharing] = useState(false);

  // Annotations state
  const [annotations, setAnnotations] = useState([]);
  const [loadingAnnotations, setLoadingAnnotations] = useState(false);
  const [newAnnotationText, setNewAnnotationText] = useState("");
  const [newAnnotationType, setNewAnnotationType] = useState("Comment");
  const [addingAnnotation, setAddingAnnotation] = useState(false);

  const fetchAnnotations = useCallback(() => {
    if (!doc.path) return;
    queueMicrotask(() => setLoadingAnnotations(true));
    fetch(`http://127.0.0.1:5000/annotations/${encodeURIComponent(doc.path)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          setAnnotations(data.annotations);
        }
      })
      .catch(() => console.error("Error loading annotations"))
      .finally(() => setLoadingAnnotations(false));
  }, [doc.path]);

  const handleAddAnnotation = (e) => {
    e.preventDefault();
    if (!newAnnotationText.trim()) return;
    setAddingAnnotation(true);
    fetch("http://127.0.0.1:5000/annotations", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        filepath: doc.path,
        author: loggedInEmail,
        text: newAnnotationText,
        annotation_type: newAnnotationType
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success(data.message);
          setNewAnnotationText("");
          fetchAnnotations();
        } else {
          toast.error(data.error || "Failed to create annotation.");
        }
      })
      .catch(() => toast.error("Error creating annotation."))
      .finally(() => setAddingAnnotation(false));
  };

  const handleDeleteAnnotation = (annId) => {
    fetch(`http://127.0.0.1:5000/annotations/${annId}?user=${encodeURIComponent(loggedInEmail)}`, {
      method: "DELETE"
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success(data.message);
          fetchAnnotations();
        } else {
          toast.error(data.error || "Failed to delete annotation.");
        }
      })
      .catch(() => toast.error("Error deleting annotation."));
  };

  // Fetch existing shares
  const fetchShares = useCallback(() => {
    if (!doc.path) return;
    queueMicrotask(() => setSharesLoading(true));
    fetch(`http://127.0.0.1:5000/shares/${encodeURIComponent(doc.path)}`)
      .then(res => res.json())
      .then(data => {
        if (data.success) setShares(data.shares);
      })
      .catch(() => {})
      .finally(() => setSharesLoading(false));
  }, [doc.path]);

  // Fetch real AI summary from backend
  useEffect(() => {
    if (doc.path) {
      fetch(`http://127.0.0.1:5000/summary/${encodeURIComponent(doc.path)}`)
        .then(res => res.json())
        .then(data => {
          setSummary(data.summary || "Summary not available.");
        })
        .catch(() => {
          setSummary("Failed to load document summary.");
        })
        .finally(() => setSummaryLoading(false));
      fetchAnnotations();
    } else {
      queueMicrotask(() => {
        setSummary("No document path available for summary generation.");
        setSummaryLoading(false);
      });
    }
  }, [doc.path, fetchAnnotations]);

  // Fetch document preview content (text/zip/docx/etc.)
  useEffect(() => {
    if (doc.path && doc.extension) {
      const ext = doc.extension.toLowerCase();
      const isImg = [".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(ext);
      const isPdf = ext === ".pdf";
      
      if (!isImg && !isPdf) {
        setPreviewTextLoading(true);
        fetch(`http://127.0.0.1:5000/preview/${encodeURIComponent(doc.path)}?user=${encodeURIComponent(loggedInEmail)}`)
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
  }, [doc.path, doc.extension, loggedInEmail]);

  // Fetch employees and shares when share modal opens
  useEffect(() => {
    if (showShareModal) {
      // Fetch employees
      fetch("http://127.0.0.1:5000/employees")
        .then(res => res.json())
        .then(data => {
          if (data.success) {
            // Filter out the current user
            const others = data.employees.filter(e => e.email !== loggedInEmail);
            setEmployees(others);
            if (others.length > 0) setSelectedEmployee(others[0].email);
          }
        })
        .catch(() => toast.error("Failed to load employees."));

      // Fetch existing shares
      fetchShares();
    }
  }, [showShareModal, fetchShares, loggedInEmail]);

  const handleShare = () => {
    if (!selectedEmployee) {
      toast.warning("Please select an employee to share with.");
      return;
    }
    setSharing(true);
    fetch("http://127.0.0.1:5000/share", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        document_path: doc.path,
        shared_by: loggedInEmail,
        shared_with: selectedEmployee
      })
    })
      .then(res => res.json())
      .then(data => {
        if (data.success) {
          toast.success(data.message);
          fetchShares();
        } else {
          toast.error(data.error || "Failed to share document.");
        }
      })
      .catch(() => toast.error("Error sharing document."))
      .finally(() => setSharing(false));
  };

  const handleRename = (e) => {
    e.preventDefault();
    if (!newName.trim()) return;
    setRenaming(true);
    fetch("http://127.0.0.1:5000/rename", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({
        path: doc.path,
        new_name: newName,
        user: loggedInEmail
      }),
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("Document renamed successfully!");
          setDocumentInfo(prev => ({
            ...prev,
            name: data.new_name,
            path: data.new_path
          }));
          setIsEditing(false);
        } else {
          toast.error(data.error || "Failed to rename document.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error renaming document.");
      })
      .finally(() => setRenaming(false));
  };

  const handleDownload = () => {
    const link = document.createElement("a");
    link.href = `http://127.0.0.1:5000/download/${encodeURIComponent(doc.name)}?user=${encodeURIComponent(loggedInEmail)}`;
    link.setAttribute("download", doc.name);
    document.body.appendChild(link);
    link.click();
    document.body.removeChild(link);
    toast.success("Downloading file...");
  };

  const handleDelete = () => {
    if (doc.uploaded_by && doc.uploaded_by !== loggedInEmail && userRole === "Employee") {
      toast.error("You cannot delete this document as it was uploaded by another employee.", { autoClose: 4500 });
      return;
    }

    fetch(`http://127.0.0.1:5000/delete/${encodeURIComponent(doc.path || doc.name)}?user=${encodeURIComponent(loggedInEmail)}`, {
      method: "DELETE",
    })
      .then((res) => res.json())
      .then((data) => {
        if (data.success) {
          toast.success("File deleted successfully!");
          navigate('/documents');
        } else {
          toast.error(data.error || "You cannot delete this document.");
        }
      })
      .catch((err) => {
        console.error(err);
        toast.error("Error deleting file.");
      });
  };

  const formatShareDate = (timestamp) => {
    if (!timestamp) return "N/A";
    const date = new Date(timestamp * 1000);
    return date.toLocaleString("en-US", {
      month: "short", day: "numeric", year: "numeric",
      hour: "2-digit", minute: "2-digit"
    });
  };

  return (
    <div style={{ display: 'flex', height: '100vh' }}>
      <Sidebar />
      <div style={{ flex: 1, marginLeft: '260px', padding: '30px', overflowY: 'auto', fontFamily: 'Inter, sans-serif' }}>
      
        {/* Header with Back Button */}
        <div style={{ display: 'flex', alignItems: 'center', gap: '15px', marginBottom: '30px' }}>
          <button 
            onClick={() => navigate('/documents')}
            style={{ padding: '10px', background: '#f3f4f6', border: 'none', borderRadius: '50%', cursor: 'pointer', display: 'flex', alignItems: 'center', justifyContent: 'center' }}
          >
            <ArrowLeft size={20} color="#374151" />
          </button>
          
          {isEditing ? (
            <form onSubmit={handleRename} style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
              <input
                type="text"
                value={newName}
                onChange={(e) => setNewName(e.target.value)}
                style={{ fontSize: '20px', fontWeight: 'bold', padding: '6px 12px', borderRadius: '6px', border: '2px solid #4F46E5', outline: 'none' }}
                disabled={renaming}
                autoFocus
              />
              <button 
                type="submit" 
                style={{ padding: '8px', background: '#10b981', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                disabled={renaming}
              >
                <Check size={18} />
              </button>
              <button 
                type="button" 
                onClick={() => { setIsEditing(false); setNewName(doc.name); }}
                style={{ padding: '8px', background: '#ef4444', color: 'white', border: 'none', borderRadius: '6px', cursor: 'pointer', display: 'flex', alignItems: 'center' }}
                disabled={renaming}
              >
                <X size={18} />
              </button>
            </form>
          ) : (
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
              <h2 style={{ fontSize: '24px', fontWeight: 'bold', margin: 0, display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText color="#4F46E5" /> {doc.name}
              </h2>
              {userRole === "Employee" && (
                <button
                  onClick={() => setIsEditing(true)}
                  style={{ background: 'none', border: 'none', cursor: 'pointer', display: 'flex', alignItems: 'center', color: '#6b7280' }}
                  title="Rename Document"
                >
                  <Edit2 size={16} />
                </button>
              )}
            </div>
          )}
        </div>

        <div style={{ display: 'flex', gap: '30px', alignItems: 'flex-start' }}>
          
          {/* Left Side: Preview & AI Summary */}
          <div style={{ flex: 2, display: 'flex', flexDirection: 'column', gap: '20px' }}>
            
            {/* Document Preview */}
            <div style={{ height: '400px', backgroundColor: '#eef2ff', borderRadius: '12px', border: '1px solid #c7d2fe', display: 'flex', flexDirection: 'column', justifyContent: 'center', alignItems: 'center', overflow: 'hidden' }}>
              {doc.path && doc.extension && [".png", ".jpg", ".jpeg", ".gif", ".webp"].includes(doc.extension.toLowerCase()) ? (
                <img 
                  src={`http://127.0.0.1:5000/view/${doc.path}?user=${encodeURIComponent(loggedInEmail)}`} 
                  alt={doc.name} 
                  style={{ maxHeight: '100%', maxWidth: '100%', objectFit: 'contain', borderRadius: '8px' }}
                />
              ) : doc.path && doc.extension && doc.extension.toLowerCase() === ".pdf" ? (
                <iframe 
                  src={`http://127.0.0.1:5000/view/${doc.path}?user=${encodeURIComponent(loggedInEmail)}`} 
                  title={doc.name} 
                  style={{ width: '100%', height: '100%', border: 'none' }}
                />
              ) : (
                <div style={{ width: '100%', height: '100%', backgroundColor: '#ffffff', padding: '24px', overflowY: 'auto', boxSizing: 'border-box', textAlign: 'left', fontFamily: 'monospace', fontSize: '13px', color: '#1f2937', whiteSpace: 'pre-wrap', alignSelf: 'stretch' }}>
                  {previewTextLoading ? (
                    <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', justifyContent: 'center', height: '100%', gap: '10px', color: '#6b7280' }}>
                      <Loader2 size={24} style={{ animation: 'spin 1s linear infinite' }} />
                      <span>Extracting document preview...</span>
                    </div>
                  ) : (
                    previewText
                  )}
                </div>
              )}
            </div>

            {/* AI Generated Summary — real content */}
            <div style={{ backgroundColor: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Info size={20} color="#4F46E5" /> AI Generated Summary
              </h3>
              {summaryLoading ? (
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', color: '#64748b', fontSize: '14px' }}>
                  <Loader2 size={18} style={{ animation: 'spin 1s linear infinite' }} />
                  Analyzing document content...
                </div>
              ) : (
                <p style={{ color: '#4b5563', lineHeight: '1.7', fontSize: '14px', margin: 0, whiteSpace: 'pre-wrap' }}>
                  {summary}
                </p>
              )}
            </div>

            {/* Document Annotations & Notes Panel */}
            <div style={{ backgroundColor: '#fff', padding: '25px', borderRadius: '12px', border: '1px solid #e5e7eb', marginTop: '20px' }}>
              <h3 style={{ fontSize: '18px', fontWeight: '600', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                <Edit2 size={20} color="#7e22ce" /> Annotations & Acrobat Notes
              </h3>
              <p style={{ fontSize: '13px', color: '#64748b', marginTop: '-10px', marginBottom: '20px' }}>
                Add highlights, comments, corrections, or notes directly on this document.
              </p>

              {/* Add Annotation Form (Employee only) */}
              {userRole === "Employee" ? (
                <form onSubmit={handleAddAnnotation} style={{ marginBottom: '24px', backgroundColor: '#f8fafc', padding: '16px', borderRadius: '8px', border: '1px solid #e2e8f0' }}>
                  <div style={{ display: 'flex', gap: '12px', marginBottom: '10px' }}>
                    <select
                      value={newAnnotationType}
                      onChange={(e) => setNewAnnotationType(e.target.value)}
                      style={{ padding: '8px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', backgroundColor: 'white', fontWeight: 600, outline: 'none' }}
                    >
                      <option value="Comment">💬 Comment</option>
                      <option value="Highlight">🔍 Highlight</option>
                      <option value="Correction">⚠️ Correction</option>
                      <option value="Note">📝 Note</option>
                    </select>
                    <span style={{ fontSize: '12px', color: '#64748b', alignSelf: 'center' }}>Annotating as <strong>{loggedInEmail}</strong></span>
                  </div>
                  <div style={{ display: 'flex', gap: '8px' }}>
                    <input
                      type="text"
                      placeholder="Add an annotation text..."
                      value={newAnnotationText}
                      onChange={(e) => setNewAnnotationText(e.target.value)}
                      style={{ flex: 1, padding: '10px 12px', borderRadius: '6px', border: '1px solid #cbd5e1', fontSize: '13px', outline: 'none' }}
                      required
                    />
                    <button
                      type="submit"
                      disabled={addingAnnotation}
                      style={{ padding: '10px 20px', backgroundColor: '#7e22ce', color: 'white', border: 'none', borderRadius: '6px', fontWeight: 600, fontSize: '13px', cursor: 'pointer' }}
                    >
                      {addingAnnotation ? "..." : "Add"}
                    </button>
                  </div>
                </form>
              ) : (
                <div style={{ padding: '12px 16px', backgroundColor: '#f0f9ff', border: '1px solid #bae6fd', borderRadius: '8px', fontSize: '13px', color: '#0369a1', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                  <Info size={16} /> Only Employee accounts are authorized to write new annotations on documents.
                </div>
              )}

              {/* Annotations List */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
                {loadingAnnotations ? (
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>Loading annotations...</p>
                ) : annotations.length > 0 ? (
                  annotations.map((ann) => {
                    // Type-based style formatting
                    const typeColors = {
                      Comment: { bg: '#f3f4f6', text: '#374151', border: '#e5e7eb', label: 'Comment' },
                      Highlight: { bg: '#fef9c3', text: '#713f12', border: '#fde047', label: 'Highlight' },
                      Correction: { bg: '#fee2e2', text: '#991b1b', border: '#fca5a5', label: 'Correction' },
                      Note: { bg: '#f3e8ff', text: '#6b21a8', border: '#d8b4fe', label: 'Note' }
                    };
                    const color = typeColors[ann.annotation_type] || typeColors.Comment;
                    
                    return (
                      <div key={ann.id} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'flex-start',
                        padding: '14px', backgroundColor: '#fff', borderRadius: '8px', border: `1px solid ${color.border}`,
                        boxShadow: '0 1px 2px 0 rgba(0,0,0,0.05)'
                      }}>
                        <div style={{ flex: 1, paddingRight: '12px' }}>
                          <div style={{ display: 'flex', alignItems: 'center', gap: '8px', marginBottom: '6px' }}>
                            <span style={{
                              padding: '2px 8px', borderRadius: '4px', fontSize: '10px', fontWeight: 700,
                              textTransform: 'uppercase', backgroundColor: color.bg, color: color.text, border: `1px solid ${color.border}`
                            }}>
                              {color.label}
                            </span>
                            <span style={{ fontSize: '12px', fontWeight: 600, color: '#475569' }}>{ann.author}</span>
                            <span style={{ fontSize: '11px', color: '#94a3b8' }}>
                              {new Date(ann.created_at * 1000).toLocaleString([], { month: 'short', day: 'numeric', hour: '2-digit', minute: '2-digit' })}
                            </span>
                          </div>
                          <p style={{ fontSize: '13px', color: '#1e293b', margin: 0, whiteSpace: 'pre-wrap', lineHeight: '1.5' }}>
                            {ann.text}
                          </p>
                        </div>
                        {userRole === "Employee" && ann.author === loggedInEmail && (
                          <button
                            onClick={() => handleDeleteAnnotation(ann.id)}
                            style={{ background: 'none', border: 'none', color: '#94a3b8', cursor: 'pointer', padding: '4px', transition: 'color 0.2s' }}
                            title="Delete Annotation"
                            onMouseEnter={(e) => e.target.style.color = '#ef4444'}
                            onMouseLeave={(e) => e.target.style.color = '#94a3b8'}
                          >
                            <Trash2 size={14} />
                          </button>
                        )}
                      </div>
                    );
                  })
                ) : (
                  <div style={{ padding: '30px', textAlign: 'center', color: '#94a3b8', fontSize: '13px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px dashed #e2e8f0' }}>
                    No annotations added yet.
                  </div>
                )}
              </div>
            </div>
          </div>

          {/* Right Side: Actions, Specifications & Keywords */}
          <div style={{ flex: 1, display: 'flex', flexDirection: 'column', gap: '20px', minWidth: '280px' }}>
            
            {/* Actions */}
            <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb', display: 'flex', flexDirection: 'column', gap: '10px' }}>
              <button 
                onClick={handleDownload}
                style={{ padding: '12px', backgroundColor: '#4F46E5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
              >
                <Download size={18} /> Download File
              </button>
              {userRole === "Employee" && (
                <button 
                  onClick={() => setShowShareModal(true)}
                  style={{ padding: '12px', backgroundColor: '#fff', color: '#374151', border: '1px solid #d1d5db', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px' }}
                >
                  <Share2 size={18} /> Share with Employee
                </button>
              )}
              {userRole === "Employee" && doc.uploaded_by === loggedInEmail && (
                <button 
                  onClick={handleDelete}
                  style={{ padding: '12px', backgroundColor: '#fee2e2', color: '#dc2626', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', display: 'flex', justifyContent: 'center', alignItems: 'center', gap: '8px', marginTop: '10px' }}
                >
                  <Trash2 size={18} /> Delete
                </button>
              )}
            </div>

            {/* Specifications */}
            <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '15px', borderBottom: '1px solid #f3f4f6', paddingBottom: '10px', marginTop: 0 }}>Specifications</h3>
              
              <div style={{ display: 'flex', flexDirection: 'column', gap: '15px' }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <HardDrive size={16} color="#6b7280" />
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>File Size</p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#111827' }}>{doc.size}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FileText size={16} color="#6b7280" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>File Type</p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#111827', wordBreak: 'break-all', overflowWrap: 'break-word' }}>{doc.type || doc.extension || "Unknown"}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <FolderOpen size={16} color="#6b7280" />
                  <div style={{ minWidth: 0, flex: 1 }}>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>Location</p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#111827', wordBreak: 'break-all', overflowWrap: 'break-word' }}>/{doc.path}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <Clock size={16} color="#6b7280" />
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>Uploaded On</p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#111827' }}>{doc.uploadDate}</p>
                  </div>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  <CheckCircle size={16} color="#10b981" />
                  <div>
                    <p style={{ margin: 0, fontSize: '12px', color: '#6b7280' }}>AI Status</p>
                    <p style={{ margin: 0, fontSize: '14px', fontWeight: '500', color: '#10b981' }}>{doc.status}</p>
                  </div>
                </div>
              </div>
            </div>

            {/* Keywords */}
            <div style={{ backgroundColor: '#fff', padding: '20px', borderRadius: '12px', border: '1px solid #e5e7eb' }}>
              <h3 style={{ fontSize: '16px', fontWeight: '600', marginBottom: '15px', display: 'flex', alignItems: 'center', gap: '8px', marginTop: 0 }}>
                <Tag size={16} color="#4F46E5" /> Extracted Keywords
              </h3>
              <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px' }}>
                {(doc.keywords || []).map((kw, index) => (
                  <span key={index} style={{ padding: '6px 12px', backgroundColor: '#f3f4f6', color: '#374151', borderRadius: '20px', fontSize: '13px', fontWeight: '500' }}>
                    {kw}
                  </span>
                ))}
              </div>
            </div>

          </div>
        </div>

        {/* Share Modal */}
        {showShareModal && (
          <div style={{
            position: 'fixed', top: 0, left: 0, right: 0, bottom: 0,
            backgroundColor: 'rgba(0,0,0,0.5)', display: 'flex', justifyContent: 'center', alignItems: 'center', zIndex: 1000
          }}>
            <div style={{
              backgroundColor: '#fff', borderRadius: '16px', padding: '30px', width: '480px', maxHeight: '80vh', overflowY: 'auto',
              boxShadow: '0 25px 50px -12px rgba(0,0,0,0.25)'
            }}>
              {/* Modal Header */}
              <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '24px' }}>
                <h3 style={{ margin: 0, fontSize: '18px', fontWeight: '700', display: 'flex', alignItems: 'center', gap: '8px', color: '#0f172a' }}>
                  <Share2 size={20} color="#4f46e5" /> Share Document
                </h3>
                <button onClick={() => setShowShareModal(false)} style={{ background: 'none', border: 'none', cursor: 'pointer', color: '#94a3b8' }}>
                  <X size={20} />
                </button>
              </div>

              {/* Document name */}
              <div style={{ padding: '12px 16px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0', marginBottom: '20px', display: 'flex', alignItems: 'center', gap: '10px' }}>
                <FileText size={16} color="#4f46e5" />
                <span style={{ fontSize: '14px', fontWeight: '600', color: '#334155' }}>{doc.name}</span>
              </div>

              {/* Info banner */}
              <div style={{ padding: '10px 14px', backgroundColor: '#eef2ff', borderRadius: '8px', border: '1px solid #c7d2fe', marginBottom: '20px', fontSize: '12px', color: '#4338ca', display: 'flex', alignItems: 'center', gap: '8px' }}>
                <Users size={14} />
                Documents can only be shared between employees of the company.
              </div>

              {/* Select employee */}
              <div style={{ marginBottom: '20px' }}>
                <label style={{ fontSize: '13px', fontWeight: '600', color: '#374151', marginBottom: '6px', display: 'block' }}>Share with Employee</label>
                {employees.length > 0 ? (
                  <div style={{ display: 'flex', gap: '10px' }}>
                    <select
                      value={selectedEmployee}
                      onChange={(e) => setSelectedEmployee(e.target.value)}
                      style={{ flex: 1, padding: '10px 12px', borderRadius: '8px', border: '1px solid #d1d5db', fontSize: '14px', outline: 'none' }}
                    >
                      {employees.map(emp => (
                        <option key={emp.id} value={emp.email}>{emp.email}</option>
                      ))}
                    </select>
                    <button
                      onClick={handleShare}
                      disabled={sharing}
                      style={{ padding: '10px 20px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', cursor: 'pointer', fontWeight: '600', fontSize: '13px', whiteSpace: 'nowrap' }}
                    >
                      {sharing ? "Sharing..." : "Share"}
                    </button>
                  </div>
                ) : (
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>No other employees found to share with.</p>
                )}
              </div>

              {/* Current shares list */}
              <div>
                <h4 style={{ fontSize: '14px', fontWeight: '600', color: '#334155', margin: '0 0 12px 0', borderTop: '1px solid #f1f5f9', paddingTop: '16px' }}>
                  Shared With ({shares.length})
                </h4>
                {sharesLoading ? (
                  <p style={{ fontSize: '13px', color: '#94a3b8' }}>Loading shares...</p>
                ) : shares.length > 0 ? (
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}>
                    {shares.map((share) => (
                      <div key={share.id} style={{
                        display: 'flex', justifyContent: 'space-between', alignItems: 'center',
                        padding: '10px 14px', backgroundColor: '#f8fafc', borderRadius: '8px', border: '1px solid #e2e8f0'
                      }}>
                        <div>
                          <span style={{ fontSize: '13px', fontWeight: '600', color: '#0f172a' }}>{share.shared_with}</span>
                          <span style={{ fontSize: '11px', color: '#94a3b8', display: 'block', marginTop: '2px' }}>
                            Shared by {share.shared_by} • {formatShareDate(share.shared_at)}
                          </span>
                        </div>
                        <CheckCircle size={16} color="#10b981" />
                      </div>
                    ))}
                  </div>
                ) : (
                  <p style={{ fontSize: '13px', color: '#94a3b8', margin: 0 }}>Not shared with anyone yet.</p>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Spinner animation */}
        <style>{`
          @keyframes spin {
            from { transform: rotate(0deg); }
            to { transform: rotate(360deg); }
          }
        `}</style>
      </div>
    </div>
  );
};

export default DocumentDetails;
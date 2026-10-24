import { useState, useCallback } from 'react';
import { useDropzone } from 'react-dropzone';
import { useNavigate } from 'react-router-dom';
import axios from 'axios';
import { UploadCloud, File, CheckCircle, ArrowLeft, LayoutDashboard, Settings, Info, Folder } from 'lucide-react';
import { toast } from 'react-toastify';

const Upload = () => {
  const [uploading, setUploading] = useState(false);
  const [uploadedFiles, setUploadedFiles] = useState([]);
  const [classifyMode, setClassifyMode] = useState(true);
  const [selectedCategory, setSelectedCategory] = useState("General");
  const navigate = useNavigate();

  const userEmail = localStorage.getItem("userEmail") || "employee@test.com";

  const onDrop = useCallback(async (acceptedFiles) => {
    if (acceptedFiles.length === 0) return;

    setUploading(true);
    const toastId = toast.info(`Starting upload of ${acceptedFiles.length} file(s)...`, { autoClose: false });

    try {
      const resultsList = [];
      
      for (let i = 0; i < acceptedFiles.length; i++) {
        const file = acceptedFiles[i];
        const formData = new FormData();
        formData.append('file', file);
        formData.append('user', userEmail);
        formData.append('classify', classifyMode ? "true" : "false");
        formData.append('category', selectedCategory);

        try {
          const response = await axios.post('http://localhost:5000/upload', formData, {
            headers: { 'Content-Type': 'multipart/form-data' },
          });

          if (response.data && response.data.files && response.data.files[0]) {
            const uploadedFileInfo = response.data.files[0];
            resultsList.push({
              name: uploadedFileInfo.filename,
              classification: uploadedFileInfo.classification,
              originalName: uploadedFileInfo.original_filename,
              success: true
            });
          }
        } catch (fileErr) {
          console.error(`Error uploading ${file.name}:`, fileErr);
          resultsList.push({
            name: file.name,
            error: fileErr.response?.data?.error || "Failed to upload file.",
            success: false
          });
        }
      }

      // Add newly uploaded files to state list
      setUploadedFiles((prev) => [...resultsList, ...prev]);

      const successCount = resultsList.filter(f => f.success).length;
      if (successCount === acceptedFiles.length) {
        toast.update(toastId, {
          render: `Successfully uploaded all ${successCount} file(s)!`,
          type: 'success',
          autoClose: 3500
        });
      } else {
        toast.update(toastId, {
          render: `Uploaded ${successCount} of ${acceptedFiles.length} file(s). Check list below for details.`,
          type: 'warning',
          autoClose: 5000
        });
      }
    } catch (error) {
      console.error('Batch Upload Error:', error);
      toast.update(toastId, {
        render: 'Upload batch failed. Please try again.',
        type: 'error',
        autoClose: 4000
      });
    } finally {
      setUploading(false);
    }
  }, [classifyMode, selectedCategory, userEmail]);

  const { getRootProps, getInputProps, isDragActive } = useDropzone({ 
    onDrop,
    multiple: true 
  });

  return (
    <div style={{ padding: '40px 20px', maxWidth: '850px', margin: '0 auto', fontFamily: 'system-ui, -apple-system, sans-serif', color: '#1f2937' }}>
      
      {/* Navigation shortcuts */}
      <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '30px' }}>
        <button 
          onClick={() => navigate('/documents')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#f3f4f6', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '500', transition: 'background 0.2s', fontSize: '14px' }}
        >
          <ArrowLeft size={16} /> Back to Documents
        </button>
        <button 
          onClick={() => navigate('/dashboard')}
          style={{ display: 'flex', alignItems: 'center', gap: '8px', padding: '10px 20px', background: '#eef2ff', color: '#4F46E5', border: 'none', borderRadius: '10px', cursor: 'pointer', fontWeight: '500', transition: 'background 0.2s', fontSize: '14px' }}
        >
          <LayoutDashboard size={16} /> Go to Dashboard
        </button>
      </div>

      <h2 style={{ fontSize: '28px', fontWeight: '800', marginBottom: '8px', color: '#111827' }}>Upload Documents</h2>
      <p style={{ color: '#6b7280', marginBottom: '35px', fontSize: '15px' }}>
        Upload multiple files at once. Choose between intelligent AI classification or direct manual directory storage.
      </p>

      {/* Upload Option Controls */}
      <div style={{ backgroundColor: '#ffffff', padding: '24px', borderRadius: '16px', border: '1px solid #e5e7eb', marginBottom: '30px', boxShadow: '0 1px 3px rgba(0,0,0,0.05)' }}>
        <h3 style={{ fontSize: '16px', fontWeight: '700', marginBottom: '16px', display: 'flex', alignItems: 'center', gap: '8px', color: '#374151' }}>
          <Settings size={18} color="#4F46E5" /> Upload Settings
        </h3>

        <div style={{ display: 'flex', flexWrap: 'wrap', gap: '20px', alignItems: 'center' }}>
          {/* Segment Toggle */}
          <div style={{ display: 'flex', background: '#f3f4f6', padding: '4px', borderRadius: '10px', border: '1px solid #e5e7eb' }}>
            <button
              onClick={() => setClassifyMode(true)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                backgroundColor: classifyMode ? '#ffffff' : 'transparent',
                color: classifyMode ? '#4F46E5' : '#6b7280',
                boxShadow: classifyMode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              AI Auto-Classify
            </button>
            <button
              onClick={() => setClassifyMode(false)}
              style={{
                padding: '8px 16px',
                borderRadius: '8px',
                border: 'none',
                fontWeight: '600',
                fontSize: '13px',
                cursor: 'pointer',
                backgroundColor: !classifyMode ? '#ffffff' : 'transparent',
                color: !classifyMode ? '#4F46E5' : '#6b7280',
                boxShadow: !classifyMode ? '0 1px 3px rgba(0,0,0,0.1)' : 'none',
                transition: 'all 0.2s'
              }}
            >
              Upload Directly
            </button>
          </div>

          {/* Dynamic Category Selector (only when classifyMode is false) */}
          {!classifyMode && (
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', animation: 'fadeIn 0.2s ease-out' }}>
              <span style={{ fontSize: '14px', fontWeight: '600', color: '#4b5563' }}>Category Folder:</span>
              <select
                value={selectedCategory}
                onChange={(e) => setSelectedCategory(e.target.value)}
                style={{
                  padding: '8px 16px',
                  borderRadius: '8px',
                  border: '1px solid #d1d5db',
                  fontSize: '14px',
                  fontWeight: '500',
                  color: '#374151',
                  outline: 'none',
                  backgroundColor: '#ffffff',
                  cursor: 'pointer'
                }}
              >
                <option value="General">General</option>
                <option value="HR">HR / Resumes</option>
                <option value="Education">Education</option>
                <option value="Finance">Finance</option>
                <option value="Identity">Identity Cards</option>
              </select>
            </div>
          )}
        </div>

        {/* Explainers */}
        <div style={{ marginTop: '16px', padding: '12px 16px', backgroundColor: '#f9fafb', borderRadius: '8px', display: 'flex', alignItems: 'flex-start', gap: '10px' }}>
          <Info size={16} color="#6b7280" style={{ marginTop: '2px', flexShrink: 0 }} />
          <p style={{ margin: 0, fontSize: '13px', color: '#6b7280', lineHeight: '1.5' }}>
            {classifyMode 
              ? "AI Mode: Files will be auto-scanned via OCR to extract content, automatically placed in relevant directories, and renamed appropriately." 
              : `Direct Mode: Files will bypass AI scanning and be placed directly inside the /${selectedCategory}/Direct_Uploads/ directory preserving their original filenames.`
            }
          </p>
        </div>
      </div>

      {/* Drag & Drop Box */}
      <div 
        {...getRootProps()} 
        style={{
          border: isDragActive ? '2px dashed #4F46E5' : '2px dashed #d1d5db',
          borderRadius: '16px',
          padding: '70px 20px',
          textAlign: 'center',
          backgroundColor: isDragActive ? '#f5f3ff' : '#f9fafb',
          cursor: 'pointer',
          transition: 'all 0.2s ease-in-out',
          boxShadow: isDragActive ? '0 4px 12px rgba(79, 70, 229, 0.05)' : 'none'
        }}
      >
        <input {...getInputProps()} />
        <UploadCloud size={64} color={isDragActive ? '#4F46E5' : '#9ca3af'} style={{ margin: '0 auto', marginBottom: '20px' }} />
        
        {uploading ? (
          <div>
            <p style={{ fontSize: '18px', color: '#4F46E5', fontWeight: '700', marginBottom: '6px' }}>Uploading batch files...</p>
            <p style={{ fontSize: '14px', color: '#6b7280' }}>Please wait, processing files in background</p>
          </div>
        ) : isDragActive ? (
          <p style={{ fontSize: '18px', color: '#4F46E5', fontWeight: 'bold' }}>Drop files to upload instantly...</p>
        ) : (
          <div>
            <p style={{ fontSize: '18px', color: '#374151', marginBottom: '8px' }}>
              <span style={{ color: '#4F46E5', fontWeight: '700' }}>Click to select</span> or drag files here
            </p>
            <p style={{ fontSize: '13px', color: '#9ca3af' }}>Supports multiple files (PDF, PNG, JPG, DOCX, ZIP, Spreadsheets up to 10MB)</p>
          </div>
        )}
      </div>

      {/* Recently Uploaded Files list */}
      {uploadedFiles.length > 0 && (
        <div style={{ marginTop: '40px', animation: 'fadeIn 0.3s' }}>
          <h3 style={{ fontSize: '18px', fontWeight: '700', marginBottom: '16px', color: '#111827' }}>Recently Uploaded Files ({uploadedFiles.length})</h3>
          <ul style={{ listStyleType: 'none', padding: 0, margin: 0 }}>
            {uploadedFiles.map((file, index) => (
              <li 
                key={index} 
                style={{
                  display: 'flex', alignItems: 'center', gap: '15px', 
                  padding: '16px', border: '1px solid #e5e7eb', 
                  borderRadius: '12px', marginBottom: '12px',
                  backgroundColor: '#ffffff',
                  boxShadow: '0 1px 2px rgba(0,0,0,0.02)'
                }}
              >
                <div style={{ padding: '10px', backgroundColor: file.success ? '#eef2ff' : '#fef2f2', borderRadius: '8px' }}>
                  <File size={22} color={file.success ? '#4F46E5' : '#ef4444'} />
                </div>
                <div style={{ display: 'flex', flexDirection: 'column', minWidth: 0, flex: 1 }}>
                  <span style={{ fontSize: '15px', color: '#1f2937', fontWeight: '600', textOverflow: 'ellipsis', overflow: 'hidden', whiteSpace: 'nowrap' }}>
                    {file.success ? file.name : file.name}
                  </span>
                  <span style={{ fontSize: '12px', color: file.success ? '#4b5563' : '#dc2626', marginTop: '4px', display: 'flex', alignItems: 'center', gap: '4px' }}>
                    {file.success ? (
                      <>
                        <Folder size={12} color="#6b7280" /> Path: <code>/{file.classification}</code>
                      </>
                    ) : (
                      file.error
                    )}
                  </span>
                </div>
                {file.success ? (
                  <CheckCircle size={22} color="#10B981" style={{ marginLeft: 'auto', flexShrink: 0 }} />
                ) : (
                  <span style={{ marginLeft: 'auto', color: '#ef4444', fontSize: '13px', fontWeight: 'bold' }}>Failed</span>
                )}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Upload;
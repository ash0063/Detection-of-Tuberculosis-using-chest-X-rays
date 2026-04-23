import React, { useState } from 'react';
import axios from 'axios';
import { Upload, X, CheckCircle, AlertTriangle, Loader2 } from 'lucide-react';

const UploadPredict = () => {
  const [selectedFile, setSelectedFile] = useState(null);
  const [preview, setPreview] = useState(null);
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState(null);
  const [error, setError] = useState(null);

  const handleFileChange = (e) => {
    const file = e.target.files[0];
    if (file) {
      if (file.size > 5 * 1024 * 1024) {
        setError('File size must be less than 5MB');
        return;
      }
      setSelectedFile(file);
      setPreview(URL.createObjectURL(file));
      setError(null);
      setResult(null);
    }
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setLoading(true);
    setError(null);
    const formData = new FormData();
    formData.append('image', selectedFile);

    try {
      const token = localStorage.getItem('token');
      const response = await axios.post('http://localhost:5000/api/predict/upload', formData, {
        headers: {
          'Content-Type': 'multipart/form-data',
          Authorization: `Bearer ${token}`
        }
      });
      setResult(response.data);
    } catch (err) {
      setError(err.response?.data?.message || 'Error processing image. Ensure ML service is running.');
    } finally {
      setLoading(false);
    }
  };

  const reset = () => {
    setSelectedFile(null);
    setPreview(null);
    setResult(null);
    setError(null);
  };

  return (
    <div className="animate-fade-in" style={{ maxWidth: '800px', margin: '0 auto' }}>
      <h1 className="section-title">TB Detection Analysis</h1>

      {!result ? (
        <div className="glass-card" style={{ textAlign: 'center' }}>
          {!preview ? (
            <div 
              style={{
                border: '2px dashed var(--glass-border)',
                borderRadius: '1.5rem',
                padding: '4rem 2rem',
                cursor: 'pointer',
                transition: 'all 0.3s ease'
              }}
              onDragOver={(e) => e.preventDefault()}
              onDrop={(e) => {
                e.preventDefault();
                handleFileChange({ target: { files: e.dataTransfer.files } });
              }}
              onClick={() => document.getElementById('file-upload').click()}
            >
              <Upload size={48} color="var(--primary)" style={{ marginBottom: '1.5rem' }} />
              <h3 style={{ marginBottom: '0.5rem' }}>Upload Chest X-ray</h3>
              <p style={{ color: 'var(--text-muted)' }}>Drag and drop image or click to browse</p>
              <input 
                id="file-upload" 
                type="file" 
                hidden 
                accept="image/*" 
                onChange={handleFileChange} 
              />
            </div>
          ) : (
            <div style={{ position: 'relative' }}>
              <img 
                src={preview} 
                alt="Preview" 
                style={{ width: '100%', maxHeight: '400px', borderRadius: '1rem', objectFit: 'contain' }} 
              />
              <button 
                onClick={reset}
                style={{ 
                  position: 'absolute', 
                  top: '1rem', 
                  right: '1rem', 
                  background: 'var(--danger)', 
                  border: 'none', 
                  borderRadius: '50%', 
                  padding: '0.5rem',
                  cursor: 'pointer'
                }}
              >
                <X size={20} color="white" />
              </button>
            </div>
          )}

          {error && <p style={{ color: 'var(--danger)', marginTop: '1rem' }}>{error}</p>}

          <div style={{ marginTop: '2.5rem', display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button 
              className="btn btn-primary" 
              onClick={handleUpload} 
              disabled={!selectedFile || loading}
              style={{ minWidth: '180px' }}
            >
              {loading ? (
                <>
                  <Loader2 className="animate-spin" size={20} />
                  Analyzing...
                </>
              ) : (
                'Start Analysis'
              )}
            </button>
          </div>
          
          <p style={{ fontSize: '0.75rem', color: 'var(--text-muted)', marginTop: '2rem' }}>
            ⚠ DISCLAIMER: This is an AI-assisted tool and not a medical diagnosis.
          </p>
        </div>
      ) : (
        <div className="glass-card animate-fade-in" style={{ textAlign: 'center' }}>
          <div style={{ 
            display: 'inline-flex',
            padding: '1.5rem',
            background: result.result === 'TB Detected' ? 'rgba(239, 68, 68, 0.1)' : 'rgba(16, 185, 129, 0.1)',
            borderRadius: '50%',
            marginBottom: '1.5rem'
          }}>
            {result.result === 'TB Detected' ? (
              <AlertTriangle size={48} color="var(--danger)" />
            ) : (
              <CheckCircle size={48} color="var(--success)" />
            )}
          </div>
          
          <h2 style={{ fontSize: '2rem', marginBottom: '0.5rem' }}>{result.result}</h2>
          <p style={{ color: 'var(--text-muted)', marginBottom: '2rem' }}>
            Confidence Level: <span style={{ color: 'white', fontWeight: '600' }}>{result.confidence}%</span>
          </p>

          <img src={result.imageUrl} alt="Result" style={{ width: '100%', maxHeight: '300px', borderRadius: '1rem', objectFit: 'cover', marginBottom: '2rem' }} />

          <div style={{ display: 'flex', gap: '1rem', justifyContent: 'center' }}>
            <button className="btn btn-outline" onClick={reset}>Analyze Another</button>
          </div>
          
          <p style={{ fontSize: '0.875rem', background: 'rgba(255, 255, 255, 0.05)', padding: '1rem', borderRadius: '0.75rem', marginTop: '2.5rem' }}>
            <strong>Recommendation:</strong> {result.result === 'TB Detected' 
              ? 'Please consult a specialist immediately for a clinical examination and further testing.' 
              : 'The scan appears normal. However, if you experience symptoms, please consult a doctor.'}
          </p>
        </div>
      )}
    </div>
  );
};

export default UploadPredict;

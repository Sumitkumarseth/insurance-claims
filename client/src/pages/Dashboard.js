import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { processClaim, getClaims } from '../services/claimsService';
import { toast } from 'react-toastify';
import { FiUpload, FiFileText, FiCheckCircle, FiAlertCircle, FiClock } from 'react-icons/fi';
import './Dashboard.css';

const Dashboard = () => {
  const { user, logout } = useAuth();
  const [file, setFile] = useState(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [claims, setClaims] = useState([]);
  const [isLoading, setIsLoading] = useState(true);
  const [result, setResult] = useState(null);

  useEffect(() => {
    loadClaims();
  }, []);

  const loadClaims = async () => {
    try {
      const response = await getClaims();
      setClaims(response.data);
    } catch (error) {
      toast.error('Failed to load claims');
    } finally {
      setIsLoading(false);
    }
  };

  const onFileChange = (e) => {
    setFile(e.target.files[0]);
    setResult(null);
  };

  const onSubmit = async (e) => {
    e.preventDefault();

    if (!file) {
      toast.error('Please select a file');
      return;
    }

    setIsProcessing(true);

    try {
      const response = await processClaim(file);
      setResult(response.data);
      toast.success('Claim processed successfully!');
      setFile(null);
      loadClaims();
    } catch (error) {
      toast.error(error.response?.data?.error || 'Failed to process claim');
    } finally {
      setIsProcessing(false);
    }
  };

  const getStatusIcon = (status) => {
    switch (status) {
      case 'fast-track':
        return <FiCheckCircle className="status-icon success" />;
      case 'manual-review':
        return <FiClock className="status-icon warning" />;
      case 'investigation':
        return <FiAlertCircle className="status-icon danger" />;
      default:
        return <FiFileText className="status-icon info" />;
    }
  };

  const getStatusClass = (status) => {
    switch (status) {
      case 'fast-track':
        return 'status-badge success';
      case 'manual-review':
        return 'status-badge warning';
      case 'investigation':
        return 'status-badge danger';
      default:
        return 'status-badge info';
    }
  };

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="dashboard-header">
        <div className="header-content">
          <h1>🛡️ Insurance Claims Agent</h1>
          <div className="header-actions">
            <span className="user-info">Welcome, {user?.name}</span>
            <button onClick={logout} className="btn-secondary">Logout</button>
          </div>
        </div>
      </header>

      <div className="dashboard-container">
        {/* Upload Section */}
        <section className="upload-section">
          <h2>Process New Claim</h2>
          <form onSubmit={onSubmit} className="upload-form">
            <div className="file-upload">
              <label htmlFor="file-input" className="file-label">
                <FiUpload size={24} />
                <span>{file ? file.name : 'Choose FNOL Document (PDF or TXT)'}</span>
              </label>
              <input
                id="file-input"
                type="file"
                accept=".pdf,.txt"
                onChange={onFileChange}
                disabled={isProcessing}
              />
            </div>

            <button
              type="submit"
              className="btn-primary"
              disabled={!file || isProcessing}
            >
              {isProcessing ? 'Processing...' : 'Process Claim'}
            </button>
          </form>

          {/* Processing Result */}
          {result && (
            <div className="result-card">
              <h3>Processing Result</h3>
              
              <div className="result-section">
                <h4>📋 Extracted Fields</h4>
                <div className="field-grid">
                  <div className="field">
                    <label>Policy Number:</label>
                    <span>{result.extractedFields.policyNumber || 'N/A'}</span>
                  </div>
                  <div className="field">
                    <label>Policyholder:</label>
                    <span>{result.extractedFields.policyholderName || 'N/A'}</span>
                  </div>
                  <div className="field">
                    <label>Incident Date:</label>
                    <span>{result.extractedFields.incidentDate ? new Date(result.extractedFields.incidentDate).toLocaleDateString() : 'N/A'}</span>
                  </div>
                  <div className="field">
                    <label>Estimated Damage:</label>
                    <span>₹{result.extractedFields.estimatedDamage?.toLocaleString() || '0'}</span>
                  </div>
                </div>
              </div>

              <div className="result-section">
                <h4>🎯 Routing Decision</h4>
                <div className={getStatusClass(result.routing.route)}>
                  {result.routing.route.replace('-', ' ').toUpperCase()}
                </div>
                <p className="routing-reason">{result.routing.reason}</p>
              </div>

              {result.validation.missingFields.length > 0 && (
                <div className="result-section warning">
                  <h4>⚠️ Missing Fields</h4>
                  <ul>
                    {result.validation.missingFields.map((field, index) => (
                      <li key={index}>{field}</li>
                    ))}
                  </ul>
                </div>
              )}

              {result.validation.inconsistentData.length > 0 && (
                <div className="result-section danger">
                  <h4>🚨 Inconsistent Data</h4>
                  <ul>
                    {result.validation.inconsistentData.map((item, index) => (
                      <li key={index}>{item.field}: {item.issue}</li>
                    ))}
                  </ul>
                </div>
              )}
            </div>
          )}
        </section>

        {/* Claims List */}
        <section className="claims-section">
          <h2>Recent Claims</h2>
          
          {isLoading ? (
            <div className="loading">Loading claims...</div>
          ) : claims.length === 0 ? (
            <div className="empty-state">
              <FiFileText size={48} />
              <p>No claims yet. Upload a FNOL document to get started.</p>
            </div>
          ) : (
            <div className="claims-grid">
              {claims.map((claim) => (
                <div key={claim._id} className="claim-card">
                  <div className="claim-header">
                    {getStatusIcon(claim.status)}
                    <div>
                      <h3>{claim.policyNumber}</h3>
                      <p className="claim-policyholder">{claim.policyholderName}</p>
                    </div>
                  </div>

                  <div className="claim-details">
                    <div className="detail-row">
                      <span className="label">Incident Date:</span>
                      <span>{new Date(claim.incidentDate).toLocaleDateString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Estimated Damage:</span>
                      <span className="amount">₹{claim.estimatedDamage.toLocaleString()}</span>
                    </div>
                    <div className="detail-row">
                      <span className="label">Location:</span>
                      <span>{claim.incidentLocation}</span>
                    </div>
                  </div>

                  <div className="claim-footer">
                    <span className={getStatusClass(claim.status)}>
                      {claim.status.replace('-', ' ').toUpperCase()}
                    </span>
                    <span className="claim-date">
                      {new Date(claim.createdAt).toLocaleDateString()}
                    </span>
                  </div>

                  <div className="claim-route">
                    <small>Routed to: {claim.recommendedRoute.replace('-', ' ')}</small>
                  </div>
                </div>
              ))}
            </div>
          )}
        </section>
      </div>
    </div>
  );
};

export default Dashboard;

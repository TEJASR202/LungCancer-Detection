import React, { useState } from 'react';
import { 
  MdOutlineAnalytics, 
  MdModelTraining, 
  MdOutlineLibraryBooks,
  MdOutlineFindInPage,
  MdHistory,
  MdCheckCircle
} from 'react-icons/md';
import { FaLungs, FaMicroscope, FaFolderOpen, FaClock, FaTrashAlt } from 'react-icons/fa';
import Sidebar from '../components/Sidebar';
import Navbar from '../components/Navbar';
import UploadBox from '../components/UploadBox';
import HeatmapViewer from '../components/HeatmapViewer';
import PredictionCard from '../components/PredictionCard';
import ReportCard from '../components/ReportCard';
import { STAGE_GUIDELINE } from '../services/clinicalGuidelines';
import { runAIAnalysis } from '../services/api';

const DashboardPage = () => {
  const [activeTab, setActiveTab] = useState('dashboard');
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [analyzerSubTab, setAnalyzerSubTab] = useState('heatmap'); // 'heatmap' or 'report'

  // Load patient cases dynamically from local storage
  const [cases, setCases] = useState(() => {
    const saved = localStorage.getItem('pulmoScanCases');
    return saved ? JSON.parse(saved) : [];
  });

  // Default activeCase is the first saved case (or null if empty)
  const [activeCase, setActiveCase] = useState(() => {
    const saved = localStorage.getItem('pulmoScanCases');
    if (saved) {
      const parsed = JSON.parse(saved);
      return parsed.length > 0 ? parsed[0] : null;
    }
    return null;
  });

  const handleSelectCase = (caseItem) => {
    setIsAnalyzing(true);
    setActiveCase(caseItem);
    // Simulate AI model processing time
    setTimeout(() => {
      setIsAnalyzing(false);
    }, 2000);
  };

  const handleAnalyzeCustomFile = async (customCaseInput) => {
    setIsAnalyzing(true);
    try {
      // Query user's Python ML model or standard fallback adapter
      const analyzedResult = await runAIAnalysis(null, customCaseInput);
      
      setCases(prev => {
        const updated = [analyzedResult, ...prev];
        localStorage.setItem('pulmoScanCases', JSON.stringify(updated));
        return updated;
      });
      
      setActiveCase(analyzedResult);
      setAnalyzerSubTab('heatmap');
    } catch (error) {
      alert("Failed to query ML model backend: " + error.message);
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDeleteCase = (id) => {
    if (window.confirm("Are you sure you want to permanently delete this diagnostic evaluation record?")) {
      const updated = cases.filter(c => c.id !== id);
      setCases(updated);
      localStorage.setItem('pulmoScanCases', JSON.stringify(updated));
      
      if (activeCase && activeCase.id === id) {
        // Fallback to the next available case or null
        setActiveCase(updated.length > 0 ? updated[0] : null);
      }
    }
  };

  const handleClear = () => {
    setActiveCase(null);
  };

  // Dynamic statistics calculations
  const totalScans = cases.length;
  const malignantCount = cases.filter(c => c.prediction === 'Malignant').length;
  const benignCount = cases.filter(c => c.prediction === 'Benign').length;
  const normalCount = cases.filter(c => c.prediction === 'Normal').length;
  
  const avgConfidence = totalScans > 0 
    ? (cases.reduce((sum, c) => sum + c.confidence, 0) / totalScans).toFixed(1) 
    : '0';

  return (
    <div className="app-container">
      
      {/* Sidebar navigation panel */}
      <Sidebar activeTab={activeTab} setActiveTab={setActiveTab} />

      {/* Main panel container */}
      <div className="main-content">
        
        {/* Top Navbar */}
        <Navbar activeTab={activeTab} />

        {/* Content Viewports based on active tabs */}
        <div className="content-pane">
          
          {/* ==================== 1. DASHBOARD OVERVIEW TAB ==================== */}
          {activeTab === 'dashboard' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              {/* Widgets Summary Row */}
              <div className="dashboard-grid">
                
                <div className="card-widget">
                  <div className="widget-icon-container primary">
                    <FaLungs />
                  </div>
                  <div className="widget-info">
                    <span className="widget-value">{totalScans}</span>
                    <span className="widget-label">Scans Analyzed</span>
                  </div>
                </div>

                <div className="card-widget">
                  <div className="widget-icon-container accent">
                    <FaMicroscope />
                  </div>
                  <div className="widget-info">
                    <span className="widget-value">{activeCase ? activeCase.prediction : 'No Active Case'}</span>
                    <span className="widget-label">Latest Prediction</span>
                  </div>
                </div>

                <div className="card-widget">
                  <div className="widget-icon-container cyan">
                    <MdOutlineAnalytics />
                  </div>
                  <div className="widget-info">
                    <span className="widget-value">{activeCase ? `${activeCase.confidence}%` : 'N/A'}</span>
                    <span className="widget-label">Model Confidence</span>
                  </div>
                </div>

                <div className="card-widget">
                  <div className="widget-icon-container primary">
                    <MdModelTraining />
                  </div>
                  <div className="widget-info">
                    <span className="widget-value">{totalScans > 0 ? `${avgConfidence}%` : '0%'}</span>
                    <span className="widget-label">Average Confidence</span>
                  </div>
                </div>

              </div>

              {/* Main Workspace split */}
              <div className="work-grid">
                
                {/* Left Side: Recent Scans Patient Table */}
                <div className="panel-card">
                  <div className="panel-header">
                    <h3 className="panel-title">
                      <FaFolderOpen /> Recent Diagnostic Evaluations
                    </h3>
                    <button 
                      onClick={() => setActiveTab('upload')} 
                      className="control-btn"
                      style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--hospital-primary-medium)' }}
                    >
                      New Evaluation
                    </button>
                  </div>
                  <div className="panel-body" style={{ padding: 0 }}>
                    <div className="history-table-container">
                      <table className="history-table">
                        <thead>
                          <tr>
                            <th>Patient ID</th>
                            <th>Name</th>
                            <th>Scan Date</th>
                            <th>AI Diagnosis</th>
                            <th>Confidence</th>
                            <th>Action</th>
                          </tr>
                        </thead>
                        <tbody>
                          {cases.length === 0 ? (
                            <tr>
                              <td colSpan="6" style={{ textAlign: 'center', padding: '2.5rem', color: 'var(--hospital-text-muted)', fontSize: '0.8rem' }}>
                                No patient diagnostics recorded. Select the <strong>CT Scan Analyzer</strong> tab to upload and analyze axial slices.
                              </td>
                            </tr>
                          ) : (
                            cases.slice(0, 4).map((rec) => (
                              <tr key={rec.id}>
                                <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{rec.id}</td>
                                <td>{rec.name}</td>
                                <td>{rec.scanDate}</td>
                                <td>
                                  <span style={{
                                    fontWeight: 600,
                                    color: rec.prediction === 'Malignant' ? 'var(--hospital-danger)' : (rec.prediction === 'Benign' ? 'var(--hospital-warning)' : 'var(--hospital-success)')
                                  }}>
                                    {rec.prediction} {rec.prediction !== 'Normal' ? `(${rec.stage})` : ''}
                                  </span>
                                </td>
                                <td style={{ fontWeight: 600 }}>{rec.confidence}%</td>
                                <td>
                                  <div style={{ display: 'flex', gap: '0.35rem' }}>
                                    <button 
                                      onClick={() => {
                                        setActiveCase(rec);
                                        setActiveTab('upload');
                                      }}
                                      className="control-btn"
                                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem' }}
                                    >
                                      View
                                    </button>
                                    <button 
                                      onClick={() => handleDeleteCase(rec.id)}
                                      className="control-btn"
                                      style={{ padding: '0.2rem 0.5rem', fontSize: '0.7rem', color: 'var(--hospital-danger)', borderColor: 'rgba(225,29,72,0.2)' }}
                                    >
                                      <FaTrashAlt size={9} />
                                    </button>
                                  </div>
                                </td>
                              </tr>
                            ))
                          )}
                        </tbody>
                      </table>
                    </div>
                  </div>
                </div>

                {/* Right Side: Quick Reference TNM Summary */}
                <div className="panel-card">
                  <div className="panel-header">
                    <h3 className="panel-title">
                      <MdOutlineLibraryBooks /> Clinical Action Timeline
                    </h3>
                  </div>
                  <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1rem' }}>
                    <div style={{
                      display: 'flex',
                      alignItems: 'center',
                      gap: '0.75rem',
                      padding: '0.75rem',
                      backgroundColor: 'var(--hospital-primary-light)',
                      borderRadius: 'var(--hospital-radius-sm)',
                      border: '1px solid var(--hospital-border)'
                    }}>
                      <FaClock size={20} style={{ color: 'var(--hospital-primary-medium)' }} />
                      <div>
                        <div style={{ fontSize: '0.8rem', fontWeight: 700, color: 'var(--hospital-text-secondary)' }}>
                          Surveillance Standards
                        </div>
                        <div style={{ fontSize: '0.75rem', color: 'var(--hospital-text-muted)', marginTop: '0.1rem' }}>
                          Standard timelines follow Fleischner Society pulmonary nodule recommendations.
                        </div>
                      </div>
                    </div>

                    <div style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', fontSize: '0.8rem' }}>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--hospital-border)' }}>
                        <span style={{ fontWeight: 600 }}>Solitary &lt; 6mm (Low risk)</span>
                        <span style={{ color: 'var(--hospital-text-muted)' }}>No follow-up required</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--hospital-border)' }}>
                        <span style={{ fontWeight: 600 }}>Solitary 6-8mm (Low risk)</span>
                        <span style={{ color: 'var(--hospital-text-muted)' }}>CT at 12 months</span>
                      </div>
                      <div style={{ display: 'flex', justifyContent: 'space-between', padding: '0.35rem 0', borderBottom: '1px solid var(--hospital-border)' }}>
                        <span style={{ fontWeight: 600 }}>Solitary &gt; 8mm (High risk)</span>
                        <span style={{ color: 'var(--hospital-danger)', fontWeight: 600 }}>Urgent Pulm Consult</span>
                      </div>
                    </div>
                  </div>
                </div>

              </div>

            </div>
          )}

          {/* ==================== 2. CT SCAN ANALYZER WORKSPACE ==================== */}
          {activeTab === 'upload' && (
            <div className="work-grid" style={{ gridTemplateColumns: '1.2fr 2fr' }}>
              
              {/* Left Column: Upload panel */}
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">CT Axial Scan Input</h3>
                </div>
                <div className="panel-body">
                  <UploadBox 
                    onAnalyzeCustomFile={handleAnalyzeCustomFile} 
                    activeCase={activeCase} 
                    onClear={handleClear}
                  />
                </div>
              </div>

              {/* Right Column: AI Analytical Panel Output */}
              {activeCase ? (
                <div className="panel-card">
                  <div className="panel-header" style={{ padding: '0.75rem 1.5rem', borderBottom: '1px solid var(--hospital-border)' }}>
                    <div style={{ display: 'flex', gap: '0.5rem' }}>
                      <button
                        onClick={() => setAnalyzerSubTab('heatmap')}
                        className="control-btn"
                        style={{
                          border: 'none',
                          borderBottom: analyzerSubTab === 'heatmap' ? '2px solid var(--hospital-primary-medium)' : '2px solid transparent',
                          borderRadius: 0,
                          padding: '0.5rem 1rem',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: analyzerSubTab === 'heatmap' ? 'var(--hospital-primary)' : 'var(--hospital-text-muted)'
                        }}
                      >
                        Explainable AI Viewer (Grad-CAM)
                      </button>
                      <button
                        onClick={() => setAnalyzerSubTab('report')}
                        className="control-btn"
                        style={{
                          border: 'none',
                          borderBottom: analyzerSubTab === 'report' ? '2px solid var(--hospital-primary-medium)' : '2px solid transparent',
                          borderRadius: 0,
                          padding: '0.5rem 1rem',
                          fontWeight: 700,
                          fontSize: '0.85rem',
                          color: analyzerSubTab === 'report' ? 'var(--hospital-primary)' : 'var(--hospital-text-muted)'
                        }}
                      >
                        Clinical Report
                      </button>
                    </div>
                    <span style={{ fontSize: '0.75rem', fontWeight: 600, color: 'var(--hospital-text-muted)', fontFamily: 'monospace' }}>
                      PATIENT: {activeCase.id}
                    </span>
                  </div>

                  <div className="panel-body">
                    {analyzerSubTab === 'heatmap' ? (
                      <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                        <HeatmapViewer activeCase={activeCase} isAnalyzing={isAnalyzing} />
                        <PredictionCard activeCase={activeCase} />
                      </div>
                    ) : (
                      <ReportCard activeCase={activeCase} />
                    )}
                  </div>
                </div>
              ) : (
                <div className="panel-card" style={{ padding: '4rem 2rem', textAlign: 'center', color: 'var(--hospital-text-muted)' }}>
                  <FaLungs size={48} style={{ color: 'var(--hospital-border)', marginBottom: '1rem' }} />
                  <h4>No CT Scan Selected for Analysis</h4>
                  <p style={{ fontSize: '0.8rem', marginTop: '0.25rem' }}>
                    Upload an axial projection CT slice in the left input panel to activate computer-aided explainable diagnostics and generate full patient profiles.
                  </p>
                </div>
              )}

            </div>
          )}

          {/* ==================== 3. PATIENT HISTORY ARCHIVE TAB ==================== */}
          {activeTab === 'history' && (
            <div className="panel-card">
              <div className="panel-header">
                <h3 className="panel-title">
                  <MdHistory size={22} /> Patient Historical Archive
                </h3>
              </div>
              <div className="panel-body" style={{ padding: 0 }}>
                <div className="history-table-container">
                  <table className="history-table">
                    <thead>
                      <tr>
                        <th>Accession Code</th>
                        <th>Patient Name</th>
                        <th>Age / Gender</th>
                        <th>Scan Date</th>
                        <th>Pathology Finding</th>
                        <th>Model Confidence</th>
                        <th>Surveillance Status</th>
                        <th>Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {cases.length === 0 ? (
                        <tr>
                          <td colSpan="8" style={{ textAlign: 'center', padding: '3.5rem', color: 'var(--hospital-text-muted)', fontSize: '0.85rem' }}>
                            No diagnostic evaluations found in the local PACS database. Run a new scan analysis to compile historical logs.
                          </td>
                        </tr>
                      ) : (
                        cases.map((rec) => {
                          let statusClass = 'cleared';
                          if (rec.status === 'Report Sent') statusClass = 'report-sent';
                          if (rec.status === 'Monitored') statusClass = 'monitored';
                          if (rec.status === 'Tumor Board Review') statusClass = 'review';
                          if (rec.status === 'Scheduled Surgery') statusClass = 'scheduled';

                          return (
                            <tr key={rec.id}>
                              <td style={{ fontFamily: 'monospace', fontWeight: 600 }}>{rec.id}</td>
                              <td>{rec.name}</td>
                              <td>{rec.age} / {rec.gender}</td>
                              <td>{rec.scanDate}</td>
                              <td>
                                <span style={{
                                  fontWeight: 600,
                                  color: rec.prediction === 'Malignant' ? 'var(--hospital-danger)' : (rec.prediction === 'Benign' ? 'var(--hospital-warning)' : 'var(--hospital-success)')
                                }}>
                                  {rec.prediction} ({rec.stage})
                                </span>
                              </td>
                              <td style={{ fontWeight: 600 }}>{rec.confidence}%</td>
                              <td>
                                <span className={`table-status-badge ${statusClass}`}>
                                  {rec.status}
                                </span>
                              </td>
                              <td>
                                <div style={{ display: 'flex', gap: '0.35rem' }}>
                                  <button 
                                    onClick={() => {
                                      setActiveCase(rec);
                                      setActiveTab('upload');
                                      setAnalyzerSubTab('heatmap');
                                    }}
                                    className="control-btn"
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem' }}
                                  >
                                    View
                                  </button>
                                  <button 
                                    onClick={() => handleDeleteCase(rec.id)}
                                    className="control-btn"
                                    style={{ padding: '0.25rem 0.5rem', fontSize: '0.75rem', color: 'var(--hospital-danger)', borderColor: 'rgba(225,29,72,0.2)' }}
                                  >
                                    Delete
                                  </button>
                                </div>
                              </td>
                            </tr>
                          );
                        })
                      )}
                    </tbody>
                  </table>
                </div>
              </div>
            </div>
          )}

          {/* ==================== 4. CLINICAL TNM GUIDELINES TAB ==================== */}
          {activeTab === 'guidelines' && (
            <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
              
              <div className="panel-card">
                <div className="panel-header">
                  <h3 className="panel-title">
                    <MdOutlineLibraryBooks size={22} /> Non-Small Cell Lung Cancer (NSCLC) Staging Standards
                  </h3>
                </div>
                <div className="panel-body" style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem', fontSize: '0.85rem' }}>
                  
                  <div>
                    <h4 style={{ color: 'var(--hospital-primary)', fontSize: '0.95rem', marginBottom: '0.5rem' }}>
                      Fleischner Society Guidelines for Incidental Pulmonary Nodules
                    </h4>
                    <p style={{ color: 'var(--hospital-text-secondary)', lineHeight: 1.5 }}>
                      The management of incidentally detected solid pulmonary nodules depends on the size of the nodule, its morphological features, and the patient's individual cancer risk factors (e.g. smoking history, occupational hazards).
                    </p>
                  </div>

                  <div style={{
                    display: 'grid',
                    gridTemplateColumns: '1fr 1fr',
                    gap: '1.5rem',
                    marginTop: '0.5rem'
                  }}>
                    
                    <div style={{
                      padding: '1rem',
                      backgroundColor: 'var(--hospital-bg)',
                      border: '1px solid var(--hospital-border)',
                      borderRadius: 'var(--hospital-radius-sm)'
                    }}>
                      <h4 style={{ fontWeight: 700, color: 'var(--hospital-accent)', marginBottom: '0.5rem' }}>
                        TNM Nodule Dimensions (T-Stage)
                      </h4>
                      <ul style={{ listStyleType: 'square', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--hospital-text-secondary)' }}>
                        <li><strong>T1a:</strong> Nodule size ≤ 1 cm in greatest dimension</li>
                        <li><strong>T1b:</strong> Nodule size &gt; 1 cm but ≤ 2 cm</li>
                        <li><strong>T1c:</strong> Nodule size &gt; 2 cm but ≤ 3 cm</li>
                        <li><strong>T2a:</strong> Nodule size &gt; 3 cm but ≤ 4 cm</li>
                        <li><strong>T2b:</strong> Nodule size &gt; 4 cm but ≤ 5 cm</li>
                      </ul>
                    </div>

                    <div style={{
                      padding: '1rem',
                      backgroundColor: 'var(--hospital-bg)',
                      border: '1px solid var(--hospital-border)',
                      borderRadius: 'var(--hospital-radius-sm)'
                    }}>
                      <h4 style={{ fontWeight: 700, color: 'var(--hospital-danger)', marginBottom: '0.5rem' }}>
                        Nodal Metastasis Staging (N-Stage)
                      </h4>
                      <ul style={{ listStyleType: 'square', paddingLeft: '1.25rem', display: 'flex', flexDirection: 'column', gap: '0.4rem', color: 'var(--hospital-text-secondary)' }}>
                        <li><strong>N0:</strong> No regional lymph node metastasis</li>
                        <li><strong>N1:</strong> Metastasis in ipsilateral peribronchial and/or hilar lymph nodes</li>
                        <li><strong>N2:</strong> Metastasis in ipsilateral mediastinal and/or subcarinal lymph nodes</li>
                        <li><strong>N3:</strong> Metastasis in contralateral mediastinal, contralateral hilar, or supraclavicular lymph nodes</li>
                      </ul>
                    </div>

                  </div>

                </div>
              </div>

            </div>
          )}

        </div>

      </div>

    </div>
  );
};

export default DashboardPage;

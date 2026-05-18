import React, { useState, useRef, useEffect } from 'react';
import { MdCloudUpload, MdInfoOutline, MdPsychology, MdPerson, MdSettings, MdTimeline } from 'react-icons/md';
import { FaPlay, FaTrashAlt, FaFolderOpen, FaClipboardList, FaCrosshairs } from 'react-icons/fa';

const UploadBox = ({ onAnalyzeCustomFile, activeCase, onClear }) => {
  const [dragActive, setDragActive] = useState(false);
  const [selectedFile, setSelectedFile] = useState(null);
  const [filePreview, setFilePreview] = useState(null);
  
  // Form states for clinical parameters input
  const [patientId, setPatientId] = useState('');
  const [patientName, setPatientName] = useState('');
  const [patientAge, setPatientAge] = useState(55);
  const [patientGender, setPatientGender] = useState('Male');
  const [smokerStatus, setSmokerStatus] = useState('Former (15 pack-years)');
  const [clinicalHistory, setClinicalHistory] = useState('Presented with dry cough and mild fatigue. Underwent standard chest CT scanning.');
  const [scanDate, setScanDate] = useState('');
  
  // AI Simulation configurations
  const [prediction, setPrediction] = useState('Malignant');
  const [stage, setStage] = useState('Stage I');
  const [confidence, setConfidence] = useState(92.4);
  const [noduleSize, setNoduleSize] = useState('1.6 cm');
  const [noduleLocation, setNoduleLocation] = useState('Right Upper Lobe (Subpleural)');
  
  // Click-to-place nodule coordinates on 400x400 canvas
  const [noduleX, setNoduleX] = useState(200);
  const [noduleY, setNoduleY] = useState(150);
  
  const fileInputRef = useRef(null);

  // Initialize ID & Date on mount or file select
  useEffect(() => {
    if (!patientId) {
      setPatientId(`PAT-${Math.floor(1000 + Math.random() * 9000)}`);
    }
    if (!scanDate) {
      setScanDate(new Date().toISOString().split('T')[0]);
    }
  }, [selectedFile]);

  // Adjust stages when prediction changes
  useEffect(() => {
    if (prediction === 'Normal') {
      setStage('No Stage');
      setNoduleSize('N/A');
      setNoduleLocation('N/A');
    } else if (prediction === 'Benign') {
      setStage('Benign Nodule');
      setNoduleSize('0.8 cm');
      setNoduleLocation('Left Lower Lobe (Subpleural)');
    } else if (prediction === 'Malignant') {
      setStage('Stage I');
      setNoduleSize('1.8 cm');
      setNoduleLocation('Right Upper Lobe (Subpleural)');
    }
  }, [prediction]);

  // Auto-fill findings standard radiological description
  const generateFindings = () => {
    if (prediction === 'Normal') {
      return 'Lungs are clear bilaterally. No focal consolidations, active infiltrates, pleural effusions, or suspicious nodular densities. Cardiomediastinal silhouette is within normal limits. Normal exam.';
    }
    if (prediction === 'Benign') {
      return `Small, smooth, well-demarcated nodule measuring ${noduleSize} in the ${noduleLocation}. No associated spiculation or pleural retraction. Characteristics are highly indicative of benign etiology (e.g. granuloma or hamartoma). Surveillance recommended.`;
    }
    return `Irregular, spiculative solid pulmonary nodule measuring ${noduleSize} located in the ${noduleLocation}. Pleural indentation and mild adjacent retraction noted. Findings are highly suspicious for primary malignant bronchogenic carcinoma, requiring urgent oncology consultation.`;
  };

  const handleDrag = (e) => {
    e.preventDefault();
    e.stopPropagation();
    if (e.type === "dragenter" || e.type === "dragover") {
      setDragActive(true);
    } else if (e.type === "dragleave") {
      setDragActive(false);
    }
  };

  const processFile = (file) => {
    if (file && file.type.startsWith('image/')) {
      setSelectedFile(file);
      const reader = new FileReader();
      reader.onload = (event) => {
        setFilePreview(event.target.result);
      };
      reader.readAsDataURL(file);
      
      // Auto-fill case details for quick testing
      const randomNames = ['John Carter', 'Linda Vance', 'David Miller', 'Clara Jenkins', 'Bruce Wayne', 'Diana Prince'];
      const randomName = randomNames[Math.floor(Math.random() * randomNames.length)];
      setPatientName(randomName);
      setPatientAge(Math.floor(40 + Math.random() * 40));
    } else {
      alert("Invalid format. Please upload JPG, PNG, or DICOM preview images.");
    }
  };

  const handleDrop = (e) => {
    e.preventDefault();
    e.stopPropagation();
    setDragActive(false);
    if (e.dataTransfer.files && e.dataTransfer.files[0]) {
      processFile(e.dataTransfer.files[0]);
    }
  };

  const handleChange = (e) => {
    e.preventDefault();
    if (e.target.files && e.target.files[0]) {
      processFile(e.target.files[0]);
    }
  };

  const handleUploadClick = () => {
    fileInputRef.current.click();
  };

  const handleImageClick = (e) => {
    if (prediction === 'Normal') return; // no nodule needed
    const rect = e.currentTarget.getBoundingClientRect();
    const clickX = e.clientX - rect.left;
    const clickY = e.clientY - rect.top;
    
    // Map click coordinates to 400x400 space
    const mappedX = Math.round((clickX / rect.width) * 400);
    const mappedY = Math.round((clickY / rect.height) * 400);
    
    setNoduleX(mappedX);
    setNoduleY(mappedY);
  };

  const handleAnalyze = () => {
    if (!selectedFile) {
      alert("Please upload a CT scan file first.");
      return;
    }
    if (!patientName.trim()) {
      alert("Please enter patient name.");
      return;
    }

    // Prepare custom scan details
    const customCase = {
      id: patientId,
      name: patientName,
      age: parseInt(patientAge),
      gender: patientGender,
      smoker: smokerStatus,
      history: clinicalHistory,
      scanDate: scanDate,
      type: prediction === 'Malignant' ? `Malignant_${stage.replace(' ', '')}` : prediction,
      prediction: prediction,
      confidence: parseFloat(confidence),
      stage: stage,
      noduleSize: noduleSize,
      noduleLocation: noduleLocation,
      findings: generateFindings(),
      noduleX: prediction === 'Normal' ? null : noduleX,
      noduleY: prediction === 'Normal' ? null : noduleY,
      noduleRadius: prediction === 'Normal' ? 0 : (prediction === 'Malignant' ? 15 : 8),
      intensity: prediction === 'Normal' ? 0 : (prediction === 'Malignant' ? 0.85 : 0.5),
      camHeatX: prediction === 'Normal' ? null : noduleX,
      camHeatY: prediction === 'Normal' ? null : noduleY,
      camHeatRadius: prediction === 'Normal' ? 0 : (prediction === 'Malignant' ? 28 : 16),
      customImageSrc: filePreview,
      status: prediction === 'Malignant' ? 'Tumor Board Review' : (prediction === 'Benign' ? 'Monitored' : 'Cleared')
    };

    onAnalyzeCustomFile(customCase);
  };

  const handleClearCustom = () => {
    setSelectedFile(null);
    setFilePreview(null);
    setPatientName('');
    setPatientId(`PAT-${Math.floor(1000 + Math.random() * 9000)}`);
    if (fileInputRef.current) fileInputRef.current.value = '';
    onClear();
  };

  // Preset Auto-fill helpers to easily test different cases
  const applyAutofill = (type) => {
    setSelectedFile(new File([""], "sample_slice.png", { type: "image/png" }));
    // Gorgeous default medical scan image placeholder (a synthetic dark axial scan diagram)
    setFilePreview("data:image/svg+xml;utf8,<svg xmlns='http://www.w3.org/2000/svg' width='400' height='400' viewBox='0 0 400 400'><rect width='100%' height='100%' fill='%2305070c'/><ellipse cx='200' cy='200' rx='170' ry='150' fill='none' stroke='%231e293b' stroke-width='4'/><path d='M150,80 C60,90 50,260 150,320 C160,290 160,170 150,80 Z' fill='%23090d16' stroke='%23334155' stroke-width='2'/><path d='M250,80 C340,90 350,260 250,320 C240,290 240,170 250,80 Z' fill='%23090d16' stroke='%23334155' stroke-width='2'/><circle cx='190' cy='210' r='35' fill='%231e293b'/></svg>");
    
    setPatientId(`PAT-${Math.floor(1000 + Math.random() * 9000)}`);
    setScanDate(new Date().toISOString().split('T')[0]);

    if (type === 'malignant') {
      setPatientName('Robert Jenkins');
      setPatientAge(62);
      setPatientGender('Male');
      setSmokerStatus('Former (30 pack-years)');
      setClinicalHistory('Chronic cough, moderate dyspnea for 2 months.');
      setPrediction('Malignant');
      setStage('Stage II');
      setConfidence(96.4);
      setNoduleSize('3.4 cm');
      setNoduleLocation('Right Upper Lobe (Hilar Proximity)');
      setNoduleX(180);
      setNoduleY(140);
    } else if (type === 'benign') {
      setPatientName('Eleanor Vance');
      setPatientAge(48);
      setPatientGender('Female');
      setSmokerStatus('Never Smoked');
      setClinicalHistory('Asymptomatic. Nodule found incidentally on routine pre-op chest X-ray.');
      setPrediction('Benign');
      setStage('Benign Nodule');
      setConfidence(89.2);
      setNoduleSize('0.8 cm');
      setNoduleLocation('Left Lower Lobe (Subpleural)');
      setNoduleX(320);
      setNoduleY(260);
    } else {
      setPatientName('Sarah Connor');
      setPatientAge(39);
      setPatientGender('Female');
      setSmokerStatus('Never Smoked');
      setClinicalHistory('Occupational health screening. Normal pulmonary function test.');
      setPrediction('Normal');
      setStage('No Stage');
      setConfidence(98.7);
      setNoduleSize('N/A');
      setNoduleLocation('N/A');
      setNoduleX(200);
      setNoduleY(200);
    }
  };

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
      
      {/* File Upload Box or Intake Form */}
      {!selectedFile ? (
        <div 
          className={`upload-container ${dragActive ? 'drag-active' : ''}`}
          onDragEnter={handleDrag}
          onDragOver={handleDrag}
          onDragLeave={handleDrag}
          onDrop={handleDrop}
          style={{ padding: '4rem 2rem' }}
        >
          <input 
            ref={fileInputRef}
            type="file" 
            style={{ display: 'none' }} 
            accept=".jpg,.jpeg,.png"
            onChange={handleChange}
          />

          <MdCloudUpload className="upload-icon" style={{ fontSize: '3.5rem', color: 'var(--hospital-primary-medium)' }} />
          <h4 className="upload-title" style={{ fontSize: '1.1rem', color: 'var(--hospital-text-main)' }}>Drag & Drop Chest CT Scan</h4>
          <p className="upload-subtitle" style={{ margin: '0.25rem 0 1.5rem 0' }}>Supports axial slices in high-resolution JPG or PNG format</p>
          
          <div style={{ display: 'flex', justifyContent: 'center', gap: '1rem' }}>
            <button className="upload-btn" onClick={handleUploadClick}>
              <FaFolderOpen /> Select Axial Image
            </button>
          </div>
          
          {/* Quick-test Intake Generators */}
          <div style={{ marginTop: '2.5rem', borderTop: '1px solid var(--hospital-border)', paddingTop: '1.5rem' }}>
            <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--hospital-text-muted)', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
              Prototyping Tools: Instant Intake Presets
            </span>
            <div style={{ display: 'flex', justifyContent: 'center', gap: '0.75rem', marginTop: '0.75rem' }}>
              <button onClick={() => applyAutofill('malignant')} className="control-btn" style={{ borderColor: 'var(--hospital-danger)', color: 'var(--hospital-danger)', backgroundColor: 'var(--hospital-danger-bg)' }}>
                + Malignant Case
              </button>
              <button onClick={() => applyAutofill('benign')} className="control-btn" style={{ borderColor: 'var(--hospital-warning)', color: 'var(--hospital-warning)', backgroundColor: 'var(--hospital-warning-bg)' }}>
                + Benign Case
              </button>
              <button onClick={() => applyAutofill('normal')} className="control-btn" style={{ borderColor: 'var(--hospital-success)', color: 'var(--hospital-success)', backgroundColor: 'var(--hospital-success-bg)' }}>
                + Normal Case
              </button>
            </div>
          </div>
        </div>
      ) : (
        <div style={{ display: 'flex', flexDirection: 'column', gap: '1.25rem' }}>
          
          {/* Diagnostic Parameters Intake Form */}
          <div style={{
            padding: '1.25rem',
            backgroundColor: 'var(--hospital-sidebar)',
            border: '1px solid var(--hospital-border)',
            borderRadius: 'var(--hospital-radius)',
            display: 'flex',
            flexDirection: 'column',
            gap: '1rem'
          }}>
            <h4 style={{ display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.9rem', color: 'var(--hospital-primary)', fontWeight: 700, borderBottom: '1px solid var(--hospital-border)', paddingBottom: '0.5rem' }}>
              <FaClipboardList /> Patient Intake & Radiological Config
            </h4>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '1rem' }}>
              
              {/* Left Form: Patient Demographics */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--hospital-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MdPerson /> Demographics
                </span>
                
                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>PATIENT ACCESSION ID</label>
                  <input type="text" value={patientId} onChange={(e) => setPatientId(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem', fontFamily: 'monospace' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>PATIENT FULL NAME</label>
                  <input type="text" value={patientName} onChange={(e) => setPatientName(e.target.value)} placeholder="e.g. John Doe" style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>AGE</label>
                    <input type="number" value={patientAge} onChange={(e) => setPatientAge(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>GENDER</label>
                    <select value={patientGender} onChange={(e) => setPatientGender(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }}>
                      <option value="Male">Male</option>
                      <option value="Female">Female</option>
                      <option value="Other">Other</option>
                    </select>
                  </div>
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>SMOKING HISTORY</label>
                  <input type="text" value={smokerStatus} onChange={(e) => setSmokerStatus(e.target.value)} placeholder="e.g. Never, Former (10 pack-years)" style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                </div>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>CLINICAL HISTORY / SYMPTOMS</label>
                  <textarea value={clinicalHistory} onChange={(e) => setClinicalHistory(e.target.value)} rows="2" style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem', resize: 'none' }} />
                </div>
              </div>

              {/* Right Form: AI Diagnostics simulation inputs */}
              <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
                <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--hospital-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.25rem' }}>
                  <MdSettings /> AI Diagnosis Simulator
                </span>

                <div>
                  <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>SCAN DATE</label>
                  <input type="date" value={scanDate} onChange={(e) => setScanDate(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1.2fr 1fr', gap: '0.5rem' }}>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>AI CLASSIFICATION</label>
                    <select value={prediction} onChange={(e) => setPrediction(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem', fontWeight: 700 }}>
                      <option value="Malignant">Malignant</option>
                      <option value="Benign">Benign</option>
                      <option value="Normal">Normal Lungs</option>
                    </select>
                  </div>
                  <div>
                    <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>PATHOLOGY STAGE</label>
                    {prediction === 'Malignant' ? (
                      <select value={stage} onChange={(e) => setStage(e.target.value)} style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }}>
                        <option value="Stage I">Stage I</option>
                        <option value="Stage II">Stage II</option>
                        <option value="Stage III">Stage III</option>
                      </select>
                    ) : (
                      <input type="text" value={stage} disabled style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem', backgroundColor: '#e2e8f0', color: '#64748b' }} />
                    )}
                  </div>
                </div>

                <div>
                  <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                    <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>AI CONFIDENCE</label>
                    <span style={{ fontSize: '0.7rem', fontWeight: 700, color: 'var(--hospital-primary-medium)' }}>{confidence}%</span>
                  </div>
                  <input type="range" min="50" max="99.9" step="0.1" value={confidence} onChange={(e) => setConfidence(parseFloat(e.target.value))} style={{ width: '100%', display: 'block', margin: '0.2rem 0' }} />
                </div>

                {prediction !== 'Normal' && (
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1.2fr', gap: '0.5rem' }}>
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>NODULE SIZE</label>
                      <input type="text" value={noduleSize} onChange={(e) => setNoduleSize(e.target.value)} placeholder="e.g. 1.8 cm" style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                    </div>
                    <div>
                      <label style={{ fontSize: '0.7rem', fontWeight: 600, color: 'var(--hospital-text-muted)' }}>ANATOMICAL POSITION</label>
                      <input type="text" value={noduleLocation} onChange={(e) => setNoduleLocation(e.target.value)} placeholder="e.g. Right Upper lobe" style={{ width: '100%', padding: '0.35rem', border: '1px solid var(--hospital-border)', borderRadius: '4px', fontSize: '0.8rem' }} />
                    </div>
                  </div>
                )}

                {/* Click-to-place coordinates placement display */}
                {prediction !== 'Normal' && (
                  <div style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '0.5rem',
                    padding: '0.5rem',
                    backgroundColor: 'var(--hospital-primary-light)',
                    border: '1px solid rgba(30,58,138,0.08)',
                    borderRadius: '4px',
                    fontSize: '0.7rem'
                  }}>
                    <FaCrosshairs style={{ color: 'var(--hospital-primary-medium)', flexShrink: 0 }} />
                    <span style={{ color: 'var(--hospital-text-secondary)' }}>
                      Nodule focus coordinates: <strong>X: {noduleX}, Y: {noduleY}</strong>. Click on scan to change.
                    </span>
                  </div>
                )}

              </div>

            </div>

            {/* Click to position nodule preview grid */}
            <div style={{
              display: 'flex',
              flexDirection: 'column',
              alignItems: 'center',
              gap: '0.5rem',
              borderTop: '1px solid var(--hospital-border)',
              paddingTop: '1rem',
              marginTop: '0.25rem'
            }}>
              <span style={{ fontSize: '0.75rem', fontWeight: 700, color: 'var(--hospital-text-secondary)', display: 'flex', alignItems: 'center', gap: '0.35rem' }}>
                <MdTimeline /> Chest Scan Preview & Click-to-Place Tumor Focus
              </span>
              
              <div 
                style={{
                  position: 'relative',
                  width: '180px',
                  height: '180px',
                  borderRadius: 'var(--hospital-radius-sm)',
                  border: '2px solid var(--hospital-border)',
                  overflow: 'hidden',
                  backgroundColor: '#000',
                  cursor: prediction === 'Normal' ? 'not-allowed' : 'crosshair',
                  boxShadow: '0 4px 6px rgba(0,0,0,0.1)'
                }}
                onClick={handleImageClick}
              >
                <img 
                  src={filePreview} 
                  alt="Preview" 
                  style={{ width: '100%', height: '100%', objectFit: 'contain', display: 'block', userSelect: 'none', pointerEvents: 'none' }} 
                />
                
                {/* Visual cursor indicating placed tumor */}
                {prediction !== 'Normal' && noduleX !== null && (
                  <div 
                    style={{
                      position: 'absolute',
                      left: `${(noduleX / 400) * 100}%`,
                      top: `${(noduleY / 400) * 100}%`,
                      width: '14px',
                      height: '14px',
                      borderRadius: '50%',
                      backgroundColor: prediction === 'Malignant' ? 'rgba(239, 68, 68, 0.8)' : 'rgba(234, 179, 8, 0.8)',
                      border: '2px solid white',
                      boxShadow: '0 0 8px 3px rgba(255,255,255,0.4)',
                      transform: 'translate(-50%, -50%)',
                      pointerEvents: 'none'
                    }}
                  />
                )}
              </div>
              
              {prediction !== 'Normal' ? (
                <span style={{ fontSize: '0.65rem', color: 'var(--hospital-text-muted)', fontStyle: 'italic' }}>
                  Click anywhere on the chest slice preview to place the target pulmonary nodule hotspot.
                </span>
              ) : (
                <span style={{ fontSize: '0.65rem', color: 'var(--hospital-success)', fontWeight: 600 }}>
                  Lungs clear. No focal nodular density simulated.
                </span>
              )}
            </div>

            {/* Action buttons */}
            <div style={{
              display: 'flex',
              justifyContent: 'flex-end',
              gap: '0.5rem',
              borderTop: '1px solid var(--hospital-border)',
              paddingTop: '1rem'
            }}>
              <button 
                onClick={handleAnalyze} 
                className="upload-btn" 
                style={{ backgroundColor: 'var(--hospital-accent)', fontWeight: 700 }}
              >
                <FaPlay size={10} /> Launch CAD AI Analysis
              </button>
              <button 
                onClick={handleClearCustom} 
                className="control-btn"
                style={{ color: 'var(--hospital-danger)', borderColor: 'rgba(225,29,72,0.2)', fontWeight: 600 }}
              >
                <FaTrashAlt size={10} /> Discard Intake
              </button>
            </div>

          </div>

          <div style={{
            display: 'flex',
            alignItems: 'center',
            gap: '0.5rem',
            padding: '0.75rem',
            backgroundColor: 'var(--hospital-primary-light)',
            borderRadius: 'var(--hospital-radius-sm)',
            fontSize: '0.75rem',
            color: 'var(--hospital-primary)'
          }}>
            <MdInfoOutline size={16} style={{ flexShrink: 0 }} />
            <span>Configured radiological parameters will be analyzed by the explainable convolution layers and compiled into the clinical archive.</span>
          </div>

        </div>
      )}

    </div>
  );
};

export default UploadBox;

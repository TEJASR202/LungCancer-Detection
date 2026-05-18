import React, { useRef, useEffect } from 'react';
import { FaPrint, FaRegFilePdf } from 'react-icons/fa';
import { MdCheckCircleOutline } from 'react-icons/md';

const ReportCard = ({ activeCase }) => {
  const thumbnailCanvasRef = useRef(null);

  useEffect(() => {
    if (!activeCase) return;
    const canvas = thumbnailCanvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    const w = canvas.width;
    const h = canvas.height;

    // Draw miniature lungs diagram on report
    ctx.fillStyle = '#0f172a';
    ctx.fillRect(0, 0, w, h);

    // Lungs outline
    ctx.fillStyle = '#1e293b';
    ctx.beginPath();
    ctx.ellipse(w * 0.3, h / 2, w * 0.22, h * 0.35, 0, 0, Math.PI * 2);
    ctx.ellipse(w * 0.7, h / 2, w * 0.22, h * 0.35, 0, 0, Math.PI * 2);
    ctx.fill();

    // Nodule highlight
    if (activeCase.noduleX !== null) {
      // Map larger coordinates to smaller thumbnail
      const thumbX = (activeCase.noduleX / 400) * w;
      const thumbY = (activeCase.noduleY / 400) * h;
      
      // Draw red spot
      ctx.fillStyle = activeCase.prediction === 'Malignant' ? '#ef4444' : '#eab308';
      ctx.beginPath();
      ctx.arc(thumbX, thumbY, 6, 0, Math.PI * 2);
      ctx.fill();

      // Overlay circle ring
      ctx.strokeStyle = '#ffffff';
      ctx.lineWidth = 1;
      ctx.beginPath();
      ctx.arc(thumbX, thumbY, 12, 0, Math.PI * 2);
      ctx.stroke();
    }
  }, [activeCase]);

  if (!activeCase) return null;

  const handlePrint = () => {
    window.print();
  };

  const isMalignant = activeCase.prediction === 'Malignant';
  const isBenign = activeCase.prediction === 'Benign';

  return (
    <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
      
      {/* Printable Report Sheet */}
      <div className="report-sheet">
        
        {/* Report Header Letterhead */}
        <div className="report-header">
          <div className="report-hospital-info">
            <span className="report-hospital-name">METROPOLITAN ONCOLOGY CENTRE</span>
            <span className="report-hospital-sub">Radiology & Thoracic Imaging Division</span>
            <span style={{ fontSize: '0.65rem', color: '#6b7280' }}>100 Medical Plaza, Suite 400 • Tel: (555) 019-9000</span>
          </div>
          <span className="report-title-badge">PACS DIAGNOSTIC REPORT</span>
        </div>

        {/* Patient Metadata Card Grid */}
        <div className="report-meta-grid">
          <div className="report-meta-item">
            <span className="report-meta-label">Patient Name</span>
            <span className="report-meta-value">{activeCase.name}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Patient ID</span>
            <span className="report-meta-value" style={{ fontFamily: 'monospace' }}>{activeCase.id}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Scan Date</span>
            <span className="report-meta-value">{activeCase.scanDate}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Age / Gender</span>
            <span className="report-meta-value">{activeCase.age} / {activeCase.gender}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Smoking History</span>
            <span className="report-meta-value">{activeCase.smoker}</span>
          </div>
          <div className="report-meta-item">
            <span className="report-meta-label">Referral Symptoms</span>
            <span className="report-meta-value">{activeCase.history}</span>
          </div>
        </div>

        {/* Diagnostic Staging Section */}
        <div className="report-section">
          <h4 className="report-section-title">AI Diagnostic Analysis Overview</h4>
          <div style={{
            display: 'grid',
            gridTemplateColumns: '3fr 1fr',
            gap: '1.5rem',
            alignItems: 'center'
          }}>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.4rem', fontSize: '0.85rem' }}>
              <div>
                <strong>Primary Classification:</strong>{' '}
                <span style={{
                  color: isMalignant ? 'var(--hospital-danger)' : (isBenign ? 'var(--hospital-warning)' : 'var(--hospital-success)'),
                  fontWeight: 700
                }}>
                  {activeCase.prediction.toUpperCase()}
                </span>
              </div>
              <div>
                <strong>Model Confidence Score:</strong>{' '}
                <span style={{ fontWeight: 700 }}>{activeCase.confidence}%</span>
              </div>
              <div>
                <strong>Pathological Progression Staging:</strong>{' '}
                <span style={{ fontWeight: 600 }}>{activeCase.stage}</span>
              </div>
              {activeCase.noduleSize !== 'N/A' && (
                <>
                  <div>
                    <strong>Primary Target Nodule Size:</strong> {activeCase.noduleSize}
                  </div>
                  <div>
                    <strong>Anatomical Positioning:</strong> {activeCase.noduleLocation}
                  </div>
                </>
              )}
            </div>
            
            {/* Visual Attachment preview */}
            <div style={{ display: 'flex', flexDirection: 'column', alignItems: 'center', gap: '0.25rem' }}>
              <canvas 
                ref={thumbnailCanvasRef} 
                width={100} 
                height={100} 
                style={{ 
                  borderRadius: '4px', 
                  border: '1px solid #d1d5db', 
                  backgroundColor: '#000',
                  display: 'block'
                }} 
              />
              <span style={{ fontSize: '0.6rem', color: '#6b7280', fontWeight: 600 }}>ROI PREVIEW</span>
            </div>
          </div>
        </div>

        {/* Findings Section */}
        <div className="report-section">
          <h4 className="report-section-title">Radiological Findings</h4>
          <p className="report-findings">{activeCase.findings}</p>
        </div>

        {/* Clinical Suggestions Section */}
        <div className="report-section" style={{ marginBottom: '2.5rem' }}>
          <h4 className="report-section-title">Clinical Recommendations</h4>
          <div style={{
            backgroundColor: '#f3f4f6',
            borderLeft: '4px solid #4b5563',
            padding: '1rem',
            borderRadius: '0 4px 4px 0',
            fontSize: '0.8rem',
            lineHeight: 1.45,
            color: '#374151'
          }}>
            - Proceed with tissue biopsy confirmation if indicated by oncology board.<br />
            - Compare CT volumetric slice coordinates with standard PACS archiving databases.<br />
            - Schedule multidisciplinary review (pulmonology, thoracic surgery, oncology).
          </div>
        </div>

        {/* Report Footer Signature Blocks */}
        <div className="report-signature">
          <div style={{ display: 'flex', flexDirection: 'column', gap: '0.15rem', fontSize: '0.7rem', color: '#4b5563' }}>
            <span><strong>PACS Accession Code:</strong> PAC-982-AXL</span>
            <span><strong>Report Integrity Hash:</strong> SHA256-8A3B91D...</span>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.25rem', color: 'var(--hospital-accent)', fontWeight: 600, marginTop: '0.25rem' }}>
              <MdCheckCircleOutline />
              <span>AI SECURE CERTIFIED</span>
            </div>
          </div>
          
          <div className="report-sign-line">
            <strong>Dr. Alex Carter, MD</strong>
            <div style={{ fontSize: '0.65rem', color: '#6b7280' }}>Chief Radiology Specialist</div>
          </div>
        </div>

      </div>

      {/* Control Actions buttons */}
      <div className="report-actions">
        <button 
          onClick={handlePrint}
          className="upload-btn" 
          style={{ backgroundColor: 'var(--hospital-primary)' }}
        >
          <FaPrint /> Print Report
        </button>
        <button 
          onClick={handlePrint}
          className="control-btn"
          style={{ backgroundColor: 'white' }}
        >
          <FaRegFilePdf /> Export PDF
        </button>
      </div>

    </div>
  );
};

export default ReportCard;

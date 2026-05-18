import React from 'react';
import { FaCheckCircle, FaExclamationTriangle, FaShieldAlt } from 'react-icons/fa';
import { STAGE_GUIDELINE } from '../services/clinicalGuidelines';
import ConfidenceMeter from './ConfidenceMeter';
import StageTimeline from './StageTimeline';

const PredictionCard = ({ activeCase }) => {
  if (!activeCase) return null;

  const isMalignant = activeCase.prediction === 'Malignant';
  const isBenign = activeCase.prediction === 'Benign';
  
  // Fetch guideline details
  let lookupKey = 'Normal';
  if (isMalignant) {
    if (activeCase.stage.includes('II')) {
      lookupKey = 'Malignant_Stage2';
    } else if (activeCase.stage.includes('III')) {
      lookupKey = 'Malignant_Stage3';
    } else {
      lookupKey = 'Malignant_Stage1';
    }
  } else if (isBenign) {
    lookupKey = 'Benign';
  }

  const guidelines = STAGE_GUIDELINE[lookupKey];

  const getBannerDetails = () => {
    if (isMalignant) {
      return {
        class: 'malignant',
        icon: <FaExclamationTriangle className="result-icon" />,
        title: 'Malignant Lesion Detected',
        desc: 'Deep learning neural network identified high-probability bronchogenic carcinoma characteristics.'
      };
    }
    if (isBenign) {
      return {
        class: 'benign',
        icon: <FaShieldAlt className="result-icon" />,
        title: 'Benign Pulmonary Nodule',
        desc: 'Focal nodular density detected with radiological features suggestive of non-malignant calcification.'
      };
    }
    return {
      class: 'normal',
      icon: <FaCheckCircle className="result-icon" />,
      title: 'Clear Pulmonary Fields',
      desc: 'No suspicious soft tissue masses, spidery pulmonary nodules, or pleural abnormalities found.'
    };
  };

  const banner = getBannerDetails();

  return (
    <div className="prediction-summary">
      
      {/* Dynamic Banner */}
      <div className={`result-banner ${banner.class}`}>
        {banner.icon}
        <div>
          <h3 className="result-title" style={{
            color: isMalignant ? 'var(--hospital-danger)' : (isBenign ? 'var(--hospital-warning)' : 'var(--hospital-success)')
          }}>
            {banner.title}
          </h3>
          <p className="result-desc">{banner.desc}</p>
        </div>
      </div>

      {/* Confidence Meter */}
      <ConfidenceMeter confidence={activeCase.confidence} prediction={activeCase.prediction} />

      {/* Anatomical Details */}
      <div style={{
        display: 'grid',
        gridTemplateColumns: '1fr 1fr',
        gap: '0.75rem',
        fontSize: '0.8rem'
      }}>
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'var(--hospital-primary-light)',
          border: '1px solid var(--hospital-border)',
          borderRadius: 'var(--hospital-radius-sm)'
        }}>
          <div style={{ color: 'var(--hospital-text-muted)', fontWeight: 600 }}>NODULE SIZE</div>
          <div style={{ color: 'var(--hospital-text-main)', fontSize: '0.95rem', fontWeight: 700, marginTop: '0.15rem' }}>
            {activeCase.noduleSize}
          </div>
        </div>
        <div style={{
          padding: '0.75rem',
          backgroundColor: 'var(--hospital-primary-light)',
          border: '1px solid var(--hospital-border)',
          borderRadius: 'var(--hospital-radius-sm)'
        }}>
          <div style={{ color: 'var(--hospital-text-muted)', fontWeight: 600 }}>NODULE LOCATION</div>
          <div style={{ color: 'var(--hospital-text-main)', fontSize: '0.85rem', fontWeight: 700, marginTop: '0.15rem' }}>
            {activeCase.noduleLocation}
          </div>
        </div>
      </div>

      {/* Findings Block */}
      <div style={{
        border: '1px solid var(--hospital-border)',
        borderRadius: 'var(--hospital-radius-sm)',
        padding: '1rem',
      }}>
        <h4 style={{ fontSize: '0.85rem', fontWeight: 700, color: 'var(--hospital-text-secondary)', marginBottom: '0.4rem' }}>
          Radiological Findings
        </h4>
        <p style={{ fontSize: '0.8rem', color: 'var(--hospital-text-secondary)', lineHeight: 1.5 }}>
          {activeCase.findings}
        </p>
      </div>

      {/* Staging Timeline */}
      <StageTimeline activeStage={activeCase.stage} prediction={activeCase.prediction} />

      {/* Clinical Action Guidelines */}
      <div className="guidance-box">
        <h4 className="guidance-title">
          Clinical Guidance & Recommended Actions
        </h4>
        <p style={{ fontSize: '0.8rem', color: 'var(--hospital-text-muted)', marginBottom: '0.75rem', lineHeight: 1.4 }}>
          {guidelines.guidance}
        </p>
        <ul className="guidance-list">
          {guidelines.actions.map((act, index) => (
            <li key={index} className="guidance-list-item">
              {act}
            </li>
          ))}
        </ul>
      </div>

    </div>
  );
};

export default PredictionCard;

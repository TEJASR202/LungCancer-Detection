import React from 'react';

const ConfidenceMeter = ({ confidence = 0, prediction = 'Normal' }) => {
  const getMeterClass = () => {
    if (prediction === 'Normal') return 'high'; // high is green/teal in normal case
    if (prediction === 'Benign') return 'medium'; // medium is orange/amber
    return 'high'; // Malignant high is crimson/gradient
  };

  const getMeterColor = () => {
    if (prediction === 'Normal') return 'var(--hospital-success)';
    if (prediction === 'Benign') return 'var(--hospital-warning)';
    return 'var(--hospital-danger)';
  };

  const fillClass = prediction === 'Normal' ? 'high' : (prediction === 'Benign' ? 'medium' : 'low');

  return (
    <div className="confidence-meter">
      <div className="confidence-header">
        <span style={{ color: 'var(--hospital-text-secondary)' }}>AI Prediction Confidence</span>
        <span style={{ color: getMeterColor(), fontWeight: 700, fontSize: '1rem' }}>
          {confidence}%
        </span>
      </div>
      
      <div className="confidence-bar-bg">
        <div 
          className={`confidence-bar-fill ${fillClass}`}
          style={{ width: `${confidence}%` }}
        ></div>
      </div>
      
      <div style={{
        display: 'flex',
        justifyContent: 'space-between',
        fontSize: '0.65rem',
        color: 'var(--hospital-text-light)',
        fontWeight: 600,
        marginTop: '0.15rem'
      }}>
        <span>0%</span>
        <span>50% (THRESHOLD)</span>
        <span>100%</span>
      </div>
    </div>
  );
};

export default ConfidenceMeter;

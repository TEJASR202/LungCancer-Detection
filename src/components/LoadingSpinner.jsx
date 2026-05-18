import React from 'react';

const LoadingSpinner = ({ message = 'Analyzing CT Scan slices...' }) => {
  return (
    <div className="spinner-box">
      <div className="spinner-grid">
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
        <div className="spinner-node"></div>
      </div>
      <p style={{
        fontSize: '0.85rem',
        fontWeight: 600,
        color: 'var(--hospital-text-secondary)',
        marginTop: '0.5rem',
        textAlign: 'center'
      }}>
        {message}
      </p>
    </div>
  );
};

export default LoadingSpinner;

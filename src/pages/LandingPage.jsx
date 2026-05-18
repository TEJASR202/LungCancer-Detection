import React from 'react';
import { FaLungs, FaPlay, FaRegCheckCircle, FaLaptopMedical, FaDna, FaShieldAlt } from 'react-icons/fa';
import { MdOutlineLibraryBooks, MdOutlineSystemUpdateAlt } from 'react-icons/md';

const LandingPage = ({ onGetStarted }) => {
  return (
    <div className="landing-container">
      


      {/* Hero Section */}
      <main className="landing-hero">
        
        {/* Left Side Info */}
        <div className="hero-content">
          <div className="hero-tagline">
            <FaRegCheckCircle /> Deep Learning Healthcare Assistant
          </div>
          <h1 className="hero-title">
            AI-Assisted <span>Lung Cancer</span> Detection & Diagnostics
          </h1>
          <p className="hero-subtitle">
            A medically calibrated CAD (Computer-Aided Detection) system built to assist radiologists in identifying, staging, and monitoring pulmonary nodules using advanced convolutional neural networks.
          </p>
          <button onClick={onGetStarted} className="hero-cta-btn">
            <FaPlay size={12} /> Enter Diagnostic Hub
          </button>
        </div>



      </main>

      {/* Key Features Section */}
      <section className="landing-key-features">
        <div className="section-head">
          <h2 className="section-title">Clinical Diagnostic Excellence</h2>
          <p className="section-desc">
            Engineered in coordination with radiological standards to deliver explainable, secure, and robust diagnostic recommendations.
          </p>
        </div>

        <div className="features-grid">
          
          <div className="feature-card">
            <div className="feature-icon-box">
              <FaLaptopMedical />
            </div>
            <h3 className="feature-card-title">Computer-Aided Staging</h3>
            <p className="feature-card-desc">
              Extracts features based on density, spiculation, and anatomical volume parameters to automatically suggest TNM stages.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box">
              <FaDna />
            </div>
            <h3 className="feature-card-title">Explainable AI (Grad-CAM)</h3>
            <p className="feature-card-desc">
              Visualizes neural network decision regions in real-time, highlighting critical nodules for verified surgical planning.
            </p>
          </div>

          <div className="feature-card">
            <div className="feature-icon-box">
              <FaShieldAlt />
            </div>
            <h3 className="feature-card-title">DICOM & PACS Friendly</h3>
            <p className="feature-card-desc">
              Integrates seamlessly into existing hospital database formats and radiology workstations for frictionless clinical deployment.
            </p>
          </div>

        </div>
      </section>

      {/* Trust and Medical Integrity Banner */}
      <section style={{
        backgroundColor: 'var(--hospital-primary-light)',
        borderTop: '1px solid var(--hospital-border)',
        borderBottom: '1px solid var(--hospital-border)',
        padding: '3rem 4rem',
        textAlign: 'center'
      }}>
        <div style={{ maxWidth: '800px', margin: '0 auto', display: 'flex', flexDirection: 'column', gap: '1rem' }}>
          <h3 style={{ color: 'var(--hospital-primary)', fontSize: '1.25rem' }}>Designed for Medical Professionals</h3>
          <p style={{ fontSize: '0.85rem', color: 'var(--hospital-text-secondary)', lineHeight: 1.6 }}>
            This system functions strictly as a decision-support aid. All AI classification probabilities, heatmap focus regions, and suggested stage profiles must be clinically reviewed and validated by a board-certified radiologist or oncology professional.
          </p>

        </div>
      </section>

      {/* Footer */}
      <footer style={{
        padding: '2rem 4rem',
        borderTop: '1px solid var(--hospital-border)',
        backgroundColor: 'white',
        display: 'flex',
        justifyContent: 'center',
        alignItems: 'center',
        fontSize: '0.75rem',
        color: 'var(--hospital-text-light)'
      }}>
        <span>© 2026. All rights reserved. Hospital Decision Support Systems.</span>
      </footer>

    </div>
  );
};

export default LandingPage;

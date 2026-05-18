import React from 'react';
import { FaUserCircle, FaNetworkWired } from 'react-icons/fa';

const Navbar = ({ activeTab }) => {
  const getBreadcrumb = () => {
    switch (activeTab) {
      case 'dashboard':
        return 'System Overview';
      case 'upload':
        return 'CT Scan AI-Assisted Analyzer';
      case 'history':
        return 'Patient Records & Diagnostic Archive';
      case 'guidelines':
        return 'Lung Cancer TNM Staging Guidelines';
      default:
        return 'Dashboard';
    }
  };

  return (
    <header className="navbar">
      <div className="navbar-title">
        <span className="navbar-title-light">System /</span> {getBreadcrumb()}
      </div>


    </header>
  );
};

export default Navbar;

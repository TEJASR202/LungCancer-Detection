import React from 'react';
import { 
  MdOutlineDashboard, 
  MdUploadFile, 
  MdHistory, 
  MdOutlineSettings, 
  MdOutlineLibraryBooks 
} from 'react-icons/md';
import { FaLungs, FaHeartbeat } from 'react-icons/fa';

const Sidebar = ({ activeTab, setActiveTab }) => {
  const menuItems = [
    { id: 'dashboard', label: 'Dashboard', icon: <MdOutlineDashboard size={20} /> },
    { id: 'upload', label: 'CT Scan Analyzer', icon: <MdUploadFile size={20} /> },
    { id: 'history', label: 'Patient History', icon: <MdHistory size={20} /> },
    { id: 'guidelines', label: 'Clinical Guidelines', icon: <MdOutlineLibraryBooks size={20} /> },
  ];

  return (
    <aside className="sidebar">


      <nav className="sidebar-menu">
        {menuItems.map((item) => (
          <button
            key={item.id}
            onClick={() => setActiveTab(item.id)}
            className={`sidebar-item ${activeTab === item.id ? 'active' : ''}`}
          >
            {item.icon}
            {item.label}
          </button>
        ))}
      </nav>


    </aside>
  );
};

export default Sidebar;

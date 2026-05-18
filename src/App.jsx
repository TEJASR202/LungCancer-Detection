import React, { useState } from 'react';
import LandingPage from './pages/LandingPage';
import DashboardPage from './pages/DashboardPage';
import './styles/App.css';

function App() {
  const [screen, setScreen] = useState('landing');

  return (
    <>
      {screen === 'landing' ? (
        <LandingPage onGetStarted={() => setScreen('dashboard')} />
      ) : (
        <DashboardPage />
      )}
    </>
  );
}

export default App;

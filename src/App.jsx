import React from 'react';
import { HashRouter, Routes, Route } from 'react-router-dom';
import { AppProvider, useApp } from './context/AppContext';
import Sidebar from './components/Sidebar';
import Header from './components/Header';
import AlertBanner from './components/AlertBanner';

import Dashboard from './pages/Dashboard';
import Lives from './pages/Lives';
import History from './pages/History';
import GameConnector from './pages/GameConnector';
import Goals from './pages/Goals';
import Settings from './pages/Settings';

const AppLayout = () => {
  const { state, dispatch } = useApp();
  const { notifications } = state;

  return (
    <div className="flex h-screen bg-[#0F0F1A] text-[#F1F5F9] font-sans overflow-hidden">
      <Sidebar />
      <div className="flex-1 flex flex-col min-w-0 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          <Routes>
            <Route path="/" element={<Dashboard />} />
            <Route path="/lives" element={<Lives />} />
            <Route path="/history" element={<History />} />
            <Route path="/games" element={<GameConnector />} />
            <Route path="/goals" element={<Goals />} />
            <Route path="/settings" element={<Settings />} />
          </Routes>
        </main>
      </div>
      
      {/* Notifications Overlay */}
      <div className="fixed bottom-4 right-4 z-50 flex flex-col gap-2">
        {notifications.map(notif => (
          <AlertBanner 
            key={notif.id} 
            type={notif.type} 
            message={notif.message} 
            onClose={() => dispatch({ type: 'REMOVE_NOTIFICATION', payload: notif.id })} 
          />
        ))}
      </div>
    </div>
  );
};

function App() {
  return (
    <AppProvider>
      <HashRouter>
        <AppLayout />
      </HashRouter>
    </AppProvider>
  );
}

export default App;

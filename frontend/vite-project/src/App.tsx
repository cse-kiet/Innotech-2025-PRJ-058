import { useState, useEffect } from 'react';
import { Header } from "./components/Header"; 
import { Dashboard } from './components/Dashboard';
import { ReportForm } from './components/ReportForm';
import { SocialMonitoring } from './components/SocialMonitoring';

function App() {
  const [activeTab, setActiveTab] = useState('dashboard');

  // Load tab from localStorage on first render
  useEffect(() => {
    const savedTab = localStorage.getItem('activeTab');
    if (savedTab) {
      setActiveTab(savedTab);
    }
  }, []);

  // Save tab whenever it changes
  useEffect(() => {
    localStorage.setItem('activeTab', activeTab);
  }, [activeTab]);

  const renderContent = () => {
    switch (activeTab) {
      case 'dashboard':
        return <Dashboard />;
      case 'report':
        return <ReportForm />;
      case 'social':
        return <SocialMonitoring />;
      default:
        return <Dashboard />;
    }
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <Header activeTab={activeTab} onTabChange={setActiveTab} />
      <main className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 pt-24 md:pt-20">
        {renderContent()}
      </main>
    </div>
  );
}

export default App;

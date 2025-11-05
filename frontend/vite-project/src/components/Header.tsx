import React, { useState } from 'react';
import { Waves, Shield, AlertTriangle, Menu, X } from 'lucide-react';

interface HeaderProps {
  activeTab: string;
  onTabChange: (tab: string) => void;
}

export const Header: React.FC<HeaderProps> = ({ activeTab, onTabChange }) => {
  const [open, setOpen] = useState(false); // CHANGED: added mobile menu state

  const tabs = [
    { id: 'dashboard', label: 'Dashboard', icon: Shield },
    { id: 'report', label: 'Submit Report', icon: AlertTriangle },
    { id: 'social', label: 'Social Monitoring', icon: Waves },
  ];

  return (
    <header className="bg-gradient-to-r from-blue-900 to-blue-700 text-white shadow-xl sticky top-0 z-50"> {/* CHANGED: sticky header */}
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between h-20">
          
          {/* Logo + Title */}
          <div className="flex items-center space-x-3">
            <div className="p-2 bg-blue-800 rounded-xl shadow-md">
              <Waves className="w-8 h-8 text-blue-200" />
            </div>
            <div>
              <h1 className="text-2xl font-extrabold tracking-wide">
                Taraangini
              </h1>
              <p className="text-xs text-blue-200 italic">
                Indian National Centre for Ocean Information Services
              </p>
            </div>
          </div>

          {/* Desktop nav (hidden on small screens) */}
          <nav className="hidden md:flex flex-nowrap space-x-2"> {/* CHANGED: hide on mobile, keep pill layout on md+ */}
            {tabs.map(({ id, label, icon: Icon }) => (
              <button
                key={id}
                onClick={() => { onTabChange(id); setOpen(false); }} /* close mobile if used */
                className={`flex items-center space-x-2 px-5 py-2.5 rounded-2xl font-medium transition-all duration-300 whitespace-nowrap ${
                  activeTab === id
                    ? 'bg-gradient-to-r from-blue-500 to-blue-400 text-white shadow-lg scale-105'
                    : 'text-blue-100 hover:bg-blue-800 hover:text-white'
                }`}
              >
                <Icon className="w-5 h-5" />
                <span>{label}</span>
              </button>
            ))}
          </nav>

          {/* Mobile menu button */}
          <div className="md:hidden flex items-center">
            <button
              onClick={() => setOpen((s) => !s)}
              aria-label={open ? 'Close menu' : 'Open menu'}
              aria-expanded={open}
              className="p-2 rounded-lg hover:bg-blue-800 focus:outline-none focus:ring-2 focus:ring-white focus:ring-offset-2"
            >
              {open ? <X className="w-6 h-6" /> : <Menu className="w-6 h-6" />}
            </button>
          </div>
        </div>
      </div>

      {/* Mobile panel - renders only on small screens */}
      {open && (
        <div className="md:hidden"> {/* CHANGED: mobile-only panel */}
          <div className="px-4 pb-4 pt-2 bg-gradient-to-r from-blue-900 to-blue-700 border-t border-blue-800">
            <div className="space-y-2">
              {tabs.map(({ id, label, icon: Icon }) => (
                <button
                  key={id}
                  onClick={() => { onTabChange(id); setOpen(false); }}
                  className={`w-full text-left flex items-center gap-3 px-4 py-3 rounded-lg transition-colors ${
                    activeTab === id ? 'bg-blue-800 text-white' : 'text-blue-100 hover:bg-blue-800/60'
                  }`}
                >
                  <Icon className="w-5 h-5" />
                  <span className="font-medium">{label}</span>
                </button>
              ))}
            </div>
          </div>
        </div>
      )}
    </header>
  );
};

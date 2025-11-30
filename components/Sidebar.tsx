
import React, { useState, useEffect } from 'react';
import { User, TripSavings } from '../types';

interface SidebarProps {
  isOpen: boolean;
  onClose: () => void;
  user: User | null;
  onSignIn: () => void;
  onSignOut: () => void;
  onQuickAction: (text: string) => void;
  savings: TripSavings;
  onUpdateSavings: (savings: TripSavings) => void;
}

const Sidebar: React.FC<SidebarProps> = ({ 
  isOpen, onClose, user, onSignIn, onSignOut, onQuickAction, savings, onUpdateSavings 
}) => {
  const [savingsInput, setSavingsInput] = useState('');
  const [currencyAmount, setCurrencyAmount] = useState('100');
  const [currencyFrom, setCurrencyFrom] = useState('USD');
  const [currencyTo, setCurrencyTo] = useState('EUR');
  const [weatherLoc, setWeatherLoc] = useState('');

  const handleAddSavings = () => {
    const amount = parseFloat(savingsInput);
    if (!isNaN(amount)) {
      onUpdateSavings({
        ...savings,
        current: savings.current + amount
      });
      setSavingsInput('');
    }
  };

  const progress = Math.min((savings.current / savings.goal) * 100, 100);

  return (
    <>
      {/* Backdrop for mobile */}
      {isOpen && (
        <div 
          className="fixed inset-0 bg-black/30 z-20 md:hidden"
          onClick={onClose}
        />
      )}

      {/* Sidebar Panel */}
      <div className={`fixed top-0 right-0 h-full w-80 bg-white dark:bg-slate-900 border-l border-slate-200 dark:border-slate-800 shadow-xl z-30 transform transition-transform duration-300 ease-in-out overflow-y-auto ${isOpen ? 'translate-x-0' : 'translate-x-full'}`}>
        
        {/* Header */}
        <div className="p-4 border-b border-slate-200 dark:border-slate-800 flex items-center justify-between sticky top-0 bg-white dark:bg-slate-900 z-10">
          <h2 className="font-bold text-slate-800 dark:text-slate-100">Travel Dashboard</h2>
          <button onClick={onClose} className="p-2 hover:bg-slate-100 dark:hover:bg-slate-800 rounded-full">
            <svg xmlns="http://www.w3.org/2000/svg" className="h-5 w-5 text-slate-500" viewBox="0 0 20 20" fill="currentColor">
              <path fillRule="evenodd" d="M4.293 4.293a1 1 0 011.414 0L10 8.586l4.293-4.293a1 1 0 111.414 1.414L11.414 10l4.293 4.293a1 1 0 01-1.414 1.414L10 11.414l-4.293 4.293a1 1 0 01-1.414-1.414L8.586 10 4.293 5.707a1 1 0 010-1.414z" clipRule="evenodd" />
            </svg>
          </button>
        </div>

        <div className="p-6 space-y-8">
          
          {/* User Profile Section */}
          <div className="space-y-4">
            {user ? (
              <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl flex items-center gap-3">
                 <div className="h-10 w-10 bg-indigo-600 rounded-full flex items-center justify-center text-white font-bold">
                   {user.name.charAt(0)}
                 </div>
                 <div className="flex-1 min-w-0">
                   <p className="text-sm font-semibold text-slate-900 dark:text-white truncate">{user.name}</p>
                   <p className="text-xs text-slate-500 dark:text-slate-400 truncate">{user.email}</p>
                 </div>
                 <button onClick={onSignOut} className="text-xs text-red-500 hover:underline">Sign Out</button>
              </div>
            ) : (
              <div className="text-center p-6 bg-indigo-50 dark:bg-slate-800 rounded-xl border border-indigo-100 dark:border-slate-700">
                <p className="text-sm text-slate-600 dark:text-slate-300 mb-3">Sign in to sync your trips</p>
                <button 
                  onClick={onSignIn}
                  className="w-full bg-indigo-600 hover:bg-indigo-700 text-white text-sm font-medium py-2 rounded-lg transition-colors"
                >
                  Sign In with Gmail
                </button>
              </div>
            )}
          </div>

          {/* Trip Savings Tracker */}
          <div>
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3 flex items-center gap-2">
              <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4" viewBox="0 0 20 20" fill="currentColor">
                <path d="M4 4a2 2 0 00-2 2v1h16V6a2 2 0 00-2-2H4z" />
                <path fillRule="evenodd" d="M18 9H2v5a2 2 0 002 2h12a2 2 0 002-2V9zM4 13a1 1 0 011-1h1a1 1 0 110 2H5a1 1 0 01-1-1zm5-1a1 1 0 100 2h1a1 1 0 100-2H9z" clipRule="evenodd" />
              </svg>
              Trip Savings
            </h3>
            <div className="bg-white dark:bg-slate-800 border border-slate-200 dark:border-slate-700 rounded-xl p-4 shadow-sm">
              <div className="flex justify-between text-sm mb-2">
                <span className="text-slate-500 dark:text-slate-400">Saved</span>
                <span className="font-bold text-slate-900 dark:text-white">${savings.current} / ${savings.goal}</span>
              </div>
              <div className="w-full bg-slate-100 dark:bg-slate-700 rounded-full h-2.5 mb-4">
                <div className="bg-green-500 h-2.5 rounded-full transition-all duration-500" style={{ width: `${progress}%` }}></div>
              </div>
              <div className="flex gap-2">
                <input 
                  type="number" 
                  value={savingsInput}
                  onChange={(e) => setSavingsInput(e.target.value)}
                  placeholder="Add amount..."
                  className="flex-1 text-sm border border-slate-300 dark:border-slate-600 rounded-lg px-3 py-1.5 bg-transparent text-slate-900 dark:text-white focus:ring-1 focus:ring-indigo-500 outline-none"
                />
                <button 
                  onClick={handleAddSavings}
                  disabled={!savingsInput}
                  className="bg-green-600 hover:bg-green-700 disabled:bg-green-300 text-white text-sm px-3 py-1.5 rounded-lg transition-colors"
                >
                  +
                </button>
              </div>
            </div>
          </div>

          {/* Tools Section */}
          <div className="space-y-6">
            <h3 className="text-sm font-bold text-slate-400 dark:text-slate-500 uppercase tracking-wider mb-3">Utilities</h3>
            
            {/* Currency Converter Widget */}
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
               <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase">Currency Converter</h4>
               <div className="flex gap-2 mb-2">
                 <input 
                    type="number" 
                    value={currencyAmount}
                    onChange={(e) => setCurrencyAmount(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                 />
                 <select 
                    value={currencyFrom}
                    onChange={(e) => setCurrencyFrom(e.target.value)}
                    className="w-1/2 p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                 >
                   {['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD'].map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
               </div>
               <div className="flex justify-center mb-2">
                  <svg xmlns="http://www.w3.org/2000/svg" className="h-4 w-4 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 14l-7 7m0 0l-7-7m7 7V3" />
                  </svg>
               </div>
               <div className="mb-3">
                 <select 
                    value={currencyTo}
                    onChange={(e) => setCurrencyTo(e.target.value)}
                    className="w-full p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
                 >
                   {['USD', 'EUR', 'GBP', 'JPY', 'AUD', 'CAD'].map(c => <option key={c} value={c}>{c}</option>)}
                 </select>
               </div>
               <button 
                 onClick={() => onQuickAction(`Convert ${currencyAmount} ${currencyFrom} to ${currencyTo}. Provide the current exchange rate and the total.`)}
                 className="w-full bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 text-xs font-semibold py-2 rounded-lg transition-colors"
               >
                 Calculate Rate
               </button>
            </div>

            {/* Weather Widget */}
            <div className="bg-slate-50 dark:bg-slate-800 p-4 rounded-xl border border-slate-200 dark:border-slate-700">
               <h4 className="text-xs font-semibold text-slate-500 dark:text-slate-400 mb-3 uppercase">Weather Check</h4>
               <input 
                  type="text" 
                  value={weatherLoc}
                  onChange={(e) => setWeatherLoc(e.target.value)}
                  placeholder="City (e.g., Paris)"
                  className="w-full mb-3 p-2 rounded-lg border border-slate-300 dark:border-slate-600 text-sm bg-white dark:bg-slate-900 text-slate-900 dark:text-white"
               />
               <div className="grid grid-cols-2 gap-2">
                 <button 
                    onClick={() => {
                        if(weatherLoc) onQuickAction(`What is the typical weather in ${weatherLoc} right now?`);
                    }}
                    className="bg-white dark:bg-slate-700 border border-slate-300 dark:border-slate-600 text-slate-700 dark:text-slate-200 hover:bg-slate-50 dark:hover:bg-slate-600 text-xs font-semibold py-2 rounded-lg transition-colors"
                 >
                   Forecast
                 </button>
                 <button 
                    onClick={() => {
                        if(weatherLoc) onQuickAction(`Are there any travel alerts, safety warnings, or health advisories for ${weatherLoc} currently?`);
                    }}
                    className="bg-red-50 dark:bg-red-900/20 border border-red-200 dark:border-red-800 text-red-700 dark:text-red-400 hover:bg-red-100 dark:hover:bg-red-900/30 text-xs font-semibold py-2 rounded-lg transition-colors"
                 >
                   Alerts
                 </button>
               </div>
            </div>

          </div>
        </div>
      </div>
    </>
  );
};

export default Sidebar;

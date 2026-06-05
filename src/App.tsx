/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import { BrowserRouter, Routes, Route, Link } from 'react-router-dom';
import Home from './pages/Home';
import Settings from './pages/Settings';
import Play from './pages/Play';
import { Gamepad2, Settings as SettingsIcon } from 'lucide-react';

export default function App() {
  return (
    <BrowserRouter>
      <div className="min-h-screen bg-[#0F172A] text-slate-100 font-sans selection:bg-indigo-900 selection:text-white flex flex-col">
        <header className="h-16 flex items-center justify-between px-4 sm:px-8 bg-slate-900/80 border-b border-slate-700/50 backdrop-blur-md sticky top-0 z-50 shrink-0">
          <div className="flex-1 w-full max-w-7xl mx-auto flex items-center justify-between">
            <Link to="/" className="flex items-center gap-3 hover:opacity-80 transition-opacity">
              <div className="w-10 h-10 bg-indigo-600 rounded-lg flex items-center justify-center shadow-lg shadow-indigo-500/20">
                <span className="text-xl font-bold italic text-white">MG</span>
              </div>
              <h1 className="text-xl font-semibold tracking-tight text-slate-200">MiniGeek <span className="text-indigo-400">RetroGames</span></h1>
            </Link>
            
            <nav>
              <Link 
                to="/settings" 
                className="flex items-center gap-2 px-3 py-1 bg-slate-800 rounded-full border border-slate-700 hover:bg-slate-700 transition-colors"
                title="Configurações"
              >
                <div className="w-2 h-2 rounded-full bg-green-400 animate-pulse"></div>
                <span className="text-xs font-mono text-slate-400 hidden sm:inline">FIREBASE SYNC: ACTIVE</span>
                <SettingsIcon className="w-4 h-4 ml-2 text-slate-400 sm:hidden" />
              </Link>
            </nav>
          </div>
        </header>

        <main className="flex-1 max-w-7xl w-full mx-auto p-4 sm:p-8 overflow-y-auto">
          <Routes>
            <Route path="/" element={<Home />} />
            <Route path="/settings" element={<Settings />} />
            <Route path="/play/:id" element={<Play />} />
          </Routes>
        </main>
      </div>
    </BrowserRouter>
  );
}

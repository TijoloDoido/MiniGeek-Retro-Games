import React, { useEffect, useState } from 'react';
import { collection, doc, getDoc, setDoc, deleteDoc, onSnapshot, updateDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { Lock, Plus, Save, Trash2, Edit2, X, Settings as SettingsIcon } from 'lucide-react';

export default function Settings() {
  const [isAuthenticated, setIsAuthenticated] = useState(false);
  const [passwordInput, setPasswordInput] = useState('');
  const [errorText, setErrorText] = useState('');
  const [storedPassword, setStoredPassword] = useState<string | null>(null);
  
  const [games, setGames] = useState<Game[]>([]);
  const [isEditingSettings, setIsEditingSettings] = useState(false);
  const [newSystemPassword, setNewSystemPassword] = useState('');

  // form state
  const [isAdding, setIsAdding] = useState(false);
  const [editingId, setEditingId] = useState<string | null>(null);
  
  const [formData, setFormData] = useState({ title: '', imageUrl: '', romUrl: '', core: 'snes' });

  useEffect(() => {
    // Escuta de configs
    const unsubSettings = onSnapshot(doc(db, 'settings', 'auth'), (docSnap) => {
      if (docSnap.exists()) {
        setStoredPassword(docSnap.data().password);
      } else {
        // Se não tem senha cadastrada, cadastra "admin" por padrão
        setDoc(doc(db, 'settings', 'auth'), { password: 'admin' });
      }
    });
    
    // Escuta de jogos
    const unsubGames = onSnapshot(collection(db, 'games'), (snapshot) => {
      setGames(snapshot.docs.map(d => ({ id: d.id, ...d.data() } as Game)));
    });

    return () => {
      unsubSettings();
      unsubGames();
    };
  }, []);

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (passwordInput === storedPassword) {
      setIsAuthenticated(true);
      setErrorText('');
    } else {
      setErrorText('Senha incorreta!');
    }
  };

  const handleChangePassword = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!newSystemPassword.trim()) return;
    try {
      await updateDoc(doc(db, 'settings', 'auth'), { password: newSystemPassword.trim() });
      setNewSystemPassword('');
      setIsEditingSettings(false);
    } catch (e) {
      console.error(e);
    }
  };

  const handleSaveGame = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!formData.title || !formData.romUrl) return;

    if (editingId) {
      await updateDoc(doc(db, 'games', editingId), formData);
    } else {
      const newRef = doc(collection(db, 'games'));
      await setDoc(newRef, formData);
    }
    
    setEditingId(null);
    setIsAdding(false);
    setFormData({ title: '', imageUrl: '', romUrl: '', core: 'snes' });
  };

  const handleDelete = async (id: string) => {
    try {
      await deleteDoc(doc(db, 'games', id));
    } catch (e) {
      console.error("Failed to delete game", e);
    }
  };

  const startEdit = (game: Game) => {
    setEditingId(game.id);
    setFormData({ title: game.title, imageUrl: game.imageUrl, romUrl: game.romUrl, core: game.core || 'snes' });
    setIsAdding(true);
    window.scrollTo({ top: 0, behavior: 'smooth' });
  };

  if (!isAuthenticated) {
    return (
      <div className="max-w-md mx-auto mt-20 p-8 bg-slate-900 border border-slate-700 rounded-2xl shadow-2xl animate-in fade-in zoom-in-95">
        <div className="flex flex-col items-center gap-4 text-center mb-8">
          <div className="bg-indigo-600/20 p-4 rounded-xl">
            <Lock className="w-8 h-8 text-indigo-500" />
          </div>
          <div>
            <h2 className="text-xl font-bold text-slate-200">System Access</h2>
            <p className="text-slate-400 text-sm mt-1">Authenticate to configure MiniGeek RetroGames.</p>
            {storedPassword === 'admin' && <p className="text-xs text-slate-500 mt-2 italic">Dica: A senha padrão inicial é "admin"</p>}
          </div>
        </div>

        <form onSubmit={handleLogin} className="space-y-4">
          <div>
            <input 
              type="password"
              placeholder="System Password"
              autoFocus
              className="w-full bg-slate-800 border border-slate-700 rounded-lg px-4 py-3 text-sm text-slate-300 focus:outline-none focus:border-indigo-500 transition-all font-mono"
              value={passwordInput}
              onChange={e => setPasswordInput(e.target.value)}
            />
          </div>
          {errorText && <p className="text-red-400 text-xs font-mono">{errorText}</p>}
          <button type="submit" className="w-full py-3 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold transition-colors">
            Access Panel
          </button>
        </form>
      </div>
    );
  }

  return (
    <div className="max-w-4xl mx-auto space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-3xl font-bold tracking-tight text-slate-200">Configuration Panel</h2>
        <button 
          onClick={() => setIsAuthenticated(false)}
          className="text-slate-400 hover:text-white transition-colors text-sm font-bold px-4 py-2 bg-slate-900 border border-slate-700 rounded-lg"
        >
          Logout
        </button>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
        
        {/* Painel Esquerdo */}
        <div className="space-y-6 md:col-span-1">
          <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
            <h3 className="font-bold text-slate-200 flex items-center gap-2 mb-4">
              <SettingsIcon className="w-5 h-5 text-indigo-400" />
              Security
            </h3>
            
            {isEditingSettings ? (
              <form onSubmit={handleChangePassword} className="space-y-3">
                <input
                  type="text"
                  placeholder="New Password"
                  className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500 transition-colors"
                  value={newSystemPassword}
                  onChange={e => setNewSystemPassword(e.target.value)}
                />
                <div className="flex gap-2">
                  <button type="submit" className="flex-1 py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-xs font-bold transition-colors">Save</button>
                  <button type="button" onClick={() => setIsEditingSettings(false)} className="flex-1 py-2 bg-slate-800 hover:bg-slate-700 rounded-lg text-xs font-bold text-slate-400 transition-colors">Cancel</button>
                </div>
              </form>
            ) : (
              <button 
                onClick={() => setIsEditingSettings(true)}
                className="w-full py-2 bg-slate-800 hover:bg-slate-700 border border-slate-700 rounded-lg text-sm font-bold text-slate-400 transition-colors"
              >
                Change Password
              </button>
            )}
          </div>
        </div>

        {/* Painel Direito (Jogos) */}
        <div className="space-y-6 md:col-span-2">
          
          {isAdding ? (
            <div className="bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl relative overflow-hidden">
               <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-indigo-500 to-purple-600" />
               <div className="flex items-center justify-between mb-6">
                  <h3 className="font-bold text-slate-200">{editingId ? 'Edit Game' : 'Add New Game'}</h3>
                  <button onClick={() => { setIsAdding(false); setEditingId(null); setFormData({ title:'', imageUrl:'', romUrl:'', core:'snes' }) }} className="p-1 bg-red-500/10 hover:bg-red-500/20 text-red-500 rounded-md transition-colors">
                    <X className="w-4 h-4" />
                  </button>
               </div>
               
               <form onSubmit={handleSaveGame} className="space-y-4">
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Application Title</label>
                    <input required type="text" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" placeholder="Super Mario World" />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">Image URL (Box Art)</label>
                    <input type="url" value={formData.imageUrl} onChange={e => setFormData({...formData, imageUrl: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" placeholder="https://..." />
                  </div>
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">ROM URL (.zip, .7z, .sfc)</label>
                    <input required type="url" value={formData.romUrl} onChange={e => setFormData({...formData, romUrl: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500" placeholder="https://..." />
                  </div>
                  
                  <div>
                    <label className="text-[10px] font-bold text-slate-500 uppercase block mb-1">System Core</label>
                    <select value={formData.core} onChange={e => setFormData({...formData, core: e.target.value})} className="w-full bg-slate-800 border border-slate-700 rounded-lg px-3 py-2 text-sm text-slate-300 focus:outline-none focus:border-indigo-500">
                      <option value="snes">Super Nintendo (SNES)</option>
                      <option value="nes">Nintendo (NES)</option>
                      <option value="gba">Game Boy Advance (GBA)</option>
                      <option value="gb">Game Boy / Color (GB/GBC)</option>
                      <option value="n64">Nintendo 64 (N64)</option>
                      <option value="segaMD">Sega Mega Drive / Genesis</option>
                      <option value="psx">PlayStation 1 (PSX)</option>
                    </select>
                  </div>
                  
                  <div className="pt-4 flex flex-col gap-2">
                    <button type="submit" className="w-full py-2 bg-indigo-600 hover:bg-indigo-500 rounded-lg text-sm font-bold flex items-center justify-center gap-2 transition-colors">
                      <Save className="w-4 h-4" /> Save to Database
                    </button>
                  </div>
               </form>
            </div>
          ) : (
            <div className="flex items-center justify-between bg-slate-900 border border-slate-700 rounded-2xl p-6 shadow-xl">
               <div>
                  <h3 className="text-xs font-bold text-slate-500 uppercase tracking-widest mb-1">Game Catalog</h3>
                  <p className="text-sm font-bold text-slate-300">{games.length} registered entries</p>
               </div>
               <button 
                  onClick={() => setIsAdding(true)}
                  className="bg-indigo-600 hover:bg-indigo-500 text-white px-4 py-2 rounded-lg font-bold text-sm flex items-center gap-2 transition-colors"
                >
                  <Plus className="w-4 h-4" /> Add Game
               </button>
            </div>
          )}

          <div className="space-y-3">
             {games.map(game => (
               <div key={game.id} className="bg-slate-900/50 border border-slate-800 rounded-xl p-3 flex items-center gap-4 hover:bg-slate-800 transition-colors">
                  {game.imageUrl ? (
                    <img src={game.imageUrl} className="w-16 h-12 rounded object-contain bg-black shadow" />
                  ) : (
                    <div className="w-16 h-12 rounded bg-slate-800 flex items-center justify-center text-[10px] font-bold text-slate-500 uppercase text-center leading-none">No<br/>Art</div>
                  )}
                  <div className="flex-1 min-w-0">
                    <h4 className="font-bold text-sm text-slate-200 truncate">{game.title}</h4>
                    <p className="text-xs text-slate-500 font-mono truncate">{game.romUrl}</p>
                  </div>
                  <div className="flex items-center gap-2">
                    <button onClick={() => startEdit(game)} className="p-2 text-slate-400 hover:text-indigo-400 hover:bg-indigo-500/10 rounded-lg transition-colors">
                      <Edit2 className="w-4 h-4" />
                    </button>
                    <button onClick={() => handleDelete(game.id)} className="p-2 text-slate-400 hover:text-red-500 hover:bg-red-500/10 rounded-lg transition-colors">
                      <Trash2 className="w-4 h-4" />
                    </button>
                  </div>
               </div>
             ))}
          </div>

        </div>
      </div>
    </div>
  );
}

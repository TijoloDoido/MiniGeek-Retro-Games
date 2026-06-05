import { useEffect, useState } from 'react';
import { collection, onSnapshot } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { Link } from 'react-router-dom';
import { Play } from 'lucide-react';

export default function Home() {
  const [games, setGames] = useState<Game[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const unsub = onSnapshot(collection(db, 'games'), (snapshot) => {
      const data = snapshot.docs.map(doc => ({ id: doc.id, ...doc.data() } as Game));
      setGames(data);
      setLoading(false);
    }, (error) => {
      console.error(error);
    });
    return () => unsub();
  }, []);

  return (
    <div className="space-y-8 animate-in fade-in duration-500">
      <div className="flex items-center justify-between">
        <h2 className="text-sm font-bold text-slate-500 uppercase tracking-widest">My Library</h2>
      </div>

      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-6">
          {[1,2,3,4].map(i => (
            <div key={i} className="aspect-[4/3] bg-slate-800/50 rounded-2xl animate-pulse border border-slate-800" />
          ))}
        </div>
      ) : games.length === 0 ? (
        <div className="text-center py-20 bg-slate-800/20 rounded-3xl border border-slate-700/50">
          <p className="text-slate-400">Nenhum jogo cadastrado ainda.</p>
          <Link to="/settings" className="text-indigo-400 hover:text-indigo-300 mt-2 block font-medium">
            Adicionar na aba de Configurações
          </Link>
        </div>
      ) : (
        <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
          {games.map(game => (
            <Link 
              key={game.id} 
              to={`/play/${game.id}`}
              className="group relative flex flex-col gap-3"
            >
              <div className="relative aspect-[4/3] rounded-2xl overflow-hidden bg-slate-800 border border-slate-700 transition-all duration-300 group-hover:-translate-y-1 group-hover:shadow-2xl group-hover:shadow-indigo-500/20 group-hover:border-indigo-500/30">
                {game.imageUrl ? (
                  <img src={game.imageUrl} alt={game.title} className="w-full h-full object-contain bg-black opacity-90 group-hover:opacity-100 transition-opacity" />
                ) : (
                  <div className="w-full h-full flex flex-col items-center justify-center text-slate-500 font-bold bg-gradient-to-br from-slate-700 to-slate-800 text-xs tracking-widest uppercase">
                    No Art
                  </div>
                )}
                
                <div className="absolute inset-0 bg-slate-900/60 opacity-0 group-hover:opacity-100 transition-opacity flex items-center justify-center backdrop-blur-sm">
                  <div className="bg-indigo-600 text-white p-4 rounded-xl transform scale-50 group-hover:scale-100 transition-all duration-300 shadow-xl shadow-indigo-500/30">
                    <Play className="w-6 h-6 fill-white" />
                  </div>
                </div>
              </div>
              <div>
                <h3 className="font-bold text-slate-300 text-sm truncate px-1 group-hover:text-indigo-300 transition-colors">{game.title}</h3>
                <div className="text-xs text-slate-500 italic font-serif px-1 mt-0.5">{game.core ? game.core.toUpperCase() : 'SNES'} ROM</div>
              </div>
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

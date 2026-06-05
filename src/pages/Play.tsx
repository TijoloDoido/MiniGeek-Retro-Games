import { useEffect, useState } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2 } from 'lucide-react';

export default function Play() {
  const { id } = useParams<{ id: string }>();
  const [game, setGame] = useState<Game | null>(null);
  const [error, setError] = useState('');

  useEffect(() => {
    if (!id) return;
    getDoc(doc(db, 'games', id)).then(docSnap => {
      if (docSnap.exists()) {
        setGame({ id: docSnap.id, ...docSnap.data() } as Game);
      } else {
        setError('Jogo não encontrado');
      }
    }).catch(err => {
      setError(err.message);
    });
  }, [id]);

  const coreToExt: Record<string, string> = {
    'snes': 'sfc',
    'nes': 'nes',
    'gba': 'gba',
    'gb': 'gb',
    'n64': 'z64',
    'segaMD': 'md',
    'psx': 'iso'
  };
  const coreToEjs: Record<string, string> = {
    'snes': 'snes9x',
    'nes': 'fceumm',
    'gba': 'mgba',
    'gb': 'gambatte',
    'n64': 'mupen64plus_next',
    'segaMD': 'genesis_plus_gx',
    'psx': 'pcsx_rearmed'
  };

  if (error) {
    return (
      <div className="text-center py-20">
        <p className="text-red-400">{error}</p>
        <Link to="/" className="text-purple-400 mt-4 block">Voltar</Link>
      </div>
    );
  }

  if (!game) {
    return (
      <div className="flex items-center justify-center py-40">
        <Loader2 className="w-8 h-8 text-purple-500 animate-spin" />
      </div>
    );
  }

  const c = game.core || 'snes';
  const ext = coreToExt[c] || 'sfc';
  const gameUrl = `/api/rom/game.${ext}?url=${encodeURIComponent(game.romUrl)}`;
  
  const srcDoc = `
<!DOCTYPE html>
<html>
<head>
    <meta charset="utf-8">
    <title>Emulator</title>
    <style>
        body, html { margin: 0; padding: 0; width: 100%; height: 100%; background-color: black; overflow: hidden; }
        #game { width: 100%; height: 100%; }
    </style>
</head>
<body>
    <div id="game"></div>
    <script>
        var EJS_player = '#game';
        var EJS_gameUrl = '${gameUrl}';
        var EJS_core = '${coreToEjs[c] || 'snes9x'}';
        var EJS_pathtodata = 'https://cdn.emulatorjs.org/stable/data/';
        var EJS_virtualGamepad = 'joystick';
        var EJS_adUrl = '';

        // Monkey patch navigation WakeLock to prevent errors in iframe
        if (navigator.wakeLock) {
            const originalRequest = navigator.wakeLock.request.bind(navigator.wakeLock);
            navigator.wakeLock.request = async (type) => {
                try {
                return await originalRequest(type);
                } catch (e) {
                console.warn('WakeLock ignored:', e);
                return { release: async () => {} };
                }
            };
        } else {
            navigator.wakeLock = {
                request: async () => ({ release: async () => {} })
            };
        }
    </script>
    <script src="https://cdn.emulatorjs.org/stable/data/loader.js"></script>
</body>
</html>
  `;

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/50 to-transparent animate-in fade-in duration-500 -m-4 sm:-m-8 p-4 sm:p-8">
      <div className="w-full max-w-4xl flex flex-col items-center">
        <Link to="/" className="self-start flex items-center gap-2 text-slate-400 hover:text-slate-200 mb-6 transition-colors text-sm font-bold tracking-widest uppercase">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        
        <div className="relative group w-full flex justify-center">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 max-w-[800px]"></div>
          <div className="relative bg-black w-full max-w-[800px] aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border border-slate-800">
            <iframe srcDoc={srcDoc} className="w-full h-full bg-black border-none" allowFullScreen allow="autoplay; fullscreen; gamepad"></iframe>
          </div>
        </div>

        <div className="mt-8 flex gap-8">
          <div className="text-center">
             <div className="text-xs text-slate-500 uppercase tracking-widest mb-1 font-bold">Current Game</div>
             <div className="text-lg font-bold text-white max-w-[300px] truncate">{game.title}</div>
          </div>
          <div className="w-px h-10 bg-slate-800"></div>
          <div className="text-center">
             <div className="text-xs text-slate-500 uppercase tracking-widest mb-1 font-bold">Status</div>
             <div className="text-lg font-mono text-green-400">ONLINE</div>
          </div>
        </div>

        <p className="text-xs text-slate-500 mt-12 text-center max-w-md italic pb-8">
          Pode demorar alguns segundos para que o arquivo seja baixado e extraído remotamente pelo servidor na primeira viagem.
        </p>
      </div>
    </div>
  );
}

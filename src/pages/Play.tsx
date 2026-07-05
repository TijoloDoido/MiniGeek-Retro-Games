import { useEffect, useState, useRef } from 'react';
import { doc, getDoc } from 'firebase/firestore';
import { db } from '../lib/firebase';
import { Game } from '../types';
import { useParams, Link } from 'react-router-dom';
import { ArrowLeft, Loader2, Volume2, VolumeX } from 'lucide-react';

export default function Play() {
  const { id } = useParams<{ id: string }>();
  const [game, setGame] = useState<Game | null>(null);
  const [error, setError] = useState('');
  const [isMuted, setIsMuted] = useState(false);
  const iframeRef = useRef<HTMLIFrameElement>(null);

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

  const toggleMute = () => {
    const nextMuted = !isMuted;
    setIsMuted(nextMuted);
    if (iframeRef.current && iframeRef.current.contentWindow) {
      const ejs = (iframeRef.current.contentWindow as any).EJS_emulator;
      if (ejs) {
        if (nextMuted) {
          ejs.setVolume(0);
        } else {
          ejs.setVolume(0.5); // Default volume
        }
      }
    }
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
  const iframeSrc = `/emulator.html?core=${coreToEjs[c] || 'snes9x'}&gameUrl=${encodeURIComponent(game.romUrl)}`;

  return (
    <div className="flex-1 flex flex-col items-center justify-center min-h-[calc(100vh-8rem)] bg-[radial-gradient(circle_at_center,_var(--tw-gradient-stops))] from-slate-800/50 to-transparent animate-in fade-in duration-500 -m-4 sm:-m-8 p-4 sm:p-8">
      <div className="w-full max-w-4xl flex flex-col items-center">
        <Link to="/" className="self-start flex items-center gap-2 text-slate-400 hover:text-slate-200 mb-6 transition-colors text-sm font-bold tracking-widest uppercase">
          <ArrowLeft className="w-4 h-4" /> Voltar
        </Link>
        
        <div className="relative group w-full flex justify-center">
          <div className="absolute -inset-1 bg-gradient-to-r from-indigo-500 to-purple-600 rounded-2xl blur opacity-25 group-hover:opacity-50 transition duration-1000 max-w-[800px]"></div>
          <div className="relative bg-black w-full max-w-[800px] h-[75vh] md:h-auto md:aspect-[4/3] rounded-xl overflow-hidden shadow-2xl border border-slate-800">
            <iframe ref={iframeRef} src={iframeSrc} className="w-full h-full bg-black border-none" allowFullScreen allow="autoplay; fullscreen; gamepad"></iframe>
          </div>
        </div>

        <div className="mt-8 w-full max-w-[800px] flex flex-col md:flex-row items-center justify-between gap-6 bg-slate-900/50 p-6 rounded-xl border border-slate-800/50">
          <div className="flex items-center gap-6">
            <div className="text-center md:text-left">
               <div className="text-xs text-slate-500 uppercase tracking-widest mb-1 font-bold">Current Game</div>
               <div className="text-lg font-bold text-white max-w-[200px] sm:max-w-[300px] truncate">{game.title}</div>
            </div>
            <div className="w-px h-10 bg-slate-800 hidden md:block"></div>
            <div className="text-center md:text-left hidden md:block">
               <div className="text-xs text-slate-500 uppercase tracking-widest mb-1 font-bold">Status</div>
               <div className="text-lg font-mono text-green-400">ONLINE</div>
            </div>
          </div>
          
          <button 
            onClick={toggleMute}
            className={`flex items-center gap-2 px-6 py-3 rounded-lg font-medium transition-all ${isMuted ? 'bg-red-500/20 text-red-400 hover:bg-red-500/30 border border-red-500/30' : 'bg-slate-800 text-slate-300 hover:bg-slate-700 hover:text-white border border-slate-700'}`}
          >
            {isMuted ? <VolumeX className="w-5 h-5" /> : <Volume2 className="w-5 h-5" />}
            <span>{isMuted ? 'Áudio Desabilitado' : 'Desabilitar Áudio'}</span>
          </button>
        </div>
        <p className="text-xs text-slate-500 mt-8 text-center max-w-lg italic pb-8">
          Nota sobre performance: Se o jogo estiver lento no mobile, tente desabilitar o áudio. Nos consoles retrô, não é possível separar a "música de fundo" dos "efeitos sonoros", portanto todo o som será desligado para poupar processamento.
        </p>
      </div>
    </div>
  );
}

import { Link } from 'react-router-dom';
import { Home, Film } from 'lucide-react';

export function NotFoundPage() {
  return (
    <div className="flex min-h-screen items-center justify-center bg-[radial-gradient(circle_at_top,_rgba(229,9,20,0.22),_transparent_35%),#141414] px-4 text-white">
      <div className="max-w-xl rounded-[32px] border border-white/10 bg-black/55 p-10 text-center shadow-[0_20px_80px_rgba(0,0,0,0.45)] backdrop-blur-xl">
        <div className="mx-auto flex h-16 w-16 items-center justify-center rounded-full bg-[#e50914]/20 text-[#e50914]">
          <Film size={28} />
        </div>
        <h1 className="mt-6 text-5xl font-semibold">404</h1>
        <p className="mt-4 text-lg leading-8 text-[#b3b3b3]">The page you’re looking for isn’t available. It may have moved or never existed.</p>
        <Link to="/" className="mt-8 inline-flex items-center gap-2 rounded-full bg-[#e50914] px-5 py-3 font-semibold text-white transition hover:bg-[#f40612]">
          <Home size={16} />
          Back to Home
        </Link>
      </div>
    </div>
  );
}

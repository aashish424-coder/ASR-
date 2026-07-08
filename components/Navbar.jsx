import { AnimatePresence, motion } from 'framer-motion';
import { Bell, Menu, Search, X } from 'lucide-react';
import { useEffect, useState } from 'react';
import { Link, NavLink, useNavigate, useSearchParams } from 'react-router-dom';
import { useAuth } from '../hooks/useAuth';

const links = [
  { to: '/', label: 'Home' },
  { to: '/tv', label: 'TV Shows' },
  { to: '/movies', label: 'Movies' },
  { to: '/new', label: 'New & Popular' },
  { to: '/my-list', label: 'My List' },
];

export function Navbar() {
  const { user, isAuthenticated, logout } = useAuth();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const [scrolled, setScrolled] = useState(false);
  const [mobileOpen, setMobileOpen] = useState(false);
  const [searchOpen, setSearchOpen] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [notificationsOpen, setNotificationsOpen] = useState(false);
  const [profileOpen, setProfileOpen] = useState(false);

  const avatarLetter = (user?.username || user?.email || 'U').charAt(0).toUpperCase();

  const handleSearchSubmit = (e) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      navigate(`/search?q=${encodeURIComponent(searchQuery.trim())}`);
      setSearchOpen(false);
    }
  };

  useEffect(() => {
    const q = searchParams.get('q');
    if (q) {
      // Use requestAnimationFrame to avoid synchronous setState in effect
      const raf = requestAnimationFrame(() => setSearchQuery(q));
      return () => cancelAnimationFrame(raf);
    }
  }, [searchParams]);

  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 24);
    onScroll();
    window.addEventListener('scroll', onScroll);
    return () => window.removeEventListener('scroll', onScroll);
  }, []);

  return (
    <header className={`sticky top-0 z-50 border-b border-white/10 transition-all duration-300 ${scrolled ? 'bg-black/85 shadow-[var(--shadow-lg)] backdrop-blur-xl' : 'bg-black/20 backdrop-blur-sm'}`}>
      <nav className="mx-auto flex max-w-7xl flex-col gap-3 px-4 py-3 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between gap-3">
          <div className="flex items-center gap-4">
            <Link to="/" className="flex items-center gap-2">
              <img src="/logo.png" alt="ASR+ Logo" className="h-14 w-auto object-contain drop-shadow-md" />
            </Link>
            <div className="hidden items-center gap-5 lg:flex">
              {links.map((link) => (
                <NavLink
                  key={link.to}
                  to={link.to}
                  className={({ isActive }) => `relative text-sm font-medium transition ${isActive ? 'text-white' : 'text-[var(--color-text-muted)] hover:text-white'}`}
                >
                  {({ isActive }) => (
                    <span className="flex items-center gap-1">
                      {link.label}
                      <span className={`absolute -bottom-1 left-0 h-0.5 rounded-full bg-[var(--color-primary)] transition-all ${isActive ? 'w-full' : 'w-0'}`} />
                    </span>
                  )}
                </NavLink>
              ))}
            </div>
          </div>

          <div className="flex items-center gap-2 sm:gap-3">
            <form
              onSubmit={handleSearchSubmit}
              className={`flex items-center rounded-full border border-white/10 bg-white/10 px-3 py-2 backdrop-blur-md transition-all ${searchOpen ? 'w-40 sm:w-56' : 'w-10'}`}
            >
              <button type="button" onClick={() => setSearchOpen((value) => !value)} className="rounded-full p-1 text-white" aria-label="Search">
                <Search size={18} />
              </button>
              <input
                aria-label="Search movies"
                placeholder="Search"
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className={`w-full bg-transparent text-sm text-white placeholder:text-[var(--color-text-muted)] outline-none transition-all ${searchOpen ? 'ml-2 opacity-100' : 'pointer-events-none ml-0 opacity-0'}`}
              />
            </form>

            <div className="relative">
              <button onClick={() => setNotificationsOpen((value) => !value)} className="rounded-full p-2 text-[#e5e5e5] transition hover:bg-white/10 hover:text-white" aria-label="Notifications">
                <Bell size={18} />
              </button>
              <AnimatePresence>
                {notificationsOpen ? (
                  <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 mt-3 w-56 rounded-[var(--radius-lg)] border border-white/10 bg-black/90 p-3 text-sm text-[var(--color-text-secondary)] shadow-[var(--shadow-lg)] backdrop-blur-xl">
                    <p className="font-semibold text-white">New episodes available</p>
                    <p className="mt-2">Your favorites have fresh content this week.</p>
                  </motion.div>
                ) : null}
              </AnimatePresence>
            </div>

            {isAuthenticated ? (
              <div className="relative">
                <button onClick={() => setProfileOpen((value) => !value)} className="flex h-9 w-9 items-center justify-center rounded-full border border-white/20 bg-white/10 text-sm font-semibold text-white backdrop-blur-md">
                  {avatarLetter}
                </button>
                <AnimatePresence>
                  {profileOpen ? (
                    <motion.div initial={{ opacity: 0, y: 8 }} animate={{ opacity: 1, y: 0 }} exit={{ opacity: 0, y: 8 }} className="absolute right-0 mt-3 w-48 rounded-[var(--radius-lg)] border border-white/10 bg-black/90 p-3 text-sm text-[var(--color-text-secondary)] shadow-[var(--shadow-lg)] backdrop-blur-xl">
                      <p className="mb-2 truncate px-2 text-xs text-[var(--color-text-muted)]">{user?.email}</p>
                      <Link to="/profile" onClick={() => setProfileOpen(false)} className="block rounded px-2 py-2 hover:bg-white/10 hover:text-white">Profile</Link>
                      <Link to="/settings" onClick={() => setProfileOpen(false)} className="block rounded px-2 py-2 hover:bg-white/10 hover:text-white">Account</Link>
                      <Link to="/my-list" onClick={() => setProfileOpen(false)} className="block rounded px-2 py-2 hover:bg-white/10 hover:text-white">Watchlist</Link>
                      <button
                        type="button"
                        onClick={async () => { await logout(); setProfileOpen(false); navigate('/'); }}
                        className="block w-full rounded px-2 py-2 text-left hover:bg-white/10 hover:text-white"
                      >
                        Sign out
                      </button>
                    </motion.div>
                  ) : null}
                </AnimatePresence>
              </div>
            ) : (
              <Link to="/login" className="rounded-full border border-white/20 bg-[var(--color-primary)] px-4 py-2 text-sm font-semibold text-white transition hover:bg-[var(--color-primary-hover)]">
                Sign In
              </Link>
            )}

            <button className="rounded-full p-2 text-[#e5e5e5] transition hover:bg-white/10 hover:text-white lg:hidden" onClick={() => setMobileOpen((v) => !v)} aria-label="Toggle menu">
              {mobileOpen ? <X size={18} /> : <Menu size={18} />}
            </button>
          </div>
        </div>

        <div className="flex gap-2 overflow-x-auto pb-1 lg:hidden">
          {links.map((link) => (
            <NavLink
              key={link.to}
              to={link.to}
              onClick={() => setMobileOpen(false)}
              className={({ isActive }) => `whitespace-nowrap rounded-full px-3 py-1.5 text-sm font-medium transition ${isActive ? 'bg-white/15 text-white' : 'bg-white/5 text-[var(--color-text-muted)] hover:bg-white/10 hover:text-white'}`}
            >
              {link.label}
            </NavLink>
          ))}
        </div>
      </nav>

      {mobileOpen ? (
        <div className="border-t border-white/10 bg-black/90 px-4 py-4 lg:hidden">
          <div className="flex flex-col gap-3">
            {links.map((link) => (
              <NavLink key={link.to} to={link.to} className={({ isActive }) => `text-sm font-medium transition ${isActive ? 'text-white' : 'text-[var(--color-text-muted)] hover:text-white'}`} onClick={() => setMobileOpen(false)}>
                {link.label}
              </NavLink>
            ))}
          </div>
        </div>
      ) : null}
    </header>
  );
}

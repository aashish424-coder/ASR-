import { Globe2, Play, Plus, Search, Sparkles } from 'lucide-react';

const links = [
  ['FAQ', 'Investor Relations', 'Privacy', 'Speed Test'],
  ['Help Center', 'Jobs', 'Cookie Preferences', 'Legal Notices'],
  ['Account', 'Ways to Watch', 'Corporate Information', 'Only on ASR+'],
];

export function Footer() {
  return (
    <footer className="border-t border-white/10 bg-[linear-gradient(180deg,rgba(20,20,20,0.95),rgba(0,0,0,0.98))] text-[var(--color-text-muted)]">
      <div className="mx-auto flex max-w-7xl flex-col gap-10 px-4 py-12 sm:px-6 lg:px-8">
        <div className="flex flex-col gap-6 lg:flex-row lg:items-end lg:justify-between">
          <div className="max-w-2xl">
            <p className="text-lg font-semibold text-white">Questions? Contact us.</p>
            <p className="mt-3 text-sm leading-7 text-[var(--color-text-muted)]">
              A premium streaming-inspired experience built with React, Vite, Tailwind CSS, and Framer Motion.
            </p>
          </div>
          <div className="flex items-center gap-3">
            <button className="rounded-full border border-white/10 bg-white/10 p-2 transition hover:bg-white/20" aria-label="Play"><Play size={16} /></button>
            <button className="rounded-full border border-white/10 bg-white/10 p-2 transition hover:bg-white/20" aria-label="Sparkles"><Sparkles size={16} /></button>
            <button className="rounded-full border border-white/10 bg-white/10 p-2 transition hover:bg-white/20" aria-label="Search"><Search size={16} /></button>
            <button className="rounded-full border border-white/10 bg-white/10 p-2 transition hover:bg-white/20" aria-label="Add to list"><Plus size={16} /></button>
          </div>
        </div>

        <div className="grid gap-6 md:grid-cols-3">
          {links.map((group, index) => (
            <div key={index} className="space-y-3 text-sm">
              {group.map((item) => (
                <a key={item} href="#" className="block transition hover:text-white">{item}</a>
              ))}
            </div>
          ))}
        </div>

        <div className="flex flex-col gap-3 border-t border-white/10 pt-6 text-sm md:flex-row md:items-center md:justify-between">
          <div className="flex items-center gap-2 text-[var(--color-text-muted)]">
            <Globe2 size={16} />
            English
          </div>
          <p className="text-[var(--color-text-muted)]">© 2026 ASR+</p>
        </div>
      </div>
    </footer>
  );
}

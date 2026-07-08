import { Bell, ShieldCheck, MonitorSmartphone, Sparkles } from 'lucide-react';

const settings = [
  { title: 'Notifications', description: 'Get updates on releases and recommendations.', icon: Bell },
  { title: 'Privacy', description: 'Control your account visibility and data sharing.', icon: ShieldCheck },
  { title: 'Playback', description: 'Adjust streaming quality and device preferences.', icon: MonitorSmartphone },
];

export function SettingsPage() {
  return (
    <div className="text-white">
      <div className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="rounded-[28px] border border-white/10 bg-[#1f1f1f] p-6 shadow-[0_20px_60px_rgba(0,0,0,0.35)] sm:p-8">
          <div className="flex items-center gap-2 text-sm font-semibold uppercase tracking-[0.3em] text-[#e5e5e5]">
            <Sparkles size={16} />
            Account settings
          </div>
          <h1 className="mt-3 text-3xl font-semibold sm:text-4xl">Settings</h1>
          <div className="mt-8 space-y-4">
            {settings.map((item) => {
              const Icon = item.icon;
              return (
                <div key={item.title} className="flex items-center justify-between rounded-2xl border border-white/10 bg-black/20 px-4 py-4">
                  <div className="flex items-center gap-3">
                    <div className="rounded-2xl bg-white/10 p-2.5"><Icon size={18} /></div>
                    <div>
                      <p className="font-medium">{item.title}</p>
                      <p className="mt-1 text-sm text-[#b3b3b3]">{item.description}</p>
                    </div>
                  </div>
                  <button className="rounded-full border border-white/10 bg-white/10 px-3 py-2 text-sm text-white transition hover:bg-white/20">Manage</button>
                </div>
              );
            })}
          </div>
        </div>
      </div>
    </div>
  );
}

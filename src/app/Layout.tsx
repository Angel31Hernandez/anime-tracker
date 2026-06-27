import { NavLink, Outlet } from "react-router-dom";
import { Providers } from "./providers";

const navItems = [
  { to: "/", label: "Inicio", icon: HomeIcon },
  { to: "/schedule", label: "Calendario", icon: CalendarIcon },
  { to: "/search", label: "Buscar", icon: SearchIcon },
  { to: "/favorites", label: "Favoritos", icon: HeartIcon },
];

function linkClass({ isActive }: { isActive: boolean }) {
  return `flex flex-1 flex-col items-center gap-1 text-xs transition-colors ${
    isActive ? "text-violet-400" : "text-zinc-400 hover:text-zinc-200"
  }`;
}

function sidebarLinkClass({ isActive }: { isActive: boolean }) {
  return `flex items-center gap-3 rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
    isActive
      ? "bg-violet-500/15 text-violet-400"
      : "text-zinc-400 hover:bg-zinc-800 hover:text-zinc-200"
  }`;
}

export function Layout() {
  return (
    <Providers>
      <div className="min-h-screen bg-zinc-950 text-white md:flex">
        {/* Sidebar — desktop */}
        <aside className="hidden md:flex md:w-56 md:flex-col md:border-r md:border-zinc-800">
          <div className="p-5">
            <span className="text-lg font-bold tracking-tight text-white">
              Anime Tracker
            </span>
          </div>
          <nav className="flex flex-col gap-1 px-3">
            {navItems.map(({ to, label, icon: Icon }) => (
              <NavLink key={to} to={to} end={to === "/"} className={sidebarLinkClass}>
                <Icon className="h-5 w-5" />
                {label}
              </NavLink>
            ))}
          </nav>
        </aside>

        {/* Main content */}
        <main className="flex-1 pb-20 md:pb-0">
          <div className="mx-auto max-w-6xl p-4 md:p-6">
            <Outlet />
          </div>
        </main>

        {/* Tab bar — móvil */}
        <nav className="fixed bottom-0 left-0 right-0 z-50 flex border-t border-zinc-800 bg-zinc-950 md:hidden">
          {navItems.map(({ to, label, icon: Icon }) => (
            <NavLink
              key={to}
              to={to}
              end={to === "/"}
              className={linkClass}
            >
              <Icon className="h-5 w-5" />
              <span>{label}</span>
            </NavLink>
          ))}
        </nav>
      </div>
    </Providers>
  );
}

/* ---- Inline SVG icons ---- */

function HomeIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="m3 9 9-7 9 7v11a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2z" />
      <polyline points="9 22 9 12 15 12 15 22" />
    </svg>
  );
}

function CalendarIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <rect width="18" height="18" x="3" y="4" rx="2" />
      <line x1="16" x2="16" y1="2" y2="6" />
      <line x1="8" x2="8" y1="2" y2="6" />
      <line x1="3" x2="21" y1="10" y2="10" />
    </svg>
  );
}

function SearchIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <circle cx="11" cy="11" r="8" />
      <path d="m21 21-4.3-4.3" />
    </svg>
  );
}

function HeartIcon({ className }: { className?: string }) {
  return (
    <svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 24 24" fill="none"
      stroke="currentColor" strokeWidth={2} strokeLinecap="round" strokeLinejoin="round"
      className={className}>
      <path d="M19 14c1.49-1.46 3-3.21 3-5.5A5.5 5.5 0 0 0 16.5 3c-1.76 0-3 .5-4.5 2-1.5-1.5-2.74-2-4.5-2A5.5 5.5 0 0 0 2 8.5c0 2.3 1.5 4.05 3 5.5l7 7Z" />
    </svg>
  );
}

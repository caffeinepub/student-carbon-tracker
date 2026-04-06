import {
  History,
  LayoutDashboard,
  Leaf,
  Lightbulb,
  PlusCircle,
  Target,
} from "lucide-react";
import type { Page } from "./Layout";

const NAV_ITEMS: {
  id: Page;
  label: string;
  icon: React.ComponentType<{ className?: string }>;
}[] = [
  { id: "dashboard", label: "Dashboard", icon: LayoutDashboard },
  { id: "log", label: "Log Activity", icon: PlusCircle },
  { id: "history", label: "History", icon: History },
  { id: "tips", label: "Eco Tips", icon: Lightbulb },
  { id: "goals", label: "Goals", icon: Target },
];

interface SidebarProps {
  currentPage: Page;
  onNavigate: (page: Page) => void;
}

export function Sidebar({ currentPage, onNavigate }: SidebarProps) {
  return (
    <aside className="w-60 flex-shrink-0 bg-sidebar flex flex-col h-full">
      {/* Logo */}
      <div className="px-6 py-5 flex items-center gap-2.5 border-b border-sidebar-border">
        <div className="w-8 h-8 rounded-lg bg-sidebar-primary flex items-center justify-center">
          <Leaf className="w-4 h-4 text-sidebar-primary-foreground" />
        </div>
        <span className="text-sidebar-foreground font-display font-bold text-lg tracking-tight">
          EcoTrack
        </span>
      </div>

      {/* Nav */}
      <nav className="flex-1 px-3 py-4 flex flex-col gap-1">
        {NAV_ITEMS.map((item) => {
          const Icon = item.icon;
          const active = currentPage === item.id;
          return (
            <button
              type="button"
              key={item.id}
              data-ocid={`nav.${item.id}.link`}
              onClick={() => onNavigate(item.id)}
              className={`w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all ${
                active
                  ? "bg-sidebar-accent text-sidebar-foreground"
                  : "text-sidebar-foreground/60 hover:text-sidebar-foreground hover:bg-sidebar-accent/50"
              }`}
            >
              <Icon className="w-4 h-4 flex-shrink-0" />
              {item.label}
            </button>
          );
        })}
      </nav>

      {/* Bottom brand */}
      <div className="px-4 py-4 border-t border-sidebar-border">
        <p className="text-xs text-sidebar-foreground/40 text-center">
          Student Carbon Tracker
        </p>
      </div>
    </aside>
  );
}

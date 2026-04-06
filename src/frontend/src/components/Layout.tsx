import { useState } from "react";
import { Header } from "./Header";
import { Sidebar } from "./Sidebar";

type Page = "dashboard" | "log" | "history" | "tips" | "goals";

interface LayoutProps {
  children: (page: Page, setPage: (p: Page) => void) => React.ReactNode;
}

export function Layout({ children }: LayoutProps) {
  const [page, setPage] = useState<Page>("dashboard");

  return (
    <div className="flex h-screen overflow-hidden bg-background">
      <Sidebar currentPage={page} onNavigate={setPage} />
      <div className="flex flex-col flex-1 overflow-hidden">
        <Header />
        <main className="flex-1 overflow-y-auto p-6">
          {children(page, setPage)}
        </main>
        <footer className="px-6 py-3 text-center text-xs text-muted-foreground border-t border-border bg-card">
          © {new Date().getFullYear()}. Built with love using{" "}
          <a
            href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
            target="_blank"
            rel="noopener noreferrer"
            className="underline hover:text-primary transition-colors"
          >
            caffeine.ai
          </a>
        </footer>
      </div>
    </div>
  );
}

export type { Page };

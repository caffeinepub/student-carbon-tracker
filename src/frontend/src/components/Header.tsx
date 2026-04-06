import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Bell } from "lucide-react";
import { useInternetIdentity } from "../hooks/useInternetIdentity";

export function Header() {
  const { identity, login, clear, loginStatus } = useInternetIdentity();
  const isLoggedIn = !!identity;
  const principal = identity?.getPrincipal().toString();
  const initials = principal ? principal.slice(0, 2).toUpperCase() : "?";

  return (
    <header className="h-14 px-6 flex items-center justify-between bg-card border-b border-border flex-shrink-0">
      <div className="flex items-center gap-2">
        <h1 className="font-display font-bold text-foreground text-base">
          EcoTrack
        </h1>
        <span className="text-xs text-muted-foreground font-medium px-2 py-0.5 rounded-full bg-accent">
          Student Edition
        </span>
      </div>
      <div className="flex items-center gap-3">
        <Button variant="ghost" size="icon" className="w-8 h-8">
          <Bell className="w-4 h-4" />
        </Button>
        {isLoggedIn ? (
          <div className="flex items-center gap-2">
            <Avatar className="w-8 h-8">
              <AvatarFallback className="bg-primary text-primary-foreground text-xs font-bold">
                {initials}
              </AvatarFallback>
            </Avatar>
            <Button
              data-ocid="header.logout.button"
              variant="ghost"
              size="sm"
              className="text-xs"
              onClick={clear}
            >
              Log out
            </Button>
          </div>
        ) : (
          <Button
            data-ocid="header.login.button"
            size="sm"
            onClick={login}
            disabled={loginStatus === "logging-in"}
            className="text-xs"
          >
            {loginStatus === "logging-in" ? "Logging in..." : "Log in"}
          </Button>
        )}
      </div>
    </header>
  );
}

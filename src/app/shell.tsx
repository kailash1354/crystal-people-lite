import * as React from "react";
import { Link, useNavigate } from "@tanstack/react-router";
import type { LucideIcon } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import { Icon } from "@/components/ui/icon";
import { Sheet, SheetClose, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { toast } from "@/components/ui/toaster";
import {
  BarChart3,
  ChevronDown,
  LogOut,
  Menu,
  MessageSquare,
  Moon,
  Pencil,
  Settings,
  Sun,
  UserRound,
  Users,
} from "@/components/icons";
import { cn, focusRing } from "@/lib/utils";
import { CURRENT_MONTH, formatMonth } from "@/services/config";
import type { Employee } from "@/services/types";
import { PersonAvatar } from "./components/person";
import { useSession } from "./session";
import { useTheme } from "./use-theme";

type NavTo = "/overview" | "/team" | "/reviews/new" | "/me" | "/me/feedback" | "/settings";
interface NavItem {
  to: NavTo;
  label: string;
  icon: LucideIcon;
  exact?: boolean;
}

const MANAGER_NAV: NavItem[] = [
  { to: "/overview", label: "Overview", icon: BarChart3 },
  { to: "/team", label: "Team", icon: Users },
  { to: "/reviews/new", label: "Submit review", icon: Pencil },
];
const EMPLOYEE_NAV: NavItem[] = [
  { to: "/me", label: "My dashboard", icon: UserRound, exact: true },
  { to: "/me/feedback", label: "My feedback", icon: MessageSquare },
];
const SHARED_NAV: NavItem[] = [{ to: "/settings", label: "Settings", icon: Settings }];

function Wordmark() {
  return (
    <span className="flex items-center gap-2">
      <span className="font-display text-h3 font-normal">Crystal People</span>
      <Badge variant="outline" size="sm">
        Lite
      </Badge>
    </span>
  );
}

function NavLinks({ items, onNavigate }: { items: NavItem[]; onNavigate?: () => void }) {
  return (
    <ul className="flex flex-col gap-0.5">
      {items.map((item) => (
        <li key={item.to}>
          <Link
            to={item.to}
            {...(onNavigate ? { onClick: onNavigate } : {})}
            activeOptions={{ exact: item.exact ?? false }}
            className={cn(
              "flex h-8 items-center gap-2.5 rounded-md px-2.5 text-ui text-muted-foreground transition-colors hover:bg-sidebar-accent hover:text-sidebar-foreground",
              focusRing,
            )}
            activeProps={{
              className: "bg-sidebar-accent font-medium text-sidebar-foreground",
              "aria-current": "page",
            }}
          >
            <Icon icon={item.icon} />
            {item.label}
          </Link>
        </li>
      ))}
    </ul>
  );
}

function Navigation({ user, onNavigate }: { user: Employee; onNavigate?: () => void }) {
  const primary = user.role === "manager" ? MANAGER_NAV : EMPLOYEE_NAV;
  return (
    <nav aria-label="Main" className="flex flex-1 flex-col gap-6">
      <NavLinks items={primary} {...(onNavigate ? { onNavigate } : {})} />
      <div className="mt-auto flex flex-col gap-3">
        <NavLinks items={SHARED_NAV} {...(onNavigate ? { onNavigate } : {})} />
      </div>
    </nav>
  );
}

function AccountMenu({ user, compact = false }: { user: Employee; compact?: boolean }) {
  const { signOut } = useSession();
  const { dark, toggle } = useTheme();
  const navigate = useNavigate();
  const handleSignOut = () => {
    signOut();
    toast("Signed out", { description: "See you at the next check-in." });
    void navigate({ to: "/" });
  };
  return (
    <DropdownMenu>
      <DropdownMenuTrigger asChild>
        {compact ? (
          <button
            type="button"
            aria-label={`Account: ${user.name}`}
            className={cn("rounded-full", focusRing)}
          >
            <PersonAvatar employee={user} />
          </button>
        ) : (
          <button
            type="button"
            className={cn(
              "flex w-full items-center gap-2.5 rounded-md p-2 text-left transition-colors hover:bg-sidebar-accent",
              focusRing,
            )}
          >
            <PersonAvatar employee={user} />
            <span className="flex min-w-0 flex-1 flex-col">
              <span className="truncate text-ui font-medium">{user.name}</span>
              <span className="truncate text-caption text-muted-foreground">
                {user.role === "manager" ? "Manager" : "Employee"}
              </span>
            </span>
            <Icon icon={ChevronDown} className="text-muted-foreground" />
          </button>
        )}
      </DropdownMenuTrigger>
      <DropdownMenuContent align={compact ? "end" : "start"} className="min-w-56">
        <DropdownMenuLabel>{user.email}</DropdownMenuLabel>
        <DropdownMenuItem asChild>
          <Link to="/settings">
            <Icon icon={Settings} />
            Settings
          </Link>
        </DropdownMenuItem>
        <DropdownMenuItem onSelect={toggle}>
          <Icon icon={dark ? Sun : Moon} />
          {dark ? "Switch to light theme" : "Switch to dark theme"}
        </DropdownMenuItem>
        <DropdownMenuSeparator />
        <DropdownMenuItem onSelect={handleSignOut}>
          <Icon icon={LogOut} />
          Sign out
        </DropdownMenuItem>
      </DropdownMenuContent>
    </DropdownMenu>
  );
}

function CycleNote() {
  return (
    <div className="flex flex-col gap-0.5 border-t border-sidebar-border px-2.5 pt-3">
      <span className="text-caption font-medium">{formatMonth(CURRENT_MONTH)} check-ins</span>
      <span className="text-caption text-muted-foreground">Open until 31 December</span>
    </div>
  );
}

/** The signed-in frame: a navigation rail on desktop, a top bar and slide-over on phones. */
export function AppShell({ user, children }: { user: Employee; children: React.ReactNode }) {
  const [menuOpen, setMenuOpen] = React.useState(false);
  return (
    <div className="min-h-dvh bg-background text-foreground md:grid md:grid-cols-[15rem_minmax(0,1fr)]">
      <a
        href="#main"
        className={cn(
          "sr-only focus:not-sr-only focus:fixed focus:top-3 focus:left-3 focus:z-50 focus:rounded-md focus:bg-primary focus:px-3 focus:py-2 focus:text-ui focus:text-primary-foreground",
        )}
      >
        Skip to content
      </a>
      <aside className="sticky top-0 hidden h-dvh flex-col gap-7 border-r border-sidebar-border bg-sidebar px-3 py-5 text-sidebar-foreground md:flex">
        <div className="px-2.5">
          <Wordmark />
        </div>
        <Navigation user={user} />
        <CycleNote />
        <AccountMenu user={user} />
      </aside>

      <div className="flex min-w-0 flex-col">
        <header className="sticky top-0 z-30 flex h-14 items-center gap-3 border-b border-border bg-background px-4 md:hidden">
          <Sheet open={menuOpen} onOpenChange={setMenuOpen}>
            <SheetTrigger asChild>
              <Button variant="ghost" size="icon" aria-label="Open menu">
                <Icon icon={Menu} />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="gap-6 bg-sidebar">
              <SheetTitle className="sr-only">Menu</SheetTitle>
              <SheetClose asChild>
                <span>
                  <Wordmark />
                </span>
              </SheetClose>
              <Navigation user={user} onNavigate={() => setMenuOpen(false)} />
              <CycleNote />
            </SheetContent>
          </Sheet>
          <Wordmark />
          <span className="ml-auto">
            <AccountMenu user={user} compact />
          </span>
        </header>
        <main id="main" className="mx-auto w-full max-w-5xl px-5 py-8 md:px-10 md:py-12">
          {children}
        </main>
      </div>
    </div>
  );
}

import type { ReactNode } from "react";
import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

interface AppShellProps {
  title: string;
  description?: string;
  actions?: ReactNode;
  children: ReactNode;
}

const navItems = [
  { href: "/", label: "Restaurants", icon: "restaurant" },
  { href: "/locations", label: "Locations", icon: "location_on" },
  { href: "/referrals", label: "Referrals", icon: "group" },
  { href: "/reports", label: "Reports", icon: "analytics" },
];

export function AppShell({ title, description, actions, children }: AppShellProps) {
  const [location] = useLocation();

  const isActive = (href: string) => {
    if (href === "/") {
      return location === "/" || location.startsWith("/restaurants/");
    }

    return location === href || location.startsWith(`${href}/`);
  };

  return (
    <div className="min-h-screen flex flex-col bg-background text-foreground">
      <header className="bg-sidebar-background py-4 px-4 border-b border-sidebar-border sticky top-0 z-20 backdrop-blur supports-[backdrop-filter]:bg-sidebar-background/95">
        <div className="max-w-screen-xl mx-auto flex flex-col gap-4">
          <div className="flex items-center justify-between gap-4">
            <div className="flex items-center gap-3 min-w-0">
              <div className="h-11 w-11 rounded-full bg-primary/15 border border-primary/25 flex items-center justify-center">
                <span className="material-icons text-primary">restaurant_menu</span>
              </div>
              <div className="min-w-0">
                <h1 className="text-xl font-bold text-primary truncate">
                  Choplink Admin Portal
                </h1>
                <p className="text-sm text-muted-foreground truncate">
                  Restaurant operations, delivery controls and referral reporting
                </p>
              </div>
            </div>
            <div className="hidden md:flex items-center gap-2 rounded-full bg-card border border-border px-3 py-2">
              <span className="material-icons text-primary text-base">verified_user</span>
              <span className="text-sm text-muted-foreground">Admin session</span>
            </div>
          </div>

          <nav className="flex flex-wrap gap-2">
            {navItems.map((item) => (
              <Link key={item.href} href={item.href}>
                <div
                  className={cn(
                    "inline-flex items-center gap-2 rounded-full border px-4 py-2 text-sm cursor-pointer transition-colors",
                    isActive(item.href)
                      ? "bg-primary text-primary-foreground border-primary"
                      : "bg-card text-foreground border-border hover:border-primary/40 hover:text-primary"
                  )}
                >
                  <span className="material-icons text-sm">{item.icon}</span>
                  <span>{item.label}</span>
                </div>
              </Link>
            ))}
          </nav>
        </div>
      </header>

      <main className="flex-1 overflow-x-hidden overflow-y-auto bg-background pb-16">
        <section className="p-4 md:p-6 max-w-screen-xl mx-auto w-full">
          <div className="flex flex-col md:flex-row md:items-start justify-between gap-4 mb-6">
            <div>
              <h2 className="text-2xl font-bold">{title}</h2>
              {description ? (
                <p className="text-muted-foreground mt-1">{description}</p>
              ) : null}
            </div>
            {actions ? <div className="mt-0 md:mt-0">{actions}</div> : null}
          </div>

          {children}
        </section>
      </main>
    </div>
  );
}

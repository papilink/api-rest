import { Link, useLocation } from "wouter";
import { cn } from "@/lib/utils";

const navigationItems = [
  {
    section: "OVERVIEW",
    items: [
      { path: "/", label: "Dashboard", icon: "fas fa-tachometer-alt" },
      { path: "/analytics", label: "Analytics", icon: "fas fa-chart-bar" },
    ],
  },
  {
    section: "API MANAGEMENT",
    items: [
      { path: "/endpoints", label: "Endpoints", icon: "fas fa-sitemap" },
      { path: "/resources", label: "Resources", icon: "fas fa-database" },
      { path: "/validation", label: "Validation", icon: "fas fa-shield-alt" },
    ],
  },
  {
    section: "DOCUMENTATION",
    items: [
      { path: "/documentation", label: "Live Docs", icon: "fas fa-book" },
      { path: "/export", label: "Export API", icon: "fas fa-download" },
    ],
  },
  {
    section: "SETTINGS",
    items: [
      { path: "/configuration", label: "Configuration", icon: "fas fa-cog" },
      { path: "/team", label: "Team Access", icon: "fas fa-users" },
    ],
  },
];

export default function Sidebar() {
  const [location] = useLocation();

  return (
    <aside className="w-64 bg-card border-r border-border shadow-sm" data-testid="sidebar">
      <div className="p-6 border-b border-border">
        <div className="flex items-center space-x-3">
          <div className="w-8 h-8 bg-primary rounded-lg flex items-center justify-center">
            <i className="fas fa-code text-primary-foreground text-sm"></i>
          </div>
          <div>
            <h1 className="text-lg font-semibold text-foreground">REST Constructor</h1>
            <p className="text-xs text-muted-foreground">API Management Suite</p>
          </div>
        </div>
      </div>
      
      <nav className="p-4 space-y-2">
        {navigationItems.map((section) => (
          <div key={section.section} className="mb-4">
            <p className="text-xs font-medium text-muted-foreground uppercase tracking-wide mb-2">
              {section.section}
            </p>
            {section.items.map((item) => (
              <Link key={item.path} href={item.path}>
                <a
                  className={cn(
                    "flex items-center space-x-3 px-3 py-2 rounded-md text-sm font-medium transition-colors",
                    location === item.path
                      ? "sidebar-active text-primary-foreground"
                      : "text-muted-foreground hover:bg-muted hover:text-foreground"
                  )}
                  data-testid={`nav-link-${item.label.toLowerCase().replace(/\s+/g, '-')}`}
                >
                  <i className={`${item.icon} w-5`}></i>
                  <span>{item.label}</span>
                </a>
              </Link>
            ))}
          </div>
        ))}
      </nav>
    </aside>
  );
}

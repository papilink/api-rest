import { useQuery } from "@tanstack/react-query";
import { Card, CardContent } from "@/components/ui/card";
import { Skeleton } from "@/components/ui/skeleton";
import type { ApiStats } from "@shared/schema";

export default function StatsCards() {
  const { data: stats, isLoading } = useQuery<ApiStats>({
    queryKey: ["/api/stats"],
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {Array.from({ length: 4 }).map((_, i) => (
          <Card key={i}>
            <CardContent className="p-6">
              <Skeleton className="h-4 w-24 mb-2" />
              <Skeleton className="h-8 w-16 mb-2" />
              <Skeleton className="h-3 w-20" />
            </CardContent>
          </Card>
        ))}
      </div>
    );
  }

  if (!stats) {
    return (
      <div className="text-center text-muted-foreground">
        Failed to load statistics
      </div>
    );
  }

  const statsData = [
    {
      title: "Total Endpoints",
      value: stats.totalEndpoints,
      change: "+12% from last week",
      icon: "fas fa-sitemap",
      iconColor: "text-primary",
      changeColor: "text-secondary",
    },
    {
      title: "Active Resources",
      value: stats.activeResources,
      change: "+3 this month",
      icon: "fas fa-database",
      iconColor: "text-accent",
      changeColor: "text-secondary",
    },
    {
      title: "API Requests",
      value: stats.apiRequests.toLocaleString(),
      change: "+18% today",
      icon: "fas fa-chart-line",
      iconColor: "text-secondary",
      changeColor: "text-secondary",
    },
    {
      title: "Success Rate",
      value: `${stats.successRate.toFixed(1)}%`,
      change: "Last 24 hours",
      icon: "fas fa-check-circle",
      iconColor: "text-secondary",
      changeColor: "text-muted-foreground",
    },
  ];

  return (
    <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
      {statsData.map((stat, index) => (
        <Card key={index} className="shadow-sm" data-testid={`stat-card-${stat.title.toLowerCase().replace(/\s+/g, '-')}`}>
          <CardContent className="p-6">
            <div className="flex items-center justify-between mb-2">
              <h3 className="text-sm font-medium text-muted-foreground">{stat.title}</h3>
              <i className={`${stat.icon} ${stat.iconColor}`}></i>
            </div>
            <p className="text-2xl font-bold text-foreground" data-testid={`stat-value-${index}`}>
              {stat.value}
            </p>
            <p className={`text-xs ${stat.changeColor}`}>
              {stat.change.includes('%') && (
                <i className="fas fa-arrow-up mr-1"></i>
              )}
              {stat.change}
            </p>
          </CardContent>
        </Card>
      ))}
    </div>
  );
}

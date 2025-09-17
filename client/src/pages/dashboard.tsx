import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import StatsCards from "@/components/stats-cards";
import EndpointBuilder from "@/components/endpoint-builder";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import type { EndpointWithResources } from "@shared/schema";

export default function Dashboard() {
  const { data: endpoints, isLoading: endpointsLoading } = useQuery<EndpointWithResources[]>({
    queryKey: ["/api/endpoints"],
  });

  const recentEndpoints = endpoints?.slice(0, 3) || [];

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        {/* Top Header */}
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">API Constructor Dashboard</h2>
              <p className="text-muted-foreground text-sm">Manage your REST endpoints and resources</p>
            </div>
            <div className="flex items-center space-x-4">
              <Button variant="secondary" data-testid="button-new-endpoint">
                <i className="fas fa-plus mr-2"></i>
                New Endpoint
              </Button>
              <Button data-testid="button-deploy-api">
                <i className="fas fa-rocket mr-2"></i>
                Deploy API
              </Button>
              <div className="w-8 h-8 bg-muted rounded-full flex items-center justify-center">
                <i className="fas fa-user text-muted-foreground"></i>
              </div>
            </div>
          </div>
        </header>

        {/* Dashboard Content */}
        <div className="p-6 space-y-6">
          {/* Stats Cards */}
          <StatsCards />

          {/* Main Dashboard Tabs */}
          <EndpointBuilder />

          {/* Recent Activity and Quick Actions */}
          <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
            {/* Recent Endpoints */}
            <div className="lg:col-span-2">
              <Card className="shadow-sm">
                <div className="p-6 border-b border-border">
                  <h3 className="text-lg font-semibold text-foreground">Recent Endpoints</h3>
                </div>
                <div className="divide-y divide-border">
                  {endpointsLoading ? (
                    <div className="p-4 text-center text-muted-foreground">
                      Loading endpoints...
                    </div>
                  ) : recentEndpoints.length === 0 ? (
                    <div className="p-4 text-center text-muted-foreground">
                      No endpoints created yet
                    </div>
                  ) : (
                    recentEndpoints.map((endpoint) => (
                      <div key={endpoint.id} className="p-4 hover:bg-muted transition-colors">
                        <div className="flex items-center justify-between">
                          <div className="flex items-center space-x-3">
                            <span className="px-2 py-1 bg-secondary text-secondary-foreground text-xs font-medium rounded">
                              {endpoint.methods[0]}
                            </span>
                            <div>
                              <p className="text-sm font-medium text-foreground">
                                /api/v1/{endpoint.basePath}
                              </p>
                              <p className="text-xs text-muted-foreground">
                                {endpoint.description || endpoint.name}
                              </p>
                            </div>
                          </div>
                          <div className="flex items-center space-x-2">
                            <span className={`text-xs px-2 py-1 rounded ${
                              endpoint.status === "active" 
                                ? "text-secondary bg-secondary/10" 
                                : "text-muted-foreground bg-muted"
                            }`}>
                              {endpoint.status}
                            </span>
                            <button className="text-muted-foreground hover:text-foreground">
                              <i className="fas fa-ellipsis-v"></i>
                            </button>
                          </div>
                        </div>
                      </div>
                    ))
                  )}
                </div>
              </Card>
            </div>
            
            {/* Quick Actions */}
            <div className="space-y-6">
              <Card className="shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">Quick Actions</h3>
                  <div className="space-y-3">
                    <Button
                      variant="outline"
                      className="w-full justify-start h-auto p-3"
                      data-testid="button-quick-create-crud"
                    >
                      <i className="fas fa-magic text-primary mr-3"></i>
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">Generate CRUD</p>
                        <p className="text-xs text-muted-foreground">Auto-create all endpoints</p>
                      </div>
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start h-auto p-3"
                      data-testid="button-import-schema"
                    >
                      <i className="fas fa-upload text-accent mr-3"></i>
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">Import Schema</p>
                        <p className="text-xs text-muted-foreground">From OpenAPI/Swagger</p>
                      </div>
                    </Button>
                    
                    <Button
                      variant="outline"
                      className="w-full justify-start h-auto p-3"
                      data-testid="button-export-api"
                    >
                      <i className="fas fa-download text-secondary mr-3"></i>
                      <div className="text-left">
                        <p className="text-sm font-medium text-foreground">Export API</p>
                        <p className="text-xs text-muted-foreground">Download documentation</p>
                      </div>
                    </Button>
                  </div>
                </CardContent>
              </Card>
              
              {/* API Health Status */}
              <Card className="shadow-sm">
                <CardContent className="p-6">
                  <h3 className="text-lg font-semibold text-foreground mb-4">API Health</h3>
                  <div className="space-y-3">
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">Server Status</span>
                      <div className="flex items-center space-x-2">
                        <div className="w-2 h-2 bg-secondary rounded-full animate-pulse"></div>
                        <span className="text-sm text-secondary">Online</span>
                      </div>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">Response Time</span>
                      <span className="text-sm text-foreground">45ms</span>
                    </div>
                    
                    <div className="flex items-center justify-between">
                      <span className="text-sm text-foreground">Error Rate</span>
                      <span className="text-sm text-secondary">0.3%</span>
                    </div>
                    
                    <div className="pt-3 border-t border-border">
                      <div className="flex items-center justify-between text-xs text-muted-foreground">
                        <span>Last Updated</span>
                        <span>2 min ago</span>
                      </div>
                    </div>
                  </div>
                </CardContent>
              </Card>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

import { useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import type { EndpointWithResources } from "@shared/schema";

export default function Documentation() {
  const { data: endpoints, isLoading } = useQuery<EndpointWithResources[]>({
    queryKey: ["/api/endpoints"],
  });

  const getMethodColor = (method: string) => {
    switch (method) {
      case "GET": return "bg-secondary text-secondary-foreground";
      case "POST": return "bg-accent text-accent-foreground";
      case "PUT": return "bg-primary text-primary-foreground";
      case "DELETE": return "bg-destructive text-destructive-foreground";
      default: return "bg-muted text-muted-foreground";
    }
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">API Documentation</h2>
              <p className="text-muted-foreground text-sm">Live documentation for your REST API endpoints</p>
            </div>
            <div className="flex space-x-2">
              <Button variant="outline" data-testid="button-export-openapi">
                <i className="fas fa-download mr-2"></i>
                Export OpenAPI
              </Button>
              <Button data-testid="button-generate-docs">
                <i className="fas fa-refresh mr-2"></i>
                Regenerate Docs
              </Button>
            </div>
          </div>
        </header>

        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground">Loading documentation...</div>
            </div>
          ) : !endpoints || endpoints.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-book text-6xl text-muted-foreground mb-4"></i>
              <h3 className="text-xl font-semibold text-foreground mb-2">No API documentation yet</h3>
              <p className="text-muted-foreground mb-6">Create some endpoints to generate documentation</p>
              <Button data-testid="button-create-first-endpoint-from-docs">
                <i className="fas fa-plus mr-2"></i>
                Create Your First Endpoint
              </Button>
            </div>
          ) : (
            <div className="space-y-6">
              {/* API Overview */}
              <Card className="shadow-sm">
                <CardHeader>
                  <CardTitle>API Overview</CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
                    <div className="text-center">
                      <div className="text-2xl font-bold text-foreground">{endpoints.length}</div>
                      <div className="text-sm text-muted-foreground">Total Endpoints</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-foreground">
                        {endpoints.filter(e => e.status === "active").length}
                      </div>
                      <div className="text-sm text-muted-foreground">Active Endpoints</div>
                    </div>
                    <div className="text-center">
                      <div className="text-2xl font-bold text-foreground">
                        {endpoints.reduce((sum, e) => sum + e.resources.length, 0)}
                      </div>
                      <div className="text-sm text-muted-foreground">Resources</div>
                    </div>
                  </div>
                </CardContent>
              </Card>

              {/* Endpoints Documentation */}
              {endpoints.map((endpoint) => (
                <Card key={endpoint.id} className="shadow-sm" data-testid={`doc-endpoint-${endpoint.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <CardTitle className="flex items-center space-x-3">
                        <span>{endpoint.name}</span>
                        <Badge variant={endpoint.status === "active" ? "default" : "secondary"}>
                          {endpoint.status}
                        </Badge>
                      </CardTitle>
                      <code className="text-sm bg-muted px-2 py-1 rounded">
                        /api/v1/{endpoint.basePath}
                      </code>
                    </div>
                    {endpoint.description && (
                      <p className="text-muted-foreground">{endpoint.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-6">
                      {/* Supported Methods */}
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-3">Supported Methods</h4>
                        <div className="space-y-3">
                          {endpoint.methods.map((method) => (
                            <div key={method} className="border border-border rounded-lg p-4">
                              <div className="flex items-center space-x-3 mb-2">
                                <Badge className={getMethodColor(method)}>{method}</Badge>
                                <code className="text-sm">
                                  /api/v1/{endpoint.basePath}
                                  {method !== "GET" && method !== "POST" ? "/:id" : ""}
                                </code>
                              </div>
                              <p className="text-sm text-muted-foreground">
                                {method === "GET" && "Retrieve resource(s)"}
                                {method === "POST" && "Create a new resource"}
                                {method === "PUT" && "Update an existing resource"}
                                {method === "DELETE" && "Delete a resource"}
                              </p>
                            </div>
                          ))}
                        </div>
                      </div>

                      {/* Resource Schema */}
                      {endpoint.resources.map((resource) => (
                        <div key={resource.id}>
                          <h4 className="text-sm font-medium text-foreground mb-3">
                            Resource Schema: {resource.name}
                          </h4>
                          <div className="bg-muted rounded-lg p-4">
                            <pre className="text-sm font-mono">
                              {JSON.stringify(resource.schema, null, 2)}
                            </pre>
                          </div>
                          
                          {resource.fields.length > 0 && (
                            <div className="mt-4">
                              <h5 className="text-sm font-medium text-foreground mb-2">Fields</h5>
                              <div className="space-y-2">
                                {resource.fields.map((field) => (
                                  <div key={field.id} className="flex items-center justify-between p-2 bg-background rounded border">
                                    <div className="flex items-center space-x-3">
                                      <code className="text-sm font-medium">{field.name}</code>
                                      <Badge variant="outline">{field.type}</Badge>
                                      {field.required && (
                                        <Badge variant="secondary" className="text-xs">Required</Badge>
                                      )}
                                    </div>
                                    {field.description && (
                                      <span className="text-xs text-muted-foreground">{field.description}</span>
                                    )}
                                  </div>
                                ))}
                              </div>
                            </div>
                          )}
                        </div>
                      ))}
                    </div>
                  </CardContent>
                </Card>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}

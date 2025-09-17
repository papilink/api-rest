import { useQuery, useMutation, useQueryClient } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { apiRequest } from "@/lib/queryClient";
import type { EndpointWithResources } from "@shared/schema";

export default function Endpoints() {
  const { toast } = useToast();
  const queryClient = useQueryClient();

  const { data: endpoints, isLoading } = useQuery<EndpointWithResources[]>({
    queryKey: ["/api/endpoints"],
  });

  const deleteEndpointMutation = useMutation({
    mutationFn: async (id: string) => {
      await apiRequest("DELETE", `/api/endpoints/${id}`);
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/endpoints"] });
      queryClient.invalidateQueries({ queryKey: ["/api/stats"] });
      toast({
        title: "Success",
        description: "Endpoint deleted successfully",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to delete endpoint",
        variant: "destructive",
      });
    },
  });

  const toggleEndpointStatus = useMutation({
    mutationFn: async ({ id, status }: { id: string; status: string }) => {
      await apiRequest("PUT", `/api/endpoints/${id}`, { status });
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["/api/endpoints"] });
      toast({
        title: "Success",
        description: "Endpoint status updated",
      });
    },
    onError: () => {
      toast({
        title: "Error",
        description: "Failed to update endpoint status",
        variant: "destructive",
      });
    },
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

  const getStatusColor = (status: string) => {
    switch (status) {
      case "active": return "bg-secondary/10 text-secondary";
      case "draft": return "bg-muted text-muted-foreground";
      case "inactive": return "bg-destructive/10 text-destructive";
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
              <h2 className="text-2xl font-semibold text-foreground">API Endpoints</h2>
              <p className="text-muted-foreground text-sm">Manage and configure your REST API endpoints</p>
            </div>
            <Button data-testid="button-create-endpoint">
              <i className="fas fa-plus mr-2"></i>
              Create Endpoint
            </Button>
          </div>
        </header>

        <div className="p-6">
          {isLoading ? (
            <div className="text-center py-12">
              <div className="text-muted-foreground">Loading endpoints...</div>
            </div>
          ) : !endpoints || endpoints.length === 0 ? (
            <div className="text-center py-12">
              <i className="fas fa-sitemap text-6xl text-muted-foreground mb-4"></i>
              <h3 className="text-xl font-semibold text-foreground mb-2">No endpoints yet</h3>
              <p className="text-muted-foreground mb-6">Create your first API endpoint to get started</p>
              <Button data-testid="button-create-first-endpoint">
                <i className="fas fa-plus mr-2"></i>
                Create Your First Endpoint
              </Button>
            </div>
          ) : (
            <div className="grid gap-6">
              {endpoints.map((endpoint) => (
                <Card key={endpoint.id} className="shadow-sm" data-testid={`endpoint-card-${endpoint.id}`}>
                  <CardHeader>
                    <div className="flex items-center justify-between">
                      <div className="flex items-center space-x-4">
                        <CardTitle className="text-lg">{endpoint.name}</CardTitle>
                        <Badge className={getStatusColor(endpoint.status)}>
                          {endpoint.status}
                        </Badge>
                      </div>
                      <div className="flex items-center space-x-2">
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => toggleEndpointStatus.mutate({
                            id: endpoint.id,
                            status: endpoint.status === "active" ? "inactive" : "active"
                          })}
                          disabled={toggleEndpointStatus.isPending}
                          data-testid={`button-toggle-status-${endpoint.id}`}
                        >
                          {endpoint.status === "active" ? "Deactivate" : "Activate"}
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          data-testid={`button-edit-${endpoint.id}`}
                        >
                          <i className="fas fa-edit mr-1"></i>
                          Edit
                        </Button>
                        <Button
                          variant="outline"
                          size="sm"
                          onClick={() => deleteEndpointMutation.mutate(endpoint.id)}
                          disabled={deleteEndpointMutation.isPending}
                          className="text-destructive hover:bg-destructive hover:text-destructive-foreground"
                          data-testid={`button-delete-${endpoint.id}`}
                        >
                          <i className="fas fa-trash mr-1"></i>
                          Delete
                        </Button>
                      </div>
                    </div>
                    {endpoint.description && (
                      <p className="text-muted-foreground">{endpoint.description}</p>
                    )}
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Base Path</h4>
                        <code className="text-sm bg-muted px-2 py-1 rounded">
                          /api/v1/{endpoint.basePath}
                        </code>
                      </div>
                      
                      <div>
                        <h4 className="text-sm font-medium text-foreground mb-2">Supported Methods</h4>
                        <div className="flex flex-wrap gap-2">
                          {endpoint.methods.map((method) => (
                            <Badge key={method} className={getMethodColor(method)}>
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      
                      {endpoint.resources.length > 0 && (
                        <div>
                          <h4 className="text-sm font-medium text-foreground mb-2">Resources</h4>
                          <div className="space-y-2">
                            {endpoint.resources.map((resource) => (
                              <div key={resource.id} className="flex items-center justify-between p-2 bg-muted rounded">
                                <span className="text-sm text-foreground">{resource.name}</span>
                                <span className="text-xs text-muted-foreground">
                                  {resource.fields.length} fields
                                </span>
                              </div>
                            ))}
                          </div>
                        </div>
                      )}
                      
                      <div className="flex items-center justify-between text-xs text-muted-foreground pt-2 border-t border-border">
                        <span>Created: {new Date(endpoint.createdAt!).toLocaleDateString()}</span>
                        <span>Updated: {new Date(endpoint.updatedAt!).toLocaleDateString()}</span>
                      </div>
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

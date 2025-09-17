import { useState } from "react";
import { useMutation, useQuery } from "@tanstack/react-query";
import Sidebar from "@/components/sidebar";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import type { EndpointWithResources } from "@shared/schema";

export default function Testing() {
  const [selectedEndpoint, setSelectedEndpoint] = useState<string>("");
  const [selectedMethod, setSelectedMethod] = useState<string>("");
  const [requestBody, setRequestBody] = useState<string>("");
  const [response, setResponse] = useState<any>(null);
  const [responseTime, setResponseTime] = useState<number | null>(null);
  const [statusCode, setStatusCode] = useState<number | null>(null);

  const { toast } = useToast();

  const { data: endpoints } = useQuery<EndpointWithResources[]>({
    queryKey: ["/api/endpoints"],
  });

  const testEndpointMutation = useMutation({
    mutationFn: async ({ method, path, body }: { method: string; path: string; body?: any }) => {
      const startTime = Date.now();
      const options: RequestInit = {
        method,
        headers: body ? { "Content-Type": "application/json" } : {},
        body: body ? JSON.stringify(body) : undefined,
      };

      const response = await fetch(path, options);
      const endTime = Date.now();
      const responseData = await response.json().catch(() => null);

      return {
        status: response.status,
        data: responseData,
        time: endTime - startTime,
      };
    },
    onSuccess: (data) => {
      setResponse(data.data);
      setResponseTime(data.time);
      setStatusCode(data.status);
      toast({
        title: "Request completed",
        description: `Status: ${data.status} (${data.time}ms)`,
      });
    },
    onError: () => {
      toast({
        title: "Request failed",
        description: "Failed to execute the API request",
        variant: "destructive",
      });
    },
  });

  const selectedEndpointData = endpoints?.find(e => e.id === selectedEndpoint);

  const handleTestRequest = () => {
    if (!selectedEndpointData || !selectedMethod) {
      toast({
        title: "Error",
        description: "Please select an endpoint and method",
        variant: "destructive",
      });
      return;
    }

    const path = `/api/v1/${selectedEndpointData.basePath}`;
    let body = undefined;

    if ((selectedMethod === "POST" || selectedMethod === "PUT") && requestBody.trim()) {
      try {
        body = JSON.parse(requestBody);
      } catch (error) {
        toast({
          title: "Error",
          description: "Invalid JSON in request body",
          variant: "destructive",
        });
        return;
      }
    }

    testEndpointMutation.mutate({ method: selectedMethod, path, body });
  };

  const getStatusColor = (status: number | null) => {
    if (!status) return "bg-muted text-muted-foreground";
    if (status < 300) return "bg-secondary text-secondary-foreground";
    if (status < 400) return "bg-primary text-primary-foreground";
    if (status < 500) return "bg-accent text-accent-foreground";
    return "bg-destructive text-destructive-foreground";
  };

  return (
    <div className="flex h-screen bg-background">
      <Sidebar />
      
      <main className="flex-1 overflow-auto">
        <header className="bg-card border-b border-border px-6 py-4">
          <div className="flex items-center justify-between">
            <div>
              <h2 className="text-2xl font-semibold text-foreground">API Testing</h2>
              <p className="text-muted-foreground text-sm">Test your API endpoints directly from the dashboard</p>
            </div>
          </div>
        </header>

        <div className="p-6">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
            {/* Request Configuration */}
            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle>Request Configuration</CardTitle>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="endpoint-select">Select Endpoint</Label>
                  <Select value={selectedEndpoint} onValueChange={setSelectedEndpoint}>
                    <SelectTrigger data-testid="select-endpoint">
                      <SelectValue placeholder="Choose an endpoint to test" />
                    </SelectTrigger>
                    <SelectContent>
                      {endpoints?.filter(e => e.status === "active").map((endpoint) => (
                        <SelectItem key={endpoint.id} value={endpoint.id}>
                          /api/v1/{endpoint.basePath} - {endpoint.name}
                        </SelectItem>
                      ))}
                    </SelectContent>
                  </Select>
                </div>

                {selectedEndpointData && (
                  <div>
                    <Label htmlFor="method-select">HTTP Method</Label>
                    <Select value={selectedMethod} onValueChange={setSelectedMethod}>
                      <SelectTrigger data-testid="select-method">
                        <SelectValue placeholder="Choose HTTP method" />
                      </SelectTrigger>
                      <SelectContent>
                        {selectedEndpointData.methods.map((method) => (
                          <SelectItem key={method} value={method}>
                            {method}
                          </SelectItem>
                        ))}
                      </SelectContent>
                    </Select>
                  </div>
                )}

                {selectedEndpointData && (
                  <div>
                    <Label>Request URL</Label>
                    <Input
                      value={`/api/v1/${selectedEndpointData.basePath}`}
                      readOnly
                      className="bg-muted"
                      data-testid="input-request-url"
                    />
                  </div>
                )}

                {(selectedMethod === "POST" || selectedMethod === "PUT") && (
                  <div>
                    <Label htmlFor="request-body">Request Body (JSON)</Label>
                    <Textarea
                      id="request-body"
                      placeholder='{"name": "example", "email": "test@example.com"}'
                      value={requestBody}
                      onChange={(e) => setRequestBody(e.target.value)}
                      rows={6}
                      className="font-mono text-sm"
                      data-testid="textarea-request-body"
                    />
                  </div>
                )}

                <Button
                  onClick={handleTestRequest}
                  disabled={!selectedEndpointData || !selectedMethod || testEndpointMutation.isPending}
                  className="w-full"
                  data-testid="button-send-request"
                >
                  {testEndpointMutation.isPending ? (
                    <>
                      <i className="fas fa-spinner fa-spin mr-2"></i>
                      Sending Request...
                    </>
                  ) : (
                    <>
                      <i className="fas fa-paper-plane mr-2"></i>
                      Send Request
                    </>
                  )}
                </Button>
              </CardContent>
            </Card>

            {/* Response */}
            <Card className="shadow-sm">
              <CardHeader>
                <div className="flex items-center justify-between">
                  <CardTitle>Response</CardTitle>
                  {statusCode && responseTime && (
                    <div className="flex items-center space-x-2">
                      <Badge className={getStatusColor(statusCode)}>
                        {statusCode}
                      </Badge>
                      <span className="text-sm text-muted-foreground">
                        {responseTime}ms
                      </span>
                    </div>
                  )}
                </div>
              </CardHeader>
              <CardContent>
                {response === null ? (
                  <div className="text-center py-12 text-muted-foreground">
                    <i className="fas fa-play-circle text-4xl mb-4"></i>
                    <p>Send a request to see the response</p>
                  </div>
                ) : (
                  <div className="space-y-4">
                    <div>
                      <Label>Response Body</Label>
                      <div className="bg-muted rounded-lg p-4 max-h-96 overflow-auto">
                        <pre className="text-sm font-mono whitespace-pre-wrap" data-testid="response-body">
                          {typeof response === "string" 
                            ? response 
                            : JSON.stringify(response, null, 2)
                          }
                        </pre>
                      </div>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Recent Tests */}
          {endpoints && endpoints.length > 0 && (
            <Card className="shadow-sm mt-6">
              <CardHeader>
                <CardTitle>Available Endpoints for Testing</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2">
                  {endpoints.filter(e => e.status === "active").map((endpoint) => (
                    <div key={endpoint.id} className="flex items-center justify-between p-3 border border-border rounded-lg">
                      <div>
                        <div className="flex items-center space-x-2">
                          <code className="text-sm font-medium">/api/v1/{endpoint.basePath}</code>
                          <span className="text-muted-foreground">-</span>
                          <span className="text-sm text-foreground">{endpoint.name}</span>
                        </div>
                        <div className="flex space-x-1 mt-1">
                          {endpoint.methods.map((method) => (
                            <Badge key={method} variant="outline" className="text-xs">
                              {method}
                            </Badge>
                          ))}
                        </div>
                      </div>
                      <Button
                        variant="outline"
                        size="sm"
                        onClick={() => {
                          setSelectedEndpoint(endpoint.id);
                          setSelectedMethod(endpoint.methods[0]);
                        }}
                        data-testid={`button-quick-test-${endpoint.id}`}
                      >
                        Quick Test
                      </Button>
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}
        </div>
      </main>
    </div>
  );
}

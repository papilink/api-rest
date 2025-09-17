import { useMemo } from "react";
import { Card, CardContent } from "@/components/ui/card";

interface Field {
  id: string;
  name: string;
  type: string;
  required: boolean;
}

interface LivePreviewProps {
  resourceName: string;
  basePath: string;
  methods: string[];
  fields: Field[];
}

export default function LivePreview({ resourceName, basePath, methods, fields }: LivePreviewProps) {
  const endpoints = useMemo(() => {
    if (!basePath) return [];

    const baseEndpoints = [];
    
    if (methods.includes("GET")) {
      baseEndpoints.push({
        method: "GET",
        path: `/api/v1/${basePath}`,
        description: `Get all ${resourceName || 'items'} with pagination`,
        color: "bg-secondary text-secondary-foreground",
      });
      
      baseEndpoints.push({
        method: "GET",
        path: `/api/v1/${basePath}/:id`,
        description: `Get a specific ${resourceName || 'item'} by ID`,
        color: "bg-secondary text-secondary-foreground",
      });
    }
    
    if (methods.includes("POST")) {
      baseEndpoints.push({
        method: "POST",
        path: `/api/v1/${basePath}`,
        description: `Create a new ${resourceName || 'item'}`,
        color: "bg-accent text-accent-foreground",
      });
    }
    
    if (methods.includes("PUT")) {
      baseEndpoints.push({
        method: "PUT",
        path: `/api/v1/${basePath}/:id`,
        description: `Update a specific ${resourceName || 'item'}`,
        color: "bg-primary text-primary-foreground",
      });
    }
    
    if (methods.includes("DELETE")) {
      baseEndpoints.push({
        method: "DELETE",
        path: `/api/v1/${basePath}/:id`,
        description: `Delete a specific ${resourceName || 'item'}`,
        color: "bg-destructive text-destructive-foreground",
      });
    }

    return baseEndpoints;
  }, [basePath, methods, resourceName]);

  const jsonSchema = useMemo(() => {
    const properties: Record<string, any> = {};
    const required: string[] = [];

    fields.forEach(field => {
      if (field.name) {
        properties[field.name] = {
          type: field.type === "string" ? "string" : 
                field.type === "number" ? "number" :
                field.type === "boolean" ? "boolean" :
                field.type === "date" ? "string" :
                field.type === "array" ? "array" : "object",
        };

        if (field.type === "string" && field.name.includes("email")) {
          properties[field.name].format = "email";
        }

        if (field.type === "date") {
          properties[field.name].format = "date-time";
        }

        if (field.required) {
          required.push(field.name);
        }
      }
    });

    return {
      type: "object",
      properties,
      required,
      additionalProperties: false,
    };
  }, [fields]);

  const validationRules = useMemo(() => {
    const rules = [];
    
    const hasEmailField = fields.some(f => f.name.includes("email"));
    if (hasEmailField) {
      rules.push("Email format validation");
    }
    
    const hasRequiredFields = fields.some(f => f.required);
    if (hasRequiredFields) {
      rules.push("Required field validation");
    }
    
    rules.push("Auto-generated timestamps");
    
    return rules;
  }, [fields]);

  return (
    <div className="space-y-6">
      <div>
        <h3 className="text-lg font-semibold text-foreground mb-4">Live Preview</h3>
        
        {/* Generated Endpoints */}
        <div className="space-y-3" data-testid="endpoints-preview">
          {endpoints.length === 0 ? (
            <Card className="border border-dashed">
              <CardContent className="p-6 text-center text-muted-foreground">
                Configure your endpoint to see the preview
              </CardContent>
            </Card>
          ) : (
            endpoints.map((endpoint, index) => (
              <Card key={index} className="border border-border">
                <div className="flex items-center justify-between p-3 bg-muted">
                  <div className="flex items-center space-x-3">
                    <span className={`px-2 py-1 ${endpoint.color} text-xs font-medium rounded`}>
                      {endpoint.method}
                    </span>
                    <code className="text-sm text-foreground" data-testid={`endpoint-path-${index}`}>
                      {endpoint.path}
                    </code>
                  </div>
                  <i className="fas fa-chevron-down text-muted-foreground"></i>
                </div>
                {index === 0 && (
                  <div className="p-3 border-t border-border">
                    <p className="text-sm text-muted-foreground mb-2">{endpoint.description}</p>
                    <div className="bg-background p-2 rounded text-xs font-mono">
                      <span className="text-muted-foreground">// Query Parameters</span><br />
                      <span className="text-primary">page</span>: <span className="text-accent">number</span> (optional)<br />
                      <span className="text-primary">limit</span>: <span className="text-accent">number</span> (optional)
                    </div>
                  </div>
                )}
              </Card>
            ))
          )}
        </div>
      </div>
      
      {/* JSON Schema Preview */}
      <div>
        <h4 className="text-md font-semibold text-foreground mb-3">JSON Schema</h4>
        <Card className="border border-border">
          <CardContent className="p-4">
            <pre className="text-sm text-foreground whitespace-pre-wrap font-mono" data-testid="json-schema-preview">
              {JSON.stringify(jsonSchema, null, 2)}
            </pre>
          </CardContent>
        </Card>
      </div>
      
      {/* Validation Rules */}
      <div>
        <h4 className="text-md font-semibold text-foreground mb-3">Validation Rules</h4>
        <div className="space-y-2">
          {validationRules.map((rule, index) => (
            <div key={index} className="flex items-center justify-between p-2 bg-muted rounded">
              <span className="text-sm text-foreground">{rule}</span>
              <i className="fas fa-check text-secondary"></i>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

import type { EndpointWithResources, ResourceSchema, Field } from "@shared/schema";

export function generateOpenAPISpec(endpoints: EndpointWithResources[]) {
  const spec = {
    openapi: "3.0.0",
    info: {
      title: "Generated REST API",
      version: "1.0.0",
      description: "Auto-generated REST API documentation",
    },
    servers: [
      {
        url: "/api/v1",
        description: "API Server",
      },
    ],
    paths: {} as Record<string, any>,
    components: {
      schemas: {} as Record<string, any>,
    },
  };

  endpoints.forEach((endpoint) => {
    if (endpoint.status !== "active") return;

    const path = `/${endpoint.basePath}`;
    const pathWithId = `/${endpoint.basePath}/{id}`;

    if (!spec.paths[path]) {
      spec.paths[path] = {};
    }
    if (!spec.paths[pathWithId]) {
      spec.paths[pathWithId] = {};
    }

    // Generate schema from resources
    endpoint.resources.forEach((resource) => {
      const schemaName = resource.name.charAt(0).toUpperCase() + resource.name.slice(1);
      spec.components.schemas[schemaName] = resource.schema;
    });

    const primaryResource = endpoint.resources[0];
    const schemaRef = primaryResource 
      ? `#/components/schemas/${primaryResource.name.charAt(0).toUpperCase() + primaryResource.name.slice(1)}`
      : undefined;

    endpoint.methods.forEach((method) => {
      const operation = {
        summary: `${method} ${endpoint.name}`,
        description: endpoint.description || `${method} operation for ${endpoint.name}`,
        tags: [endpoint.name],
      };

      switch (method) {
        case "GET":
          if (spec.paths[path]) {
            spec.paths[path].get = {
              ...operation,
              parameters: [
                {
                  name: "page",
                  in: "query",
                  description: "Page number",
                  required: false,
                  schema: { type: "integer", default: 1 },
                },
                {
                  name: "limit",
                  in: "query",
                  description: "Items per page",
                  required: false,
                  schema: { type: "integer", default: 10 },
                },
              ],
              responses: {
                "200": {
                  description: "Successful response",
                  content: {
                    "application/json": {
                      schema: {
                        type: "array",
                        items: schemaRef ? { $ref: schemaRef } : { type: "object" },
                      },
                    },
                  },
                },
              },
            };
          }

          if (spec.paths[pathWithId]) {
            spec.paths[pathWithId].get = {
              ...operation,
              summary: `Get ${endpoint.name} by ID`,
              parameters: [
                {
                  name: "id",
                  in: "path",
                  required: true,
                  schema: { type: "string" },
                },
              ],
              responses: {
                "200": {
                  description: "Successful response",
                  content: {
                    "application/json": {
                      schema: schemaRef ? { $ref: schemaRef } : { type: "object" },
                    },
                  },
                },
                "404": {
                  description: "Resource not found",
                },
              },
            };
          }
          break;

        case "POST":
          if (spec.paths[path]) {
            spec.paths[path].post = {
              ...operation,
              requestBody: {
                required: true,
                content: {
                  "application/json": {
                    schema: schemaRef ? { $ref: schemaRef } : { type: "object" },
                  },
                },
              },
              responses: {
                "201": {
                  description: "Resource created successfully",
                  content: {
                    "application/json": {
                      schema: schemaRef ? { $ref: schemaRef } : { type: "object" },
                    },
                  },
                },
                "400": {
                  description: "Bad request",
                },
              },
            };
          }
          break;

        case "PUT":
          if (spec.paths[pathWithId]) {
            spec.paths[pathWithId].put = {
              ...operation,
              summary: `Update ${endpoint.name}`,
              parameters: [
                {
                  name: "id",
                  in: "path",
                  required: true,
                  schema: { type: "string" },
                },
              ],
              requestBody: {
                required: true,
                content: {
                  "application/json": {
                    schema: schemaRef ? { $ref: schemaRef } : { type: "object" },
                  },
                },
              },
              responses: {
                "200": {
                  description: "Resource updated successfully",
                  content: {
                    "application/json": {
                      schema: schemaRef ? { $ref: schemaRef } : { type: "object" },
                    },
                  },
                },
                "404": {
                  description: "Resource not found",
                },
              },
            };
          }
          break;

        case "DELETE":
          if (spec.paths[pathWithId]) {
            spec.paths[pathWithId].delete = {
              ...operation,
              summary: `Delete ${endpoint.name}`,
              parameters: [
                {
                  name: "id",
                  in: "path",
                  required: true,
                  schema: { type: "string" },
                },
              ],
              responses: {
                "204": {
                  description: "Resource deleted successfully",
                },
                "404": {
                  description: "Resource not found",
                },
              },
            };
          }
          break;
      }
    });
  });

  return spec;
}

export function generateJsonSchema(fields: Field[]): ResourceSchema {
  const properties: Record<string, any> = {};
  const required: string[] = [];

  fields.forEach((field) => {
    if (!field.name) return;

    const property: any = {
      type: field.type === "string" ? "string" :
            field.type === "number" ? "number" :
            field.type === "boolean" ? "boolean" :
            field.type === "date" ? "string" :
            field.type === "array" ? "array" : "object",
    };

    if (field.type === "date") {
      property.format = "date-time";
    }

    if (field.type === "string" && field.name.includes("email")) {
      property.format = "email";
    }

    if (field.validation) {
      if (field.validation.minLength) property.minLength = field.validation.minLength;
      if (field.validation.maxLength) property.maxLength = field.validation.maxLength;
      if (field.validation.min) property.minimum = field.validation.min;
      if (field.validation.max) property.maximum = field.validation.max;
      if (field.validation.pattern) property.pattern = field.validation.pattern;
      if (field.validation.enum) property.enum = field.validation.enum;
    }

    if (field.description) {
      property.description = field.description;
    }

    properties[field.name] = property;

    if (field.required) {
      required.push(field.name);
    }
  });

  return {
    type: "object",
    properties,
    required,
    additionalProperties: false,
  };
}

export function exportAsJson(data: any, filename: string) {
  const blob = new Blob([JSON.stringify(data, null, 2)], { type: "application/json" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = filename;
  document.body.appendChild(link);
  link.click();
  document.body.removeChild(link);
  URL.revokeObjectURL(url);
}

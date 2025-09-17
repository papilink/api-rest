import type { Express } from "express";
import { createServer, type Server } from "http";
import { storage } from "./storage";
import { insertEndpointSchema, insertResourceSchema, insertFieldSchema, insertApiRequestSchema } from "@shared/schema";
import { z } from "zod";

export async function registerRoutes(app: Express): Promise<Server> {
  // Endpoint routes
  app.get("/api/endpoints", async (req, res) => {
    try {
      const endpoints = await storage.getEndpoints();
      res.json(endpoints);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch endpoints" });
    }
  });

  app.get("/api/endpoints/:id", async (req, res) => {
    try {
      const endpoint = await storage.getEndpoint(req.params.id);
      if (!endpoint) {
        return res.status(404).json({ message: "Endpoint not found" });
      }
      res.json(endpoint);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch endpoint" });
    }
  });

  app.post("/api/endpoints", async (req, res) => {
    try {
      const validatedData = insertEndpointSchema.parse(req.body);
      const endpoint = await storage.createEndpoint(validatedData);
      res.status(201).json(endpoint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid endpoint data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create endpoint" });
    }
  });

  app.put("/api/endpoints/:id", async (req, res) => {
    try {
      const validatedData = insertEndpointSchema.partial().parse(req.body);
      const endpoint = await storage.updateEndpoint(req.params.id, validatedData);
      res.json(endpoint);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid endpoint data", errors: error.errors });
      }
      if (error instanceof Error && error.message === "Endpoint not found") {
        return res.status(404).json({ message: "Endpoint not found" });
      }
      res.status(500).json({ message: "Failed to update endpoint" });
    }
  });

  app.delete("/api/endpoints/:id", async (req, res) => {
    try {
      await storage.deleteEndpoint(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete endpoint" });
    }
  });

  // Resource routes
  app.get("/api/endpoints/:endpointId/resources", async (req, res) => {
    try {
      const resources = await storage.getResources(req.params.endpointId);
      res.json(resources);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch resources" });
    }
  });

  app.post("/api/resources", async (req, res) => {
    try {
      const validatedData = insertResourceSchema.parse(req.body);
      const resource = await storage.createResource(validatedData);
      res.status(201).json(resource);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid resource data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create resource" });
    }
  });

  app.put("/api/resources/:id", async (req, res) => {
    try {
      const validatedData = insertResourceSchema.partial().parse(req.body);
      const resource = await storage.updateResource(req.params.id, validatedData);
      res.json(resource);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid resource data", errors: error.errors });
      }
      if (error instanceof Error && error.message === "Resource not found") {
        return res.status(404).json({ message: "Resource not found" });
      }
      res.status(500).json({ message: "Failed to update resource" });
    }
  });

  app.delete("/api/resources/:id", async (req, res) => {
    try {
      await storage.deleteResource(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete resource" });
    }
  });

  // Field routes
  app.get("/api/resources/:resourceId/fields", async (req, res) => {
    try {
      const fields = await storage.getFields(req.params.resourceId);
      res.json(fields);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch fields" });
    }
  });

  app.post("/api/fields", async (req, res) => {
    try {
      const validatedData = insertFieldSchema.parse(req.body);
      const field = await storage.createField(validatedData);
      res.status(201).json(field);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid field data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to create field" });
    }
  });

  app.put("/api/fields/:id", async (req, res) => {
    try {
      const validatedData = insertFieldSchema.partial().parse(req.body);
      const field = await storage.updateField(req.params.id, validatedData);
      res.json(field);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid field data", errors: error.errors });
      }
      if (error instanceof Error && error.message === "Field not found") {
        return res.status(404).json({ message: "Field not found" });
      }
      res.status(500).json({ message: "Failed to update field" });
    }
  });

  app.delete("/api/fields/:id", async (req, res) => {
    try {
      await storage.deleteField(req.params.id);
      res.status(204).send();
    } catch (error) {
      res.status(500).json({ message: "Failed to delete field" });
    }
  });

  // Stats and analytics routes
  app.get("/api/stats", async (req, res) => {
    try {
      const stats = await storage.getApiStats();
      res.json(stats);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch stats" });
    }
  });

  app.get("/api/requests/recent", async (req, res) => {
    try {
      const limit = req.query.limit ? parseInt(req.query.limit as string) : 10;
      const requests = await storage.getRecentRequests(limit);
      res.json(requests);
    } catch (error) {
      res.status(500).json({ message: "Failed to fetch recent requests" });
    }
  });

  app.post("/api/requests/log", async (req, res) => {
    try {
      const validatedData = insertApiRequestSchema.parse(req.body);
      const request = await storage.logApiRequest(validatedData);
      res.status(201).json(request);
    } catch (error) {
      if (error instanceof z.ZodError) {
        return res.status(400).json({ message: "Invalid request data", errors: error.errors });
      }
      res.status(500).json({ message: "Failed to log request" });
    }
  });

  // Dynamic API routes - Handle generated endpoints
  app.all("/api/v1/*", async (req, res) => {
    try {
      // Log the API request
      const endpointPath = req.path.replace("/api/v1/", "");
      
      // Find matching endpoint
      const endpoints = await storage.getEndpoints();
      const matchingEndpoint = endpoints.find(e => 
        e.basePath === endpointPath && 
        e.methods.includes(req.method) && 
        e.status === "active"
      );

      if (!matchingEndpoint) {
        await storage.logApiRequest({
          endpointId: "unknown",
          method: req.method,
          path: req.path,
          statusCode: 404,
          responseTime: 0,
        });
        return res.status(404).json({ message: "Endpoint not found" });
      }

      const startTime = Date.now();

      // Handle different HTTP methods
      switch (req.method) {
        case "GET":
          // Return empty array or object based on resource schema
          const responseTime = Date.now() - startTime;
          await storage.logApiRequest({
            endpointId: matchingEndpoint.id,
            method: req.method,
            path: req.path,
            statusCode: 200,
            responseTime,
          });
          res.json([]);
          break;

        case "POST":
          // Validate request body against schema
          const postResponseTime = Date.now() - startTime;
          await storage.logApiRequest({
            endpointId: matchingEndpoint.id,
            method: req.method,
            path: req.path,
            statusCode: 201,
            responseTime: postResponseTime,
          });
          res.status(201).json({ id: "generated-id", ...req.body });
          break;

        case "PUT":
        case "PATCH":
          const putResponseTime = Date.now() - startTime;
          await storage.logApiRequest({
            endpointId: matchingEndpoint.id,
            method: req.method,
            path: req.path,
            statusCode: 200,
            responseTime: putResponseTime,
          });
          res.json({ id: "generated-id", ...req.body });
          break;

        case "DELETE":
          const deleteResponseTime = Date.now() - startTime;
          await storage.logApiRequest({
            endpointId: matchingEndpoint.id,
            method: req.method,
            path: req.path,
            statusCode: 204,
            responseTime: deleteResponseTime,
          });
          res.status(204).send();
          break;

        default:
          res.status(405).json({ message: "Method not allowed" });
      }
    } catch (error) {
      res.status(500).json({ message: "Internal server error" });
    }
  });

  const httpServer = createServer(app);
  return httpServer;
}

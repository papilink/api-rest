import { type Endpoint, type Resource, type Field, type ApiRequest, type InsertEndpoint, type InsertResource, type InsertField, type InsertApiRequest, type EndpointWithResources, type ResourceWithFields, type ApiStats } from "@shared/schema";
import { randomUUID } from "crypto";

export interface IStorage {
  // Endpoint operations
  getEndpoints(): Promise<EndpointWithResources[]>;
  getEndpoint(id: string): Promise<EndpointWithResources | undefined>;
  createEndpoint(endpoint: InsertEndpoint): Promise<Endpoint>;
  updateEndpoint(id: string, endpoint: Partial<InsertEndpoint>): Promise<Endpoint>;
  deleteEndpoint(id: string): Promise<void>;

  // Resource operations
  getResources(endpointId: string): Promise<ResourceWithFields[]>;
  getResource(id: string): Promise<ResourceWithFields | undefined>;
  createResource(resource: InsertResource): Promise<Resource>;
  updateResource(id: string, resource: Partial<InsertResource>): Promise<Resource>;
  deleteResource(id: string): Promise<void>;

  // Field operations
  getFields(resourceId: string): Promise<Field[]>;
  createField(field: InsertField): Promise<Field>;
  updateField(id: string, field: Partial<InsertField>): Promise<Field>;
  deleteField(id: string): Promise<void>;

  // API request logging
  logApiRequest(request: InsertApiRequest): Promise<ApiRequest>;
  getApiStats(): Promise<ApiStats>;
  getRecentRequests(limit?: number): Promise<ApiRequest[]>;
}

export class MemStorage implements IStorage {
  private endpoints: Map<string, Endpoint>;
  private resources: Map<string, Resource>;
  private fields: Map<string, Field>;
  private apiRequests: Map<string, ApiRequest>;

  constructor() {
    this.endpoints = new Map();
    this.resources = new Map();
    this.fields = new Map();
    this.apiRequests = new Map();
  }

  async getEndpoints(): Promise<EndpointWithResources[]> {
    const endpointsArray = Array.from(this.endpoints.values());
    const result: EndpointWithResources[] = [];

    for (const endpoint of endpointsArray) {
      const resources = await this.getResources(endpoint.id);
      result.push({ ...endpoint, resources });
    }

    return result;
  }

  async getEndpoint(id: string): Promise<EndpointWithResources | undefined> {
    const endpoint = this.endpoints.get(id);
    if (!endpoint) return undefined;

    const resources = await this.getResources(id);
    return { ...endpoint, resources };
  }

  async createEndpoint(insertEndpoint: InsertEndpoint): Promise<Endpoint> {
    const id = randomUUID();
    const now = new Date();
    const endpoint: Endpoint = {
      ...insertEndpoint,
      id,
      createdAt: now,
      updatedAt: now,
      description: insertEndpoint.description ?? null,
      methods: (insertEndpoint.methods ?? []).map(m => String(m)) as string[],
      status: insertEndpoint.status ?? "draft",
    };
    this.endpoints.set(id, endpoint);
    return endpoint;
  }

  async updateEndpoint(id: string, updateData: Partial<InsertEndpoint>): Promise<Endpoint> {
    const existing = this.endpoints.get(id);
    if (!existing) throw new Error("Endpoint not found");

    const updated: Endpoint = {
      ...existing,
      ...updateData,
      updatedAt: new Date(),
      description: updateData.description !== undefined ? updateData.description ?? null : existing.description,
      methods: updateData.methods ? (updateData.methods ?? []).map(m => String(m)) as string[] : existing.methods,
    };
    this.endpoints.set(id, updated);
    return updated;
  }

  async deleteEndpoint(id: string): Promise<void> {
    this.endpoints.delete(id);
    // Delete related resources and fields
    const resources = Array.from(this.resources.values()).filter(r => r.endpointId === id);
    for (const resource of resources) {
      await this.deleteResource(resource.id);
    }
  }

  async getResources(endpointId: string): Promise<ResourceWithFields[]> {
    const resources = Array.from(this.resources.values()).filter(r => r.endpointId === endpointId);
    const result: ResourceWithFields[] = [];

    for (const resource of resources) {
      const fields = await this.getFields(resource.id);
      result.push({ ...resource, fields });
    }

    return result;
  }

  async getResource(id: string): Promise<ResourceWithFields | undefined> {
    const resource = this.resources.get(id);
    if (!resource) return undefined;

    const fields = await this.getFields(id);
    return { ...resource, fields };
  }

  async createResource(insertResource: InsertResource): Promise<Resource> {
    const id = randomUUID();
    const now = new Date();
    const resource: Resource = {
      ...insertResource,
      id,
      createdAt: now,
      updatedAt: now,
      schema: insertResource.schema, // Now properly typed from schema extension
    };
    this.resources.set(id, resource);
    return resource;
  }

  async updateResource(id: string, updateData: Partial<InsertResource>): Promise<Resource> {
    const existing = this.resources.get(id);
    if (!existing) throw new Error("Resource not found");

    const updated: Resource = {
      ...existing,
      ...updateData,
      updatedAt: new Date(),
      schema: updateData.schema || existing.schema, // Now properly typed from schema extension
    };
    this.resources.set(id, updated);
    return updated;
  }

  async deleteResource(id: string): Promise<void> {
    this.resources.delete(id);
    // Delete related fields
    const fields = Array.from(this.fields.values()).filter(f => f.resourceId === id);
    for (const field of fields) {
      this.fields.delete(field.id);
    }
  }

  async getFields(resourceId: string): Promise<Field[]> {
    return Array.from(this.fields.values())
      .filter(f => f.resourceId === resourceId)
      .sort((a, b) => (a.order || 0) - (b.order || 0));
  }

  async createField(insertField: InsertField): Promise<Field> {
    const id = randomUUID();
    const field: Field = { 
      ...insertField, 
      id,
      defaultValue: insertField.defaultValue ?? null,
      validation: insertField.validation ?? null,
      description: insertField.description ?? null,
      required: insertField.required ?? null,
      order: insertField.order ?? null,
    };
    this.fields.set(id, field);
    return field;
  }

  async updateField(id: string, updateData: Partial<InsertField>): Promise<Field> {
    const existing = this.fields.get(id);
    if (!existing) throw new Error("Field not found");

    const updated: Field = { ...existing, ...updateData };
    this.fields.set(id, updated);
    return updated;
  }

  async deleteField(id: string): Promise<void> {
    this.fields.delete(id);
  }

  async logApiRequest(insertRequest: InsertApiRequest): Promise<ApiRequest> {
    const id = randomUUID();
    const request: ApiRequest = {
      ...insertRequest,
      id,
      timestamp: new Date(),
      statusCode: insertRequest.statusCode || null,
      responseTime: insertRequest.responseTime || null,
    };
    this.apiRequests.set(id, request);
    return request;
  }

  async getApiStats(): Promise<ApiStats> {
    const endpoints = Array.from(this.endpoints.values());
    const requests = Array.from(this.apiRequests.values());
    
    const totalEndpoints = endpoints.length;
    const activeResources = Array.from(this.resources.values()).length;
    const apiRequests = requests.length;
    
    const successfulRequests = requests.filter(r => r.statusCode && r.statusCode < 400).length;
    const successRate = requests.length > 0 ? (successfulRequests / requests.length) * 100 : 100;

    return {
      totalEndpoints,
      activeResources,
      apiRequests,
      successRate,
    };
  }

  async getRecentRequests(limit = 10): Promise<ApiRequest[]> {
    return Array.from(this.apiRequests.values())
      .sort((a, b) => (b.timestamp?.getTime() || 0) - (a.timestamp?.getTime() || 0))
      .slice(0, limit);
  }
}

export const storage = new MemStorage();

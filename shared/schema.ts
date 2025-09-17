import { sql } from "drizzle-orm";
import { pgTable, text, varchar, boolean, jsonb, timestamp, integer } from "drizzle-orm/pg-core";
import { createInsertSchema } from "drizzle-zod";
import { z } from "zod";

export const endpoints = pgTable("endpoints", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  name: text("name").notNull(),
  basePath: text("base_path").notNull(),
  description: text("description"),
  methods: jsonb("methods").notNull().$type<string[]>(),
  status: text("status").notNull().default("draft"), // draft, active, inactive
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const resources = pgTable("resources", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull().references(() => endpoints.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  schema: jsonb("schema").notNull().$type<ResourceSchema>(),
  createdAt: timestamp("created_at").defaultNow(),
  updatedAt: timestamp("updated_at").defaultNow(),
});

export const fields = pgTable("fields", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  resourceId: varchar("resource_id").notNull().references(() => resources.id, { onDelete: "cascade" }),
  name: text("name").notNull(),
  type: text("type").notNull(), // string, number, boolean, date, array, object
  required: boolean("required").default(false),
  validation: jsonb("validation").$type<FieldValidation>(),
  defaultValue: text("default_value"),
  description: text("description"),
  order: integer("order").default(0),
});

export const apiRequests = pgTable("api_requests", {
  id: varchar("id").primaryKey().default(sql`gen_random_uuid()`),
  endpointId: varchar("endpoint_id").notNull().references(() => endpoints.id),
  method: text("method").notNull(),
  path: text("path").notNull(),
  statusCode: integer("status_code"),
  responseTime: integer("response_time"), // in milliseconds
  timestamp: timestamp("timestamp").defaultNow(),
});

// Type definitions
export interface ResourceSchema {
  type: "object";
  properties: Record<string, FieldSchema>;
  required: string[];
  additionalProperties: boolean;
}

export interface FieldSchema {
  type: string;
  format?: string;
  required?: boolean;
  description?: string;
  validation?: FieldValidation;
}

export interface FieldValidation {
  minLength?: number;
  maxLength?: number;
  min?: number;
  max?: number;
  pattern?: string;
  enum?: string[];
  format?: string;
}

// Zod schemas for JSONB fields
const fieldValidationZ = z.object({
  minLength: z.number().int().nonnegative().optional(),
  maxLength: z.number().int().nonnegative().optional(),
  min: z.number().optional(),
  max: z.number().optional(),
  pattern: z.string().optional(),
  enum: z.array(z.string()).optional(),
  format: z.string().optional(),
});

const fieldSchemaZ = z.object({
  type: z.string(),
  format: z.string().optional(),
  required: z.boolean().optional(),
  description: z.string().optional(),
  validation: fieldValidationZ.optional(),
});

const resourceSchemaZ = z.object({
  type: z.literal('object'),
  properties: z.record(fieldSchemaZ),
  required: z.array(z.string()),
  additionalProperties: z.boolean(),
});

// Insert schemas with proper JSONB typing
export const insertEndpointSchema = createInsertSchema(endpoints).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  methods: z.array(z.string()),
  description: z.string().nullable().optional(),
  status: z.string().optional(),
});

export const insertResourceSchema = createInsertSchema(resources).omit({
  id: true,
  createdAt: true,
  updatedAt: true,
}).extend({
  schema: resourceSchemaZ,
});

export const insertFieldSchema = createInsertSchema(fields).omit({
  id: true,
}).extend({
  validation: fieldValidationZ.nullish(),
  defaultValue: z.string().nullish(),
  description: z.string().nullish(),
  required: z.boolean().optional(),
  order: z.number().int().optional(),
});

export const insertApiRequestSchema = createInsertSchema(apiRequests).omit({
  id: true,
  timestamp: true,
});

// Types
export type InsertEndpoint = z.infer<typeof insertEndpointSchema>;
export type InsertResource = z.infer<typeof insertResourceSchema>;
export type InsertField = z.infer<typeof insertFieldSchema>;
export type InsertApiRequest = z.infer<typeof insertApiRequestSchema>;

export type Endpoint = typeof endpoints.$inferSelect;
export type Resource = typeof resources.$inferSelect;
export type Field = typeof fields.$inferSelect;
export type ApiRequest = typeof apiRequests.$inferSelect;

// Extended types with relations
export interface EndpointWithResources extends Endpoint {
  resources: ResourceWithFields[];
}

export interface ResourceWithFields extends Resource {
  fields: Field[];
}

export interface ApiStats {
  totalEndpoints: number;
  activeResources: number;
  apiRequests: number;
  successRate: number;
}

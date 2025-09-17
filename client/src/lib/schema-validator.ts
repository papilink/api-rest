import type { ResourceSchema, FieldValidation } from "@shared/schema";

export function validateJsonSchema(schema: ResourceSchema): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!schema || typeof schema !== "object") {
    errors.push("Schema must be an object");
    return { valid: false, errors };
  }

  if (schema.type !== "object") {
    errors.push("Root schema type must be 'object'");
  }

  if (!schema.properties || typeof schema.properties !== "object") {
    errors.push("Schema must have a 'properties' object");
  } else {
    // Validate each property
    Object.entries(schema.properties).forEach(([key, property]) => {
      if (typeof property !== "object") {
        errors.push(`Property '${key}' must be an object`);
        return;
      }

      if (!property.type) {
        errors.push(`Property '${key}' must have a type`);
      }

      const validTypes = ["string", "number", "boolean", "array", "object"];
      if (property.type && !validTypes.includes(property.type)) {
        errors.push(`Property '${key}' has invalid type '${property.type}'`);
      }
    });
  }

  if (schema.required && !Array.isArray(schema.required)) {
    errors.push("'required' must be an array");
  }

  if (schema.required && Array.isArray(schema.required)) {
    schema.required.forEach((field) => {
      if (typeof field !== "string") {
        errors.push("Required field names must be strings");
      } else if (!schema.properties[field]) {
        errors.push(`Required field '${field}' is not defined in properties`);
      }
    });
  }

  return { valid: errors.length === 0, errors };
}

export function validateFieldValue(value: any, type: string, validation?: FieldValidation): { valid: boolean; error?: string } {
  if (value === null || value === undefined) {
    return { valid: true }; // Allow null/undefined values, required validation is separate
  }

  switch (type) {
    case "string":
      if (typeof value !== "string") {
        return { valid: false, error: "Value must be a string" };
      }
      
      if (validation?.minLength && value.length < validation.minLength) {
        return { valid: false, error: `String must be at least ${validation.minLength} characters` };
      }
      
      if (validation?.maxLength && value.length > validation.maxLength) {
        return { valid: false, error: `String must be at most ${validation.maxLength} characters` };
      }
      
      if (validation?.pattern && !new RegExp(validation.pattern).test(value)) {
        return { valid: false, error: "String does not match required pattern" };
      }
      
      if (validation?.enum && !validation.enum.includes(value)) {
        return { valid: false, error: `Value must be one of: ${validation.enum.join(", ")}` };
      }
      
      if (validation?.format === "email" && !isValidEmail(value)) {
        return { valid: false, error: "Invalid email format" };
      }
      
      break;

    case "number":
      const num = typeof value === "string" ? parseFloat(value) : value;
      if (typeof num !== "number" || isNaN(num)) {
        return { valid: false, error: "Value must be a number" };
      }
      
      if (validation?.min !== undefined && num < validation.min) {
        return { valid: false, error: `Number must be at least ${validation.min}` };
      }
      
      if (validation?.max !== undefined && num > validation.max) {
        return { valid: false, error: `Number must be at most ${validation.max}` };
      }
      
      break;

    case "boolean":
      if (typeof value !== "boolean") {
        return { valid: false, error: "Value must be a boolean" };
      }
      break;

    case "date":
      const date = new Date(value);
      if (isNaN(date.getTime())) {
        return { valid: false, error: "Invalid date format" };
      }
      break;

    case "array":
      if (!Array.isArray(value)) {
        return { valid: false, error: "Value must be an array" };
      }
      break;

    case "object":
      if (typeof value !== "object" || Array.isArray(value)) {
        return { valid: false, error: "Value must be an object" };
      }
      break;

    default:
      return { valid: false, error: `Unknown field type: ${type}` };
  }

  return { valid: true };
}

export function validateRequestBody(body: any, schema: ResourceSchema): { valid: boolean; errors: string[] } {
  const errors: string[] = [];

  if (!body || typeof body !== "object") {
    errors.push("Request body must be an object");
    return { valid: false, errors };
  }

  // Check required fields
  if (schema.required) {
    schema.required.forEach((field) => {
      if (!(field in body) || body[field] === null || body[field] === undefined) {
        errors.push(`Required field '${field}' is missing`);
      }
    });
  }

  // Validate each property
  Object.entries(body).forEach(([key, value]) => {
    const propertySchema = schema.properties[key];
    if (!propertySchema) {
      if (!schema.additionalProperties) {
        errors.push(`Unknown field '${key}'`);
      }
      return;
    }

    const validation = validateFieldValue(value, propertySchema.type, propertySchema.validation);
    if (!validation.valid) {
      errors.push(`Field '${key}': ${validation.error}`);
    }
  });

  return { valid: errors.length === 0, errors };
}

function isValidEmail(email: string): boolean {
  const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
  return emailRegex.test(email);
}

export function generateSampleData(schema: ResourceSchema): any {
  const sample: any = {};

  Object.entries(schema.properties).forEach(([key, property]) => {
    switch (property.type) {
      case "string":
        if (property.format === "email") {
          sample[key] = "example@domain.com";
        } else if (key.toLowerCase().includes("name")) {
          sample[key] = "Example Name";
        } else {
          sample[key] = "Sample text";
        }
        break;
      case "number":
        sample[key] = 42;
        break;
      case "boolean":
        sample[key] = true;
        break;
      case "date":
        sample[key] = new Date().toISOString();
        break;
      case "array":
        sample[key] = [];
        break;
      case "object":
        sample[key] = {};
        break;
      default:
        sample[key] = null;
    }
  });

  return sample;
}

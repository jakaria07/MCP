import axios from "axios";
import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

/**
 * REFLECTION ENGINE - Automatically discovers ASP.NET Core API endpoints
 * 
 * How it works:
 * 1. Connects to ASP.NET Core API
 * 2. Reads OpenAPI/Swagger documentation
 * 3. Extracts endpoint information
 * 4. Converts to apiMetadata.json format
 * 5. Saves metadata (no manual work needed!)
 */

const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

export class ReflectionEngine {
  constructor(apiBaseUrl) {
    this.apiBaseUrl = apiBaseUrl;
    this.openApiSpec = null;
    this.endpoints = [];
  }

  /**
   * Step 1: Connect to ASP.NET Core and fetch OpenAPI spec
   */
  async fetchOpenApiSpec() {
    try {
      console.log("🔍 Fetching OpenAPI specification from ASP.NET Core...");
      
      // Try common OpenAPI endpoints
      const possibleEndpoints = [
        "/openapi/v1.json",
        "/swagger/v1/swagger.json",
        "/.well-known/openapi.json",
      ];

      let spec = null;
      for (const endpoint of possibleEndpoints) {
        try {
          const response = await axios.get(`${this.apiBaseUrl}${endpoint}`, {
            timeout: 5000,
          });
          spec = response.data;
          console.log(`✅ Found OpenAPI spec at: ${endpoint}`);
          break;
        } catch (e) {
          // Try next endpoint
        }
      }

      if (!spec) {
        throw new Error(
          "Could not find OpenAPI spec. Make sure ASP.NET Core API has OpenAPI enabled."
        );
      }

      this.openApiSpec = spec;
      return true;
    } catch (error) {
      console.error(`❌ Failed to fetch OpenAPI spec: ${error.message}`);
      return false;
    }
  }

  /**
   * Step 2: Extract endpoint information from OpenAPI spec
   */
  extractEndpoints() {
    if (!this.openApiSpec || !this.openApiSpec.paths) {
      console.error("❌ No paths found in OpenAPI spec");
      return [];
    }

    console.log("🔎 Extracting endpoints from OpenAPI spec...");

    this.endpoints = [];

    // Loop through each path in the OpenAPI spec
    for (const [pathName, pathItem] of Object.entries(this.openApiSpec.paths)) {
      // Loop through each HTTP method
      for (const [method, operation] of Object.entries(pathItem)) {
        if (!["get", "post", "put", "delete", "patch"].includes(method)) {
          continue;
        }

        // Extract basic info
        const endpoint = {
          path: pathName,
          method: method.toUpperCase(),
          name: this.generateToolName(pathName, method),
          description: operation.summary || operation.description || `${method.toUpperCase()} ${pathName}`,
          parameters: this.extractParameters(operation),
        };

        this.endpoints.push(endpoint);
      }
    }

    console.log(`✨ Extracted ${this.endpoints.length} endpoints`);
    return this.endpoints;
  }

  /**
   * Generate a tool name from path and method
   * Example: POST /api/visitors/create -> createVisitor
   */
  generateToolName(path, method) {
    // Extract meaningful parts from path
    const parts = path.split("/").filter((p) => p && p !== "api");
    
    if (parts.length === 0) return `${method.toLowerCase()}`;

    // Last part usually defines the action
    const lastPart = parts[parts.length - 1];
    const resource = parts[parts.length - 2] || "resource";

    // Map HTTP methods to action verbs
    const actionMap = {
      POST: "create",
      PUT: "update",
      DELETE: "delete",
      PATCH: "patch",
      GET: "get",
    };

    // Special handling for common patterns
    if (lastPart === "create") return `create${this.capitalize(resource)}`;
    if (lastPart === "approve") return `approve${this.capitalize(resource)}`;
    if (lastPart === "history") return `get${this.capitalize(resource)}History`;
    if (lastPart === "delete") return `delete${this.capitalize(resource)}`;

    // Default: action + resource
    const action = actionMap[method.toUpperCase()] || method.toLowerCase();
    return `${action}${this.capitalize(resource)}`;
  }

  /**
   * Extract parameters from OpenAPI operation
   */
  extractParameters(operation) {
    const parameters = [];

    if (!operation.requestBody && !operation.parameters) {
      return parameters;
    }

    // Extract from requestBody (for POST/PUT)
    if (operation.requestBody) {
      const schema = this.getSchemaFromRequestBody(operation.requestBody);
      if (schema && schema.properties) {
        for (const [propName, propSchema] of Object.entries(schema.properties)) {
          parameters.push({
            name: propName,
            type: this.mapOpenApiType(propSchema.type),
            required: schema.required?.includes(propName) || false,
            description: propSchema.description || propName,
          });
        }
      }
    }

    // Extract from parameters (for query/path)
    if (operation.parameters) {
      for (const param of operation.parameters) {
        parameters.push({
          name: param.name,
          type: this.mapOpenApiType(param.schema?.type || "string"),
          required: param.required || false,
          description: param.description || param.name,
        });
      }
    }

    return parameters;
  }

  /**
   * Get schema from requestBody
   */
  getSchemaFromRequestBody(requestBody) {
    if (!requestBody || !requestBody.content) return null;

    // Try JSON content type
    const jsonContent = requestBody.content["application/json"];
    if (jsonContent && jsonContent.schema) {
      return this.resolveSchema(jsonContent.schema);
    }

    return null;
  }

  /**
   * Resolve schema references
   */
  resolveSchema(schema) {
    if (schema.$ref) {
      // Handle $ref like "#/components/schemas/CreateVisitorRequest"
      const refPath = schema.$ref.replace("#/", "").split("/");
      let resolved = this.openApiSpec;
      for (const part of refPath) {
        resolved = resolved[part];
      }
      return resolved;
    }
    return schema;
  }

  /**
   * Map OpenAPI types to JavaScript types
   */
  mapOpenApiType(openApiType) {
    const typeMap = {
      string: "string",
      integer: "number",
      number: "number",
      boolean: "boolean",
      array: "array",
      object: "object",
    };

    return typeMap[openApiType] || "string";
  }

  /**
   * Capitalize first letter
   */
  capitalize(str) {
    return str.charAt(0).toUpperCase() + str.slice(1);
  }

  /**
   * Step 3: Generate metadata file content
   */
  generateMetadata() {
    const metadata = {
      baseUrl: this.apiBaseUrl,
      endpoints: this.endpoints,
    };

    return metadata;
  }

  /**
   * Step 4: Save metadata to file
   */
  async saveMetadata(outputPath) {
    try {
      console.log(`💾 Saving metadata to: ${outputPath}`);

      const metadata = this.generateMetadata();
      const jsonContent = JSON.stringify(metadata, null, 2);

      fs.writeFileSync(outputPath, jsonContent, "utf-8");

      console.log(`✅ Metadata saved successfully!`);
      return true;
    } catch (error) {
      console.error(`❌ Failed to save metadata: ${error.message}`);
      return false;
    }
  }

  /**
   * Main flow: Discover and generate
   */
  async reflect() {
    console.log("\n" + "=".repeat(60));
    console.log("🪞 REFLECTION ENGINE - Discovering API Endpoints");
    console.log("=".repeat(60) + "\n");

    // Step 1: Fetch OpenAPI spec
    const specFetched = await this.fetchOpenApiSpec();
    if (!specFetched) return false;

    // Step 2: Extract endpoints
    this.extractEndpoints();

    // Step 3 & 4: Generate and save metadata
    const outputPath = path.join(__dirname, "apiMetadata.json");
    const saved = await this.saveMetadata(outputPath);

    if (saved) {
      console.log("\n" + "=".repeat(60));
      console.log("✨ Reflection Complete!");
      console.log(`📊 Discovered ${this.endpoints.length} endpoints`);
      console.log("=".repeat(60) + "\n");
    }

    return saved;
  }

  /**
   * Display discovered endpoints
   */
  displayEndpoints() {
    console.log("\n📋 Discovered Endpoints:\n");
    this.endpoints.forEach((endpoint, index) => {
      console.log(`${index + 1}. ${endpoint.method} ${endpoint.path}`);
      console.log(`   Tool: ${endpoint.name}`);
      console.log(`   Description: ${endpoint.description}`);
      console.log(
        `   Parameters: ${endpoint.parameters.length > 0 ? endpoint.parameters.map((p) => p.name).join(", ") : "none"}`
      );
      console.log();
    });
  }
}

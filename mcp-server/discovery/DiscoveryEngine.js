import fs from "fs";
import path from "path";
import { fileURLToPath } from "url";

// Get current directory (ESM compatibility)
const __filename = fileURLToPath(import.meta.url);
const __dirname = path.dirname(__filename);

/**
 * DISCOVERY ENGINE - Automatically generates MCP tools from API metadata
 * 
 * How it works:
 * 1. Reads apiMetadata.json (describes what endpoints exist)
 * 2. Converts each endpoint into an MCP tool definition
 * 3. Returns array of tools in OpenAI format
 */

export class DiscoveryEngine {
  constructor(metadataPath) {
    this.metadataPath = metadataPath;
    this.metadata = null;
    this.tools = [];
  }

  /**
   * Load metadata from JSON file
   * This file contains all the API endpoint information
   */
  loadMetadata() {
    try {
      console.log("📖 Loading API metadata...");
      const data = fs.readFileSync(this.metadataPath, "utf-8");
      this.metadata = JSON.parse(data);
      console.log(`✅ Loaded ${this.metadata.endpoints.length} endpoints`);
      return true;
    } catch (error) {
      console.error("❌ Failed to load metadata:", error.message);
      return false;
    }
  }

  /**
   * Convert endpoint metadata into MCP tool format
   * MCP format is what OpenAI/Ollama understands
   */
  convertEndpointToTool(endpoint) {
    // Build the parameters object for the tool
    const properties = {};
    const required = [];

    endpoint.parameters.forEach((param) => {
      properties[param.name] = {
        type: param.type,
        description: param.description,
      };

      if (param.required) {
        required.push(param.name);
      }
    });

    // Return in MCP function format
    return {
      type: "function",
      function: {
        name: endpoint.name,
        description: endpoint.description,
        parameters: {
          type: "object",
          properties: properties,
          required: required,
        },
      },
    };
  }

  /**
   * Discover all tools by converting metadata
   */
  discoverTools() {
    if (!this.metadata) {
      console.error("❌ Metadata not loaded. Call loadMetadata() first.");
      return [];
    }

    console.log("🔍 Discovering tools from metadata...");
    this.tools = this.metadata.endpoints.map((endpoint) =>
      this.convertEndpointToTool(endpoint)
    );

    console.log(`✨ Discovered ${this.tools.length} tools:`);
    this.tools.forEach((tool) => {
      console.log(`   - ${tool.function.name}: ${tool.function.description}`);
    });

    return this.tools;
  }

  /**
   * Get the discovered tools
   */
  getTools() {
    return this.tools;
  }

  /**
   * Get metadata for a specific tool (useful for handlers)
   */
  getToolMetadata(toolName) {
    return this.metadata?.endpoints.find((e) => e.name === toolName);
  }
}

// Default initialization
const defaultMetadataPath = path.join(__dirname, "apiMetadata.json");
export const discoveryEngine = new DiscoveryEngine(defaultMetadataPath);

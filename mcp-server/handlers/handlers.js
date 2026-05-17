import axios from "axios";
import { discoveryEngine } from "../discovery/DiscoveryEngine.js";

/**
 * DISCOVERY-BASED HANDLER
 * 
 * Instead of hardcoding which endpoint to call for each tool,
 * this gets the endpoint info from the discovery engine.
 */

export async function handleToolCall(toolName, args) {
  // Get the endpoint info from discovery engine
  const endpointMetadata = discoveryEngine.getToolMetadata(toolName);

  if (!endpointMetadata) {
    throw new Error(`Tool "${toolName}" not found in API metadata`);
  }

  const { baseUrl } = discoveryEngine.metadata;
  const { path: endpoint, method } = endpointMetadata;
  const url = `${baseUrl}${endpoint}`;

  console.log(`📤 Calling: ${method} ${endpoint}`);

  try {
    // Make the API call based on the HTTP method
    if (method.toUpperCase() === "GET") {
      return await axios.get(url);
    } else if (method.toUpperCase() === "POST") {
      return await axios.post(url, args);
    } else if (method.toUpperCase() === "PUT") {
      return await axios.put(url, args);
    } else if (method.toUpperCase() === "DELETE") {
      return await axios.delete(url);
    }
  } catch (error) {
    console.error(`❌ API call failed: ${error.message}`);
    throw error;
  }
}

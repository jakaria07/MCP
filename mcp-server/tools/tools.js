import { discoveryEngine } from "../discovery/DiscoveryEngine.js";

// Initialize discovery engine
discoveryEngine.loadMetadata();
const discoveredTools = discoveryEngine.discoverTools();

export const tools = discoveredTools;

/**
 * BEFORE: Tools were hardcoded ❌
 * NOW: Tools are auto-discovered from apiMetadata.json ✅
 * 
 * If you add a new endpoint to ASP.NET Core:
 * 1. Add it to apiMetadata.json
 * 2. Restart the server
 * 3. Tool is automatically available!
 */

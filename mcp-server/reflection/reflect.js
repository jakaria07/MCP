#!/usr/bin/env node

/**
 * REFLECTION ENGINE CLI
 * 
 * Run this to automatically discover your ASP.NET Core API endpoints
 * and generate apiMetadata.json
 * 
 * Usage:
 *   node reflect.js                          (uses http://localhost:5142)
 *   node reflect.js http://your-api-url:port
 */

import { ReflectionEngine } from "./ReflectionEngine.js";
import dotenv from "dotenv";

dotenv.config();

// Get API URL from arguments or environment or default
const apiUrl =
  process.argv[2] ||
  process.env.BACKEND_API_URL ||
  "http://localhost:5142";

console.log(`🚀 Starting Reflection Engine`);
console.log(`📡 Target API: ${apiUrl}\n`);

// Create and run reflection engine
const reflectionEngine = new ReflectionEngine(apiUrl);

const success = await reflectionEngine.reflect();

if (success) {
  // Display what was discovered
  reflectionEngine.displayEndpoints();

  console.log("💡 Next Steps:");
  console.log("1. The apiMetadata.json has been generated/updated");
  console.log("2. Restart your MCP server: node index.js");
  console.log("3. Your tools are now automatically available!\n");
} else {
  console.error("\n❌ Reflection failed. Please check:");
  console.error("- ASP.NET Core API is running on: " + apiUrl);
  console.error("- API has OpenAPI enabled in Program.cs");
  console.error("- Check firewall/network connectivity\n");
  process.exit(1);
}

import axios from "axios";
import readline from "readline";
import { tools } from "./tools/tools.js";
import { handleToolCall } from "./handlers/handlers.js";

// Ollama configuration
const OLLAMA_BASE_URL = "http://localhost:11434";
const MODEL = "phi3:mini"; // Change if using different model
const messages = [];

// System prompt for Ollama
const SYSTEM_PROMPT = `You are an AI assistant that helps manage visitors using a tool-based system.
You MUST respond ONLY with valid JSON when users ask about visitors.

IMPORTANT: When user asks to:
- Create visitor: Return ONLY: {"tool_calls": [{"function": {"name": "createVisitor", "arguments": ["name", "purpose"]}}]}
- Approve/show/list/display visitors (regardless of filters like approved/pending): Return ONLY: {"tool_calls": [{"function": {"name": "getVisitorHistory", "arguments": []}}]}

NOTE: Do NOT call approveVisitor for show/list/display requests. Those are for VIEWING visitors, not approving them.

DO NOT add any explanatory text before or after the JSON. 
DO NOT add markdown code blocks. 
ONLY output the raw JSON object.

For other questions, respond naturally.`;

// Health check function
async function checkOllamaHealth() {
  try {
    console.log("🔍 Checking Ollama connection...");
    const response = await axios.get(`${OLLAMA_BASE_URL}/api/tags`, { timeout: 5000 });
    
    if (response.data && response.data.models) {
      console.log(`✅ Ollama is running with ${response.data.models.length} model(s)`);
      const modelExists = response.data.models.some(m => m.name.includes(MODEL.split(":")[0]));
      if (modelExists) {
        console.log(`✅ Model '${MODEL}' is available`);
      } else {
        console.warn(`⚠️  Model '${MODEL}' not found. Available models: ${response.data.models.map(m => m.name).join(", ")}`);
      }
      return true;
    }
  } catch (error) {
    console.error(`❌ Cannot reach Ollama at ${OLLAMA_BASE_URL}`);
    console.error("   Make sure Ollama is running: ollama serve");
    return false;
  }
}

// Normalize arguments to proper format based on tool
function normalizeArguments(toolName, args) {
  // If args is already an object, return it
  if (typeof args === "object" && !Array.isArray(args)) {
    return args;
  }

  // If args is an array, convert based on tool name
  if (Array.isArray(args)) {
    switch (toolName) {
      case "createVisitor":
        return { name: args[0], purpose: args[1] };
      case "approveVisitor":
        return { id: args[0] };
      case "getVisitorHistory":
        return {};
      default:
        return args[0] || {};
    }
  }

  return args;
}

// Extract tool calls from text response
function extractToolCalls(text) {
  const toolCalls = [];
  
  // First, try to extract JSON from markdown code blocks
  const mdJsonMatches = text.match(/```(?:json)?\s*([\s\S]*?)```/g);
  
  if (mdJsonMatches) {
    for (const mdBlock of mdJsonMatches) {
      const jsonContent = mdBlock.replace(/```(?:json)?\s*/g, '').replace(/```/g, '');
      try {
        const parsed = JSON.parse(jsonContent);
        if (parsed.tool_calls && Array.isArray(parsed.tool_calls)) {
          toolCalls.push(...parsed.tool_calls);
        }
      } catch (e) {
        // Continue to next block
      }
    }
  }
  
  // If no tool calls found in markdown, try raw JSON
  if (toolCalls.length === 0) {
    try {
      // Try to find and parse raw JSON object
      const jsonMatch = text.match(/\{[\s\S]*"tool_calls"[\s\S]*\}/);
      if (jsonMatch) {
        const parsed = JSON.parse(jsonMatch[0]);
        if (parsed.tool_calls && Array.isArray(parsed.tool_calls)) {
          toolCalls.push(...parsed.tool_calls);
        }
      }
    } catch (e) {
      // Skip if not valid JSON
    }
  }
  
  return toolCalls;
}

// Detect filter keywords in user input
function detectFilter(userInput) {
  const input = userInput.toLowerCase();
  if (input.includes("approved")) return "Approved";
  if (input.includes("pending")) return "Pending";
  return null;
}

// Filter visitors by status
function filterVisitors(visitors, status) {
  if (!status || !Array.isArray(visitors)) return visitors;
  return visitors.filter(v => v.status.toLowerCase() === status.toLowerCase());
}

async function chat(userInput) {
  console.log(`\n🤖 Processing: "${userInput}"`);
  
  messages.push({ role: "user", content: userInput });

  // Detect filter keyword
  const statusFilter = detectFilter(userInput);

  try {
    // Call Ollama
    const response = await axios.post(
      `${OLLAMA_BASE_URL}/api/chat`,
      {
        model: MODEL,
        messages: [
          { role: "system", content: SYSTEM_PROMPT },
          ...messages,
        ],
        stream: false,
      },
      { 
        timeout: 180000,
        headers: { "Content-Type": "application/json" }
      }
    );

    const assistantMessage = response.data.message.content;
    
    // Extract tool calls
    const toolCalls = extractToolCalls(assistantMessage);

    if (toolCalls.length > 0) {
      console.log("🔧 AI wants to call tools:");
      
      let toolsFailed = false;

      for (const toolCall of toolCalls) {
        const name = toolCall.function.name;
        const rawArgs = toolCall.function.arguments;
        const normalizedArgs = normalizeArguments(name, rawArgs);

        console.log(`   - Calling ${name} with:`, normalizedArgs);

        try {
          let result = await handleToolCall(name, normalizedArgs);
          
          // Apply status filter if needed
          if (statusFilter && Array.isArray(result.data)) {
            result.data = filterVisitors(result.data, statusFilter);
          }
          
          console.log(`✅ ${name} successful:`, result.data);

          messages.push({
            role: "assistant",
            content: assistantMessage,
          });
          messages.push({
            role: "user",
            content: `Tool ${name} executed. Result: ${JSON.stringify(result.data)}`,
          });
        } catch (error) {
          console.log(`❌ ${name} failed:`, error.message);
          toolsFailed = true;
        }
      }

      if (!toolsFailed) {
        console.log("\n💬 Response: Visitor operation completed successfully!\n");
      } else {
        console.log("\n⚠️  Some operations failed. Check above for details.\n");
      }
      
      return;
    }

    // No tool calls, just a regular response
    messages.push({
      role: "assistant",
      content: assistantMessage,
    });
    
    console.log(`💬 Response: ${assistantMessage}\n`);
  
  } catch (error) {
    console.log("❌ Error occurred:");
    
    if (error.code === "ECONNREFUSED") {
      console.log("Cannot connect to Ollama. Make sure Ollama is running: ollama serve");
    } else if (error.code === "ENOTFOUND") {
      console.log("Cannot find Ollama host. Check your OLLAMA_BASE_URL setting");
    } else if (error.message.includes("timeout")) {
      console.log("Request timed out. Ollama might be busy or the model is still loading");
    } else {
      console.log(`Message: ${error.message}`);
    }
    console.log();
  }
}

// CLI Interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log("\n🚀 Ollama MCP Visitor Assistant Started");
console.log(`📦 Using model: ${MODEL}`);
console.log(`🌐 Endpoint: ${OLLAMA_BASE_URL}`);

// Check Ollama health before starting
const isHealthy = await checkOllamaHealth();
if (!isHealthy) {
  process.exit(1);
}

console.log("\n💬 Type your commands:");
console.log("   • 'create a visitor named [name] for [purpose]'");
console.log("   • 'show visitor history' or 'get all visitors'");
console.log("   • 'show approved visitors' or 'show pending visitors'");
console.log("   • 'approve visitor [id]'");
console.log("   • 'exit' to quit\n");

rl.on("line", async (input) => {
  if (input.toLowerCase() === "exit" || input.toLowerCase() === "quit") {
    console.log("\n👋 Goodbye!\n");
    rl.close();
    process.exit(0);
  }
  await chat(input);
});

rl.on("close", () => {
  process.exit(0);
});

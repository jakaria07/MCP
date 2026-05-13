import readline from "readline";
import { tools } from "./tools/tools.js";
import { handleToolCall } from "./handlers/handlers.js";

// Mock AI responses
function mockAIResponse(userInput) {
  const input = userInput.toLowerCase();
  
  if (input.includes("create") && input.includes("visitor")) {
    const nameMatch = userInput.match(/(\w+)\s+(?:for|who|is)/i);
    const purposeMatch = userInput.match(/(?:for|who|is)\s+(.+?)(?:\s|$)/i);
    
    const name = nameMatch ? nameMatch[1] : "Unknown";
    const purpose = purposeMatch ? purposeMatch[1] : "visiting";
    
    return {
      tool_calls: [{
        id: "mock_call_1",
        function: {
          name: "createVisitor",
          arguments: JSON.stringify({ name, purpose })
        }
      }]
    };
  }
  
  if (input.includes("approve") || input.includes("approve visitor")) {
    const idMatch = userInput.match(/(\d+)/);
    const id = idMatch ? parseInt(idMatch[1]) : 1;
    
    return {
      tool_calls: [{
        id: "mock_call_2",
        function: {
          name: "approveVisitor",
          arguments: JSON.stringify({ id })
        }
      }]
    };
  }
  
  if (input.includes("history") || input.includes("show") || input.includes("all visitors")) {
    return {
      tool_calls: [{
        id: "mock_call_3",
        function: {
          name: "getVisitorHistory",
          arguments: JSON.stringify({})
        }
      }]
    };
  }
  
  return {
    content: "I can help you create visitors, approve visitors, or show visitor history. Try commands like 'create a visitor named John for meeting' or 'show visitor history'."
  };
}

// Mock chat function
const messages = [];

async function chat(userInput) {
  console.log(`\n🤖 Processing: "${userInput}"`);
  
  messages.push({ role: "user", content: userInput });
  
  // Mock AI response
  const mockResponse = mockAIResponse(userInput);
  
  if (mockResponse.tool_calls) {
    console.log("🔧 AI wants to call tools:");
    
    for (const toolCall of mockResponse.tool_calls) {
      const name = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);
      
      console.log(`   - Calling ${name} with:`, args);
      
      try {
        const result = await handleToolCall(name, args);
        console.log(`✅ ${name} successful:`, result.data);
        
        messages.push({
          role: "tool",
          tool_call_id: toolCall.id,
          content: JSON.stringify(result.data),
        });
      } catch (error) {
        console.log(`❌ ${name} failed:`, error.message);
      }
    }
    
    console.log("\n💬 Response: Visitor operation completed successfully!");
  } else {
    console.log(`\n💬 Response: ${mockResponse.content}`);
  }
}

// CLI Interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

console.log("🚀 MCP Server (Mock Mode) - No OpenAI API required!");
console.log("Try commands like:");
console.log("  - 'create a visitor named Rahim for interview'");
console.log("  - 'approve visitor 123'");
console.log("  - 'show visitor history'");
console.log("  - 'get all visitors'\n");

rl.on("line", async (input) => {
  if (input.trim() === 'exit') {
    rl.close();
    return;
  }
  await chat(input);
});

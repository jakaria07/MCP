import OpenAI from "openai";
import dotenv from "dotenv";
import readline from "readline";
import { tools } from "./tools/tools.js";
import { handleToolCall } from "./handlers/handlers.js";

dotenv.config();

const openai = new OpenAI({
  apiKey: process.env.OPENAI_API_KEY,
});

// Step 5: Chat Loop (Core Logic)
const messages = [];

async function chat(userInput) {
  messages.push({ role: "user", content: userInput });

  const response = await openai.chat.completions.create({
    model: "gpt-4o-mini",
    messages,
    tools,
  });

  const message = response.choices[0].message;

  // If AI wants to call a tool
  if (message.tool_calls) {
    // Step 1: Add the assistant's message with tool_calls (REQUIRED by OpenAI)
    messages.push({
      role: "assistant",
      content: message.content,
      tool_calls: message.tool_calls,
    });

    // Step 2: Add tool results for each tool call
    for (const toolCall of message.tool_calls) {
      const name = toolCall.function.name;
      const args = JSON.parse(toolCall.function.arguments);

      const result = await handleToolCall(name, args);

      messages.push({
        role: "tool",
        tool_call_id: toolCall.id,
        content: JSON.stringify(result.data),
      });
    }

    // Ask AI again with tool result
    const finalResponse = await openai.chat.completions.create({
      model: "gpt-4o-mini", // updated to use the same model as the first call
      messages,
    });

    console.log(finalResponse.choices[0].message.content);
  } else {
    console.log(message.content);
  }
}

// Step 6: Simple CLI Interface
const rl = readline.createInterface({
  input: process.stdin,
  output: process.stdout,
});

rl.on("line", async (input) => {
  await chat(input);
});
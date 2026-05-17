# 🚀 Running MCP Server with OpenAI

## Prerequisites

1. **OpenAI API Key** - Get from https://platform.openai.com/api-keys
2. **ASP.NET Core Backend** - Running on `http://localhost:5142`
3. **Node.js** - v18 or higher

## Setup Steps

### Step 1: Set Up Environment Variables

Create a `.env` file in the `mcp-server/` directory:

```bash
cp .env.example .env
```

Then edit `.env` and add your OpenAI API key:

```
OPENAI_API_KEY=sk-proj-your-actual-key-here
BACKEND_API_URL=http://localhost:5142
```

### Step 2: Install Dependencies

```bash
npm install
```

### Step 3: Start the Backend API

In another terminal, navigate to `VisitorApi/` and run:

```bash
dotnet run
```

You should see output like:
```
info: Microsoft.Hosting.Lifetime[14]
      Now listening on: http://localhost:5142
```

### Step 4: Run the MCP Server

In the `mcp-server/` directory:

```bash
node index.js
```

## How It Works

1. **Type a command** in plain English:
   ```
   Create a visitor named John Doe for a meeting
   ```

2. **AI processes your request**:
   - OpenAI model decides which tool to call
   - Discovery Engine provides the tool definitions

3. **Tool is executed**:
   - Handler looks up endpoint info from Discovery Engine
   - Makes HTTP call to ASP.NET Core API
   - Returns result to AI

4. **AI generates response**:
   ```
   Visitor John Doe has been created successfully with ID: 1
   ```

## Discovery Engine Features

The **Discovery Engine** automatically:
- Reads endpoint definitions from `discovery/apiMetadata.json`
- Generates MCP tools for OpenAI
- Routes tool calls to the correct API endpoints

### Adding a New Endpoint

1. Edit `discovery/apiMetadata.json`
2. Add your new endpoint definition
3. Restart `node index.js`
4. Tool is immediately available!

No code changes needed! 🎉

## Files Structure

```
mcp-server/
├── index.js                      # Main entry point (uses OpenAI)
├── index-ollama.js               # Alternative Ollama version
├── .env.example                  # Environment variables template
├── package.json
├── discovery/
│   ├── DiscoveryEngine.js       # Auto-discovers tools from metadata
│   ├── apiMetadata.json          # API endpoint definitions
│   └── README.md                 # Discovery Engine documentation
├── tools/
│   └── tools.js                  # Auto-generated tool definitions
├── handlers/
│   └── handlers.js               # Handles tool execution
└── config/
    └── config.js                 # Configuration
```

## Troubleshooting

### "OPENAI_API_KEY is missing"
- Make sure `.env` file exists in `mcp-server/` directory
- Verify your API key is correct

### "Cannot reach backend API"
- Make sure `dotnet run` is running in `VisitorApi/` directory
- Verify it's listening on `http://localhost:5142`

### "Module not found" errors
- Run `npm install` in `mcp-server/` directory
- Clear Node cache: `rm -r node_modules` then reinstall

## Ready to Go! 🚀

You're all set! The Discovery Engine will automatically handle tool generation and routing.

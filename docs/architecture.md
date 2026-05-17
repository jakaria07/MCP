# MCP Visitor Management System - Architecture Documentation

## 📋 Table of Contents
1. [Project Overview](#project-overview)
2. [Architecture Diagram](#architecture-diagram)
3. [Technology Stack](#technology-stack)
4. [Detailed Architecture](#detailed-architecture)
5. [Data Flow](#data-flow)
6. [Component Details](#component-details)
7. [Design Decisions & Rationale](#design-decisions--rationale)
8. [Deployment](#deployment)

---

## 🎯 Project Overview

The **MCP Visitor Management System** is a learning/demo project that demonstrates how to build an **AI-powered assistant using Model Context Protocol (MCP)**. It enables natural language interaction with a backend system for managing visitor records using **automatic API discovery and tool generation**.

### Key Features
- ✅ **Natural Language Interface** - Users interact with OpenAI using plain English
- ✅ **Automated Tool Calling** - OpenAI intelligently calls backend APIs via auto-generated MCP tools
- ✅ **Automatic Discovery** - Reflection Engine auto-discovers ASP.NET Core endpoints from OpenAPI specs
- ✅ **Auto-Generated Tools** - Discovery Engine automatically creates MCP tools from metadata
- ✅ **Visitor Management** - Create, approve, and view visitors
- ✅ **Clean Architecture** - Automatic API discovery eliminates manual tool maintenance
- ✅ **No Manual Configuration** - Add endpoints in backend, reflection discovers them automatically

---

## 🏗️ Architecture Diagram

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERACTION LAYER                        │
│                  (Natural Language Input)                        │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              AI REASONING LAYER (OpenAI + gpt-4o-mini)          │
│                     Cloud-based LLM                              │
│                                                                 │
│  • Understands user intent                                      │
│  • Selects appropriate tool to call                             │
│  • Processes tool results                                       │
│  • Generates natural language responses                         │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MCP SERVER LAYER (Node.js)                      │
│         AUTO-DISCOVERY & AUTO-GENERATED TOOLS                   │
│                                                                 │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  🪞 REFLECTION ENGINE                                  │   │
│  │  • Fetches OpenAPI spec from ASP.NET Core             │   │
│  │  • Parses endpoints & parameters automatically        │   │
│  │  • Generates apiMetadata.json                         │   │
│  │  • One command: node reflection/reflect.js            │   │
│  └────────────────┬───────────────────────────────────────┘   │
│                   │ (generates)                                 │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  📄 API Metadata (apiMetadata.json)                    │   │
│  │  • Endpoint paths & HTTP methods                       │   │
│  │  • Parameters & types (auto-extracted)                 │   │
│  │  • Tool names (auto-generated)                         │   │
│  │  • Single source of truth                              │   │
│  └────────────────┬───────────────────────────────────────┘   │
│                   │ (reads)                                     │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  🔍 DISCOVERY ENGINE                                   │   │
│  │  • Reads apiMetadata.json                              │   │
│  │  • Converts to MCP tool format                         │   │
│  │  • Exports to OpenAI                                   │   │
│  │  (DiscoveryEngine.js)                                  │   │
│  └────────────────┬───────────────────────────────────────┘   │
│                   │ (provides tools)                            │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  Tool Definitions (tools.js)                           │   │
│  │  • createVisitor(name, purpose)                        │   │
│  │  • approveVisitor(id)                                  │   │
│  │  • getVisitorHistory()                                 │   │
│  │  (auto-generated from metadata)                        │   │
│  └────────────────┬───────────────────────────────────────┘   │
│                   │ (handles tool calls)                        │
│                   ▼                                             │
│  ┌────────────────────────────────────────────────────────┐   │
│  │  Tool Handlers (handlers.js)                           │   │
│  │  • Queries DiscoveryEngine for endpoint info           │   │
│  │  • Maps tool calls to HTTP requests                    │   │
│  │  • Dynamic argument routing                            │   │
│  │  • Response formatting                                 │   │
│  └────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              REST API LAYER (ASP.NET Core)                       │
│         OpenAPI-Enabled Backend (Exposed for Reflection)        │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  OpenAPI Endpoint: GET /openapi/v1.json                 │  │
│  │  (Reflection Engine reads this automatically)           │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────────┐  │
│  │  API Endpoints                                           │  │
│  │  POST   /api/visitors/create      ─┐                    │  │
│  │  POST   /api/visitors/approve     ─┼─► VisitorService  │  │
│  │  GET    /api/visitors/history     ─┘                    │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────────┐  │
│  │  Business Logic (VisitorService)                         │  │
│  │  • Create visitor (status: Pending)                      │  │
│  │  • Approve visitor (status: Approved)                    │  │
│  │  • Retrieve visitor history                              │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   DATA STORAGE LAYER                            │
│              In-Memory List (List<Visitor>)                     │
│                                                                 │
│  Data Model:                                                    │
│  ├── id: int                                                    │
│  ├── name: string                                               │
│  ├── purpose: string                                            │
│  ├── status: string (Pending | Approved)                        │
│  └── createdAt: DateTime                                        │
└─────────────────────────────────────────────────────────────────┘
```

---

## 💾 Technology Stack

| Layer | Technology | Version | Purpose | Why Chosen? |
|-------|-----------|---------|---------|------------|
| **AI/LLM** | OpenAI | gpt-4o-mini | Cloud-based LLM inference | Powerful, reliable, excellent tool calling support |
| **API Discovery** | Reflection Engine | Custom | Automatic API endpoint discovery | Eliminates manual tool maintenance |
| **Tool Generation** | Discovery Engine | Custom | Auto-generates MCP tools from metadata | Scalable, dynamic tool creation |
| **MCP Server** | Node.js | v18+ | Tool definitions & handlers | JavaScript ecosystem, axios for HTTP, lightweight |
| **Backend API** | ASP.NET Core | .NET 10.0 | REST API endpoints with OpenAPI | Modern, type-safe, exposes OpenAPI specs |
| **OpenAPI Spec** | OpenAPI 3.0 | 3.0.x | API specification format | Standard for API documentation, used by Reflection Engine |
| **Data Store** | In-Memory List | N/A | Temporary storage | Simple for demo/learning, no DB setup needed |
| **HTTP Client** | axios | ^1.16.0 | API communication | Promise-based, clean syntax |
| **Config Management** | dotenv + ES Modules | Node.js native | Environment & config storage | Secure API key management |

*Note: Using pure axios instead of full Express framework for simplicity

---

## 🔍 Detailed Architecture

### Layer 1: API Discovery (Reflection Engine)

Before MCP server starts, the Reflection Engine auto-discovers endpoints:

```
ASP.NET Core API (running on :5142)
        ↓
Reflection Engine queries: GET /openapi/v1.json
        ↓
Parsing: Extract endpoints, methods, parameters
        ↓
Generation: Create tool names & schemas
        ↓
Save: Write discovery/apiMetadata.json
        ↓
DiscoveryEngine reads metadata
        ↓
MCP Tools ready for OpenAI
```

**Key Point:** This happens once (or when you run `node reflection/reflect.js` again). No manual tool editing needed!

### Layer 2: User Interaction → AI Layer

```
User Input (Natural Language)
        ↓
OpenAI Endpoint (https://api.openai.com/v1/chat/completions)
        ↓
Sends: Messages + Auto-Generated Tools
        ↓
gpt-4o-mini Model Processing
        ↓
JSON Response (Tool Calls)
```

**Flow Details:**
1. User types: `"create a visitor named John for meeting"`
2. OpenAI receives auto-generated tools from Discovery Engine
3. OpenAI calls appropriate tool:
   ```json
   {
     "tool_calls": [{
       "id": "call_abc123",
       "type": "function",
       "function": {
         "name": "createVisitor",
         "arguments": "{\"name\": \"John\", \"purpose\": \"meeting\"}"
       }
     }]
   }
   ```

### Layer 3: MCP Server with Auto-Discovery (Node.js)

**File Structure:**
```
mcp-server/
├── index.js              ← Main entry (OpenAI integration) ✨
├── index-ollama.js       ← Alternative (Ollama)
├── index-mock.js         ← Fallback (regex-based)
├── package.json
│
├── reflection/           ← NEW: API Discovery Layer
│   ├── ReflectionEngine.js    ← Auto-discovers endpoints
│   ├── reflect.js             ← CLI to run engine
│   └── README.md
│
├── discovery/            ← NEW: Tool Generation Layer
│   ├── DiscoveryEngine.js     ← Reads metadata, creates tools
│   ├── apiMetadata.json       ← Auto-generated (no manual edit!)
│   └── README.md
│
├── tools/
│   └── tools.js          ← Auto-generated tools (via DiscoveryEngine)
│
├── handlers/
│   └── handlers.js       ← Routes calls via DiscoveryEngine metadata
│
└── config/
    └── config.js         ← Backend URLs
```

**Responsibility:**
1. **Reflection Layer** (auto-discovery):
   - Fetch OpenAPI spec from ASP.NET Core
   - Extract endpoints & parameters
   - Generate metadata file

2. **Discovery Layer** (tool generation):
   - Read generated metadata
   - Convert to MCP tool format
   - Export tools to OpenAI

3. **Execution Layer** (tool handling):
   - Extract tool calls from OpenAI response
   - Query DiscoveryEngine for endpoint info
   - Make dynamic HTTP calls
   - Format responses
   - Send back to OpenAI for final response

### Layer 4: Backend API with OpenAPI (ASP.NET Core)

**File Structure:**
```
VisitorApi/
├── Program.cs                    ← Dependency injection, OpenAPI config ✨
├── Controllers/
│   └── VisitorsController.cs    ← HTTP endpoints (OpenAPI documented)
├── Services/
│   └── VisitorService.cs        ← Business logic
├── Models/
│   └── Visitor.cs               ← Data model
└── appsettings.json
```

**OpenAPI Exposure:**
- Automatically exposes metadata at: `GET /openapi/v1.json`
- Reflection Engine reads this to discover endpoints
- No manual configuration needed!

**API Endpoints:**

| Method | Endpoint | Request | Response | Discovery |
|--------|----------|---------|----------|----------|
| POST | `/api/visitors/create` | `{name, purpose}` | `{id, name, purpose, status: "Pending", createdAt}` | ✅ Auto-discovered |
| POST | `/api/visitors/approve` | `{id}` | `{id, name, purpose, status: "Approved", createdAt}` | ✅ Auto-discovered |
| GET | `/api/visitors/history` | — | `[{visitor1}, {visitor2}, ...]` | ✅ Auto-discovered |

### Layer 5: Data Storage

**In-Memory Implementation:**
```csharp
public class VisitorService
{
    private readonly List<Visitor> _visitors = new();
    private int _idCounter = 1;
    
    // Create → Add to list with auto-incremented ID
    // Approve → Update status to "Approved"
    // GetAll → Return entire list
}
```

**Why In-Memory?**
- ✅ Simple, no database setup
- ✅ Perfect for learning/demo
- ✅ Data persists during app session
- ✅ Fast (no I/O overhead)
- ❌ Data lost on restart (acceptable for demo)

---

## 🔄 Data Flow Example

### Scenario: User says "create a visitor named Asif for interview"

```
┌─ SETUP PHASE (One-time or when endpoints change)
│  ├─ ASP.NET Core running with OpenAPI enabled
│  ├─ Run: node reflection/reflect.js
│  │  └─ Fetches /openapi/v1.json
│  │  └─ Discovers all endpoints automatically
│  │  └─ Generates apiMetadata.json
│  └─ DiscoveryEngine reads metadata → Creates MCP tools
│
└─ EXECUTION PHASE (Every user interaction)
   │
   ├─ Step 1: Input Processing
   │  User Input: "create a visitor named Asif for interview"
   │
   ├─ Step 2: AI Processing (OpenAI)
   │  OpenAI Endpoint: https://api.openai.com/v1/chat/completions
   │  Tools Sent: Auto-generated via DiscoveryEngine
   │  LLM Response: 
   │  {
   │    "tool_calls": [{
   │      "function": {
   │        "name": "createVisitor",
   │        "arguments": "{\"name\": \"Asif\", \"purpose\": \"interview\"}"
   │      }
   │    }]
   │  }
   │
   ├─ Step 3: Tool Extraction (MCP Server - index.js)
   │  Extract: tool_calls[0]
   │  Parse Args: {name: "Asif", purpose: "interview"}
   │  Add assistant message to history (OpenAI requirement!)
   │
   ├─ Step 4: Route via DiscoveryEngine (handlers.js)
   │  Query: discoveryEngine.getToolMetadata("createVisitor")
   │  Get: {path: "/api/visitors/create", method: "POST", ...}
   │  URL: http://localhost:5142/api/visitors/create
   │
   ├─ Step 5: Backend Call (HTTP)
   │  POST http://localhost:5142/api/visitors/create
   │  Body: {"name": "Asif", "purpose": "interview"}
   │
   ├─ Step 6: Processing (VisitorService)
   │  Create Visitor:
   │  {
   │    id: 1,
   │    name: "Asif",
   │    purpose: "interview",
   │    status: "Pending",
   │    createdAt: "2026-05-12T13:21:16Z"
   │  }
   │  Add to _visitors list
   │
   ├─ Step 7: Response Handling
   │  Tool Result: Success with visitor data
   │  Add tool result to message history
   │
   ├─ Step 8: Final AI Processing
   │  OpenAI processes tool result
   │  Generates natural language response
   │
   └─ Step 9: Display Result
      💬 "Visitor Asif has been created successfully with ID: 1"
```

**Key Improvement:** The reflection/discovery process eliminates manual tool definition entirely!

---

## 📦 Component Details

### 1. Reflection Engine (ReflectionEngine.js)

**What it does:**
- Fetches OpenAPI spec from ASP.NET Core (`GET /openapi/v1.json`)
- Parses all endpoints, methods, parameters
- Generates tool names intelligently (e.g., `POST /api/visitors/create` → `createVisitor`)
- Converts OpenAPI types to JavaScript types
- Saves to `discovery/apiMetadata.json`

**Key Methods:**
```javascript
fetchOpenApiSpec()     // Connect to ASP.NET Core, get spec
extractEndpoints()     // Parse paths, methods, parameters
generateToolName()     // Create smart tool names
saveMetadata()         // Write apiMetadata.json
reflect()             // Run complete discovery
```

**Why:** Eliminates manual metadata maintenance. Add endpoint in backend → Run once → Tool is available!

### 2. Discovery Engine (DiscoveryEngine.js)

**What it does:**
- Reads `apiMetadata.json` (generated by ReflectionEngine)
- Converts each endpoint to MCP function format
- Provides tools to OpenAI
- Stores metadata in memory for tool execution

**Key Methods:**
```javascript
loadMetadata()         // Read apiMetadata.json
discoverTools()        // Convert to MCP format
getTools()            // Return tool array
getToolMetadata()     // Get endpoint info for a tool
```

**Why:** Separates metadata loading from tool generation. Single source of truth.

### 3. Tool Definitions (tools.js)

**Now auto-generated!** No manual editing needed.

```javascript
import { discoveryEngine } from "../discovery/DiscoveryEngine.js";

discoveryEngine.loadMetadata();
const discoveredTools = discoveryEngine.discoverTools();

export const tools = discoveredTools;  // Auto-generated tools
```

**Before:** Hardcoded tools
**Now:** Dynamic tools from metadata

### 4. Tool Handlers (handlers.js)

**Now uses DiscoveryEngine for routing!**

```javascript
export async function handleToolCall(toolName, args) {
  const endpointMetadata = discoveryEngine.getToolMetadata(toolName);
  const { path, method } = endpointMetadata;
  const url = `${baseUrl}${path}`;
  
  // Make call based on HTTP method
  if (method === "GET") return axios.get(url);
  if (method === "POST") return axios.post(url, args);
  // ... etc
}
```

**Why:** Dynamic routing. No switch statements. New endpoints work automatically.

### 5. API Metadata (apiMetadata.json)

**Auto-generated file** containing:
```json
{
  "baseUrl": "http://localhost:5142",
  "endpoints": [
    {
      "path": "/api/visitors/create",
      "method": "POST",
      "name": "createVisitor",
      "description": "Create a new visitor record",
      "parameters": [
        { "name": "name", "type": "string", "required": true }
      ]
    }
  ]
}
```

**Why:** Single source of truth for API structure. Generated automatically by ReflectionEngine.

---

## 🎓 Design Decisions & Rationale

| Decision | What | Why |
|----------|------|-----|
| **OpenAI API** | Use gpt-4o-mini | Powerful, reliable, excellent tool calling, production-ready |
| **Reflection Engine** | Auto-discover API endpoints | Eliminates manual metadata maintenance, scalable |
| **Discovery Engine** | Auto-generate MCP tools | Dynamic tool creation, single source of truth |
| **OpenAPI Standard** | ASP.NET Core exposes /openapi/v1.json | Industry standard, Reflection Engine can parse it |
| **In-Memory Storage** | No database | Simplicity for learning, fast, no setup overhead |
| **Tool-Based Approach** | Reflection → Discovery → Tools | Completely automated MCP tool pipeline |
| **Node.js for MCP** | JavaScript ecosystem | Lightweight, axios for HTTP, easy prototyping |
| **.NET for Backend** | ASP.NET Core with OpenAPI | Type safety, performance, native OpenAPI support |
| **Simple REST API** | No auth, no versioning | Demo project, learning focus |
| **Metadata Caching** | Load once, reuse | Performance, metadata doesn't change frequently |
| **Dynamic Routing** | Use metadata for routing | No hardcoded endpoints, truly scalable |

---

## 🚀 Deployment

### Development Setup

**Prerequisites:**
```
• Node.js v18+
• .NET 10.0 SDK
• OpenAI API Key (get from https://platform.openai.com/api-keys)
```

**Environment Setup:**
```bash
cd mcp-server
cp .env.example .env
# Edit .env and add your OpenAI API key
```

**Running the System:**

1. **Start Backend (Terminal 1)**
   ```powershell
   cd VisitorApi
   dotnet run
   # Backend runs on http://localhost:5142
   # OpenAPI spec at: http://localhost:5142/openapi/v1.json
   ```

2. **Run Reflection Engine (Terminal 2) - ONE TIME**
   ```powershell
   cd mcp-server
   node reflection/reflect.js
   # Discovers all endpoints automatically
   # Generates: discovery/apiMetadata.json
   ```

3. **Start MCP Server with OpenAI (Terminal 3)**
   ```powershell
   cd mcp-server
   npm install  # if not already done
   node index.js
   ```

4. **Interact**
   ```
   > create a visitor named John for meeting
   > show pending visitors
   > approve visitor 1
   > show visitor history
   ```

### Port Configuration

| Service | Port | Purpose |
|---------|------|---------|
| **OpenAI API** | 443 (HTTPS) | Cloud LLM API |
| **ASP.NET Backend** | 5142 | REST API endpoints |
| **MCP Server** | stdin/stdout | Interactive CLI (no network port) |

### When to Re-Run Reflection Engine

| Scenario | Action |
|----------|--------|
| First time setup | `node reflection/reflect.js` |
| Added new endpoint to backend | `node reflection/reflect.js` |
| Modified endpoint parameters | `node reflection/reflect.js` |
| Updated endpoint descriptions | `node reflection/reflect.js` |
| No backend changes | No need to run |

---

## 📊 Performance Considerations

| Component | Performance | Notes |
|-----------|-------------|-------|
| **OpenAI API** | ~500ms-2s per call | Cloud-based, includes network latency |
| **Reflection Engine** | ~1-2s (one-time) | Fetches and parses OpenAPI spec |
| **Discovery Engine** | <1ms per lookup | In-memory metadata lookup |
| **MCP Server** | <10ms for routing | Lightweight JavaScript |
| **Backend API** | <5ms per request | In-memory operations, no DB latency |
| **Overall Response** | 1-3 seconds | OpenAI API dominates timing |

---

## 🔐 Security Considerations (Not Implemented - Learning Project)

For production, add:
- ❌ API Key validation (currently in .env)
- ❌ Authentication for backend (JWT, OAuth)
- ❌ Input validation & sanitization
- ❌ Rate limiting on backend
- ❌ CORS policies
- ❌ Error message sanitization
- ❌ Logging & monitoring
- ❌ Audit trail for visitor operations

**Current Implementation:**
- ✅ OpenAI API key stored in `.env` (not in code)
- ✅ Local backend (no public exposure)
- ⚠️ No input validation (demo only)
- ⚠️ No rate limiting

---

## 📚 Learning Value

This project demonstrates:

1. **MCP Concept** - How AI models use tools/functions to interact with external systems
2. **Automatic API Discovery** - Reflection Engine auto-discovers endpoints from OpenAPI specs
3. **Dynamic Tool Generation** - Discovery Engine auto-generates MCP tools without manual work
4. **Layered Architecture** - Clear separation: UI → AI → MCP (with auto-discovery) → Backend → Data
5. **Tool Calling with OpenAI** - OpenAI's native tool calling with auto-generated tools
6. **REST API with OpenAPI** - ASP.NET Core exposing standard OpenAPI documentation
7. **Metadata-Driven Design** - Single source of truth (apiMetadata.json) drives everything
8. **Integration Patterns** - How different technologies communicate through automated discovery

---

## 🔗 File References

**MCP Server (Node.js):**
- [index.js](../mcp-server/index.js) - Main MCP server with OpenAI
- [index-ollama.js](../mcp-server/index-ollama.js) - Alternative Ollama version
- [reflection/ReflectionEngine.js](../mcp-server/reflection/ReflectionEngine.js) - Auto-discovers endpoints
- [reflection/reflect.js](../mcp-server/reflection/reflect.js) - CLI tool to run discovery
- [discovery/DiscoveryEngine.js](../mcp-server/discovery/DiscoveryEngine.js) - Auto-generates tools
- [discovery/apiMetadata.json](../mcp-server/discovery/apiMetadata.json) - Auto-generated metadata
- [tools/tools.js](../mcp-server/tools/tools.js) - Auto-generated tool definitions
- [handlers/handlers.js](../mcp-server/handlers/handlers.js) - Tool execution with discovery
- [config/config.js](../mcp-server/config/config.js) - Configuration
- [.env.example](../mcp-server/.env.example) - Environment template

**Backend API (ASP.NET Core):**
- [Program.cs](../VisitorApi/Program.cs) - ASP.NET setup with OpenAPI
- [VisitorsController.cs](../VisitorApi/Controllers/VisitorsController.cs) - API endpoints
- [VisitorService.cs](../VisitorApi/Services/VisitorService.cs) - Business logic
- [Visitor.cs](../VisitorApi/Models/Visitor.cs) - Data model

**Documentation:**
- [reflection/README.md](../mcp-server/reflection/README.md) - Reflection Engine docs
- [discovery/README.md](../mcp-server/discovery/README.md) - Discovery Engine docs
- [reflection/QUICKSTART.md](../mcp-server/reflection/QUICKSTART.md) - Quick start guide

---

## 📝 Version History

- **v1.0** (May 2026) - Initial architecture with Ollama integration
- **v2.0** (May 2026) - Added Reflection + Discovery Engines with OpenAI
  - ✨ Reflection Engine for automatic API discovery
  - ✨ Discovery Engine for automatic tool generation
  - ✨ OpenAI integration with gpt-4o-mini
  - ✨ Dynamic metadata-driven architecture
  - ✨ Zero manual tool maintenance

---

**Created for Learning & Demonstration Purposes** 🎓

## 🎯 Architecture Evolution

### Before (v1.0)
```
Ollama LLM
    ↓
Handcoded Tools in tools.js
    ↓
Handcoded Handlers
    ↓
ASP.NET Backend

Maintenance: Manual ❌
```

### After (v2.0)
```
OpenAI API
    ↓
🪞 ReflectionEngine (auto-discovers endpoints)
    ↓
📄 apiMetadata.json (auto-generated)
    ↓
🔍 DiscoveryEngine (auto-generates tools)
    ↓
🛠️ Auto-generated Tools
    ↓
📞 Dynamic Handlers
    ↓
ASP.NET Backend with OpenAPI

Maintenance: Automatic ✨
```

**Key Improvement:** Add endpoint in backend → Run reflection → Tool available. No code changes needed!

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

The **MCP Visitor Management System** is a learning/demo project that demonstrates how to build an **AI-powered assistant using Model Context Protocol (MCP)**. It enables natural language interaction with a backend system for managing visitor records.

### Key Features
- ✅ **Natural Language Interface** - Users interact with AI using plain English
- ✅ **Automated Tool Calling** - AI intelligently calls backend APIs via MCP tools
- ✅ **Visitor Management** - Create, approve, and view visitors
- ✅ **Local LLM Support** - Uses Ollama (Phi3 mini) for privacy & zero API costs
- ✅ **Clean Separation** - Frontend (AI) clearly separated from backend logic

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
│                 AI REASONING LAYER (Ollama)                      │
│              Local LLM (Phi3 Mini - 3.8B params)                │
│                                                                 │
│  • Understands user intent                                      │
│  • Detects which tool to call                                   │
│  • Formats JSON responses                                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MCP SERVER LAYER (Node.js)                      │
│                    Tool Definitions & Handlers                   │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
│  │  Tool Definitions (tools.js)                             │  │
│  │  • createVisitor(name, purpose)                          │  │
│  │  • approveVisitor(id)                                    │  │
│  │  • getVisitorHistory()                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────────┐  │
│  │  Tool Handlers (handlers.js)                             │  │
│  │  • Maps tool calls to HTTP requests                      │  │
│  │  • Argument normalization                                │  │
│  │  • Response formatting                                   │  │
│  └──────────────────────────────────────────────────────────┘  │
│                             │                                   │
│  ┌──────────────────────────▼──────────────────────────────┐  │
│  │  Configuration (config.js)                               │  │
│  │  • Backend API endpoints                                 │  │
│  │  • Base URLs                                             │  │
│  └──────────────────────────────────────────────────────────┘  │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              REST API LAYER (ASP.NET Core)                       │
│              Backend Services & Controllers                      │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐  │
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
| **AI/LLM** | Ollama + Phi3:mini | 3.8B params | Local LLM inference | Free, privacy-focused, runs on CPU, perfect for learning |
| **MCP Server** | Node.js + Express* | v18+ | Tool definitions & handlers | JavaScript ecosystem, axios for HTTP, lightweight |
| **Backend API** | ASP.NET Core | .NET 10.0 | REST API endpoints | Modern, type-safe, excellent performance |
| **Data Store** | In-Memory List | N/A | Temporary storage | Simple for demo/learning, no DB setup needed |
| **HTTP Client (MCP)** | axios | ^1.16.0 | API communication | Promise-based, clean syntax |
| **Config Management** | ES Modules | Node.js native | Configuration storage | Simple, native, no dependencies |

*Note: Using pure axios/fetch instead of full Express framework for simplicity

---

## 🔍 Detailed Architecture

### Layer 1: User Interaction → AI Layer

```
User Input (Natural Language)
        ↓
Ollama Endpoint (http://localhost:11434)
        ↓
System Prompt Processing
        ↓
Model Inference (Phi3 Mini)
        ↓
JSON Response (Tool Calls)
```

**Flow Details:**
1. User types: `"create a visitor named John for meeting"`
2. System prompt instructs Ollama to return JSON with tool call
3. Ollama generates: 
   ```json
   {
     "tool_calls": [{
       "function": {
         "name": "createVisitor",
         "arguments": ["John", "meeting"]
       }
     }]
   }
   ```

### Layer 2: MCP Server (Node.js)

**File Structure:**
```
mcp-server/
├── index-ollama.js       ← Main entry (Ollama integration)
├── index-mock.js         ← Fallback mock implementation
├── index.js              ← OpenAI version (reference)
├── package.json
├── tools/
│   └── tools.js          ← Tool definitions
├── handlers/
│   └── handlers.js       ← Tool execution logic
└── config/
    └── config.js         ← Backend URLs
```

**Responsibility:**
- Extract tool calls from AI response
- Normalize arguments (handle array/object conversion)
- Call backend APIs via axios
- Filter results (e.g., approved/pending visitors)
- Format output for user display

### Layer 3: Backend API (ASP.NET Core)

**File Structure:**
```
VisitorApi/
├── Program.cs                    ← Dependency injection, app config
├── Controllers/
│   └── VisitorsController.cs    ← HTTP endpoints
├── Services/
│   └── VisitorService.cs        ← Business logic
├── Models/
│   └── Visitor.cs               ← Data model
└── appsettings.json
```

**API Endpoints:**

| Method | Endpoint | Request | Response |
|--------|----------|---------|----------|
| POST | `/api/visitors/create` | `{name, purpose}` | `{id, name, purpose, status: "Pending", createdAt}` |
| POST | `/api/visitors/approve` | `{id}` | `{id, name, purpose, status: "Approved", createdAt}` |
| GET | `/api/visitors/history` | — | `[{visitor1}, {visitor2}, ...]` |

### Layer 4: Data Storage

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
┌─ Step 1: Input Processing
│  User Input: "create a visitor named Asif for interview"
│  Detected Filter: None
│
├─ Step 2: AI Processing (Ollama)
│  System Prompt: "You are an AI that manages visitors..."
│  LLM Response: 
│  {
│    "tool_calls": [{
│      "function": {
│        "name": "createVisitor",
│        "arguments": ["Asif", "interview"]
│      }
│    }]
│  }
│
├─ Step 3: Tool Extraction (MCP Server)
│  Extract: tool_calls[0]
│  Normalize Args: {name: "Asif", purpose: "interview"}
│
├─ Step 4: Backend Call (HTTP)
│  POST http://localhost:5142/api/visitors/create
│  Body: {"name": "Asif", "purpose": "interview"}
│
├─ Step 5: Processing (VisitorService)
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
└─ Step 6: Response Display
   ✅ createVisitor successful:
   {
     id: 1,
     name: "Asif",
     purpose: "interview",
     status: "Pending",
     createdAt: "2026-05-12T13:21:16Z"
   }
   
   💬 Response: Visitor operation completed successfully!
```

---

## 📦 Component Details

### 1. Tool Definitions (tools.js)

Defines what tools the AI can call with their schemas:

```javascript
{
  type: "function",
  function: {
    name: "createVisitor",
    description: "Create a new visitor",
    parameters: {
      type: "object",
      properties: {
        name: { type: "string" },
        purpose: { type: "string" }
      },
      required: ["name", "purpose"]
    }
  }
}
```

**Why:** Clear schema helps AI understand exactly what parameters to send.

### 2. Tool Handlers (handlers.js)

Maps tool calls to HTTP requests:

```javascript
case "createVisitor":
  return axios.post(`${apiUrl}${endpoints.createVisitor}`, args);
```

**Why:** Decouples AI layer from backend implementation details.

### 3. System Prompt

Instructions for Ollama on how to behave:

```
When user asks to:
- Create visitor: Return ONLY: 
  {"tool_calls": [{"function": {"name": "createVisitor", "arguments": ["name", "purpose"]}}]}
- Show approved/pending visitors: Call getVisitorHistory (apply client-side filter)
- DO NOT add explanatory text or markdown code blocks
```

**Why:** Keeps responses structured and predictable.

### 4. Argument Normalization

```javascript
function normalizeArguments(toolName, args) {
  if (Array.isArray(args)) {
    case "createVisitor":
      return { name: args[0], purpose: args[1] };  // Array → Object
  }
}
```

**Why:** LLMs sometimes output arrays; backend expects objects.

### 5. Status Filtering

```javascript
function filterVisitors(visitors, status) {
  return visitors.filter(v => v.status.toLowerCase() === status.toLowerCase());
}
```

**Why:** When user says "show approved visitors", we fetch all then filter client-side (since backend doesn't have query params).

---

## 🎓 Design Decisions & Rationale

| Decision | What | Why |
|----------|------|-----|
| **Local LLM (Ollama)** | Use Phi3:mini instead of OpenAI | Free, no API keys, privacy, offline capable, educational |
| **In-Memory Storage** | No database | Simplicity for learning, fast, no setup overhead |
| **Tool-Based Approach** | Define tools → AI calls them | This is MCP concept, clean separation, scalable |
| **Node.js for MCP** | JavaScript ecosystem | Lightweight, axios for HTTP, easy prototyping |
| **.NET for Backend** | ASP.NET Core | Type safety, performance, modern framework, C# strength |
| **Simple REST API** | No auth, no versioning | Demo project, not production |
| **Client-Side Filtering** | Filter in MCP server | No backend query logic needed, learning focus |
| **Markdown JSON Handling** | Parse ```json blocks | LLMs often wrap JSON in markdown code blocks |

---

## 🚀 Deployment

### Development Setup

**Prerequisites:**
```
• Node.js v18+
• .NET 10.0 SDK
• Ollama + phi3:mini model installed
```

**Running the System:**

1. **Start Backend (Terminal 1)**
   ```powershell
   cd VisitorApi
   dotnet run
   # Backend runs on http://localhost:5142
   ```

2. **Start Ollama (Terminal 2)**
   ```powershell
   ollama serve
   # Ollama runs on http://localhost:11434
   ```

3. **Start MCP Server (Terminal 3)**
   ```powershell
   cd mcp-server
   node index-ollama.js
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
| **Ollama** | 11434 | Local LLM API |
| **ASP.NET Backend** | 5142 | REST API endpoints |
| **MCP Server** | stdin/stdout | Interactive CLI (no network port) |

---

## 📊 Performance Considerations

| Component | Performance | Notes |
|-----------|-------------|-------|
| **Ollama (Phi3:mini)** | ~500ms-2s per inference | CPU-based on typical hardware; first run slower |
| **MCP Server** | <10ms for routing | Lightweight JavaScript |
| **Backend API** | <5ms per request | In-memory operations, no DB latency |
| **Overall Response** | 1-3 seconds | LLM dominates timing |

---

## 🔐 Security Considerations (Not Implemented - Learning Project)

For production, add:
- ❌ Authentication (JWT, OAuth)
- ❌ Input validation & sanitization
- ❌ Rate limiting
- ❌ CORS policies
- ❌ Error message sanitization
- ❌ Logging & monitoring

---

## 📚 Learning Value

This project demonstrates:

1. **MCP Concept** - How AI models use tools/functions to interact with external systems
2. **Layered Architecture** - Clear separation: UI → AI → MCP → Backend → Data
3. **Tool Calling** - AI understanding intent and calling appropriate functions
4. **Local LLMs** - Building with Ollama instead of paid APIs
5. **REST API Design** - Simple, RESTful backend
6. **Integration Patterns** - How different technologies communicate

---

## 🔗 File References

- [index-ollama.js](../mcp-server/index-ollama.js) - Main MCP server implementation
- [tools.js](../mcp-server/tools/tools.js) - Tool definitions
- [handlers.js](../mcp-server/handlers/handlers.js) - Tool execution
- [config.js](../mcp-server/config/config.js) - Configuration
- [Program.cs](../VisitorApi/Program.cs) - ASP.NET setup
- [VisitorsController.cs](../VisitorApi/Controllers/VisitorsController.cs) - API endpoints
- [VisitorService.cs](../VisitorApi/Services/VisitorService.cs) - Business logic

---

## 📝 Version History

- **v1.0** (May 2026) - Initial architecture with Ollama integration
- **Alternatives Included** - index-mock.js (regex), index.js (OpenAI)

---

**Created for Learning & Demonstration Purposes** 🎓

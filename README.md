# MCP Visitor Management System

A learning/demo project demonstrating how to build an **AI-powered assistant using Model Context Protocol (MCP)**. This system enables natural language interaction with a backend for managing visitor records.

## 🎯 Overview

This project showcases the integration of AI models with external systems through the Model Context Protocol (MCP). It demonstrates **automatic API discovery and tool generation** - no manual tool definitions needed! Users interact using plain English, while OpenAI intelligently calls auto-discovered backend APIs.

### Key Features

- ✅ **Natural Language Interface** - Interact using plain English commands
- ✅ **Automatic API Discovery** - Reflection Engine auto-discovers endpoints from OpenAPI specs
- ✅ **Auto-Generated Tools** - Discovery Engine creates MCP tools without manual work
- ✅ **Automated Tool Calling** - OpenAI intelligently detects and calls appropriate APIs
- ✅ **Visitor Management** - Create, approve, and view visitor records
- ✅ **OpenAI Integration** - Uses gpt-4o-mini for powerful, reliable AI
- ✅ **Clean Architecture** - Clear separation with automatic discovery pipeline

## 🏗️ Architecture

### System Architecture Diagram

> 📊 **High-Level System Flow** - Visual representation of how data flows through each layer of the MCP Visitor Management System

```mermaid
    User_Layer["👤 USER INTERACTION LAYER"]
        A[("🗣️ Natural Language Input")]

    AI_Layer["🤖 AI REASONING LAYER"]
        B[("🧠 Ollama LLM <--> Phi3 Mini <--> 3.8B Parameters")]

    MCP_Layer["⚙️ MCP SERVER LAYER"]
        C[("🔧 MCP Server <--> Node.js")]
        C1[("📋 Tool Definitions")]
        C2[("🔄 Tool Handlers")]
        C3[("⚙️ Configuration")]

    API_Layer["🌐 REST API LAYER"]
        D[("📡 ASP.NET Core <--> REST API")]
        D1[("🎯 API Endpoints")]
        D2[("💼 VisitorService")]
        D3[("📦 Data Models")]

    Data_Layer["💾 DATA STORAGE LAYER"]
        E [("🗄️ In-Memory <--> List<Visitor>")]
        

    A -->|1. User Request| B
    B -->|2. Tool Call JSON| C
    C -->|3. HTTP Request| D
    D -->|4. Read/Write| E

    C -.-> C1
    C -.-> C2
    C -.-> C3

    D -.-> D1
    D -.-> D2
    D -.-> D3

```

### Detailed Architecture Flow

```
┌─────────────────────────────────────────────────────────────────┐
│                    USER INTERACTION LAYER                       │
│                  (Natural Language Input)                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                 AI REASONING LAYER (Ollama)                     │
│              Local LLM (Phi3 Mini - 3.8B params)                │
│                                                                 │
│  • Understands user intent                                      │
│  • Detects which tool to call                                   │
│  • Formats JSON responses                                       │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                  MCP SERVER LAYER (Node.js)                     │
│                    Tool Definitions & Handlers                  │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  Tool Definitions (tools.js)                             │   │
│  │  • createVisitor(name, purpose)                          │   │
│  │  • approveVisitor(id)                                    │   │
│  │  • getVisitorHistory()                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
│                             │                                   │
│  ┌──────────────────────────▼───────────────────────────────┐   │
│  │  Tool Handlers (handlers.js)                             │   │
│  │  • Maps tool calls to HTTP requests                      │   │
│  │  • Argument normalization                                │   │
│  │  • Response formatting                                   │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│              REST API LAYER (ASP.NET Core)                      │
│              Backend Services & Controllers                     │
│                                                                 │
│  ┌──────────────────────────────────────────────────────────┐   │
│  │  API Endpoints                                           │   │
│  │  POST   /api/visitors/create      ─┐                     │   │
│  │  POST   /api/visitors/approve     ─┼─► VisitorService    │   │
│  │  GET    /api/visitors/history     ─┘                     │   │
│  └──────────────────────────────────────────────────────────┘   │
└────────────────────────────┬────────────────────────────────────┘
                             │
                             ▼
┌─────────────────────────────────────────────────────────────────┐
│                   DATA STORAGE LAYER                            │
│              In-Memory List (List<Visitor>)                     │
└─────────────────────────────────────────────────────────────────┘
```

## 💻 Technology Stack

| Layer | Technology | Purpose |
|-------|-----------|---------|
| **AI/LLM** | OpenAI (gpt-4o-mini) | Cloud-based LLM with tool calling |
| **API Discovery** | Reflection Engine | Automatic endpoint discovery from OpenAPI |
| **Tool Generation** | Discovery Engine | Auto-generates MCP tools from metadata |
| **MCP Server** | Node.js + axios | Tool definitions & handlers |
| **Backend API** | ASP.NET Core (.NET 10.0) with OpenAPI | REST API endpoints + OpenAPI spec |
| **Data Store** | In-Memory List | Temporary storage |

## 🚀 Quick Start

### Prerequisites

- Node.js v18+
- .NET 10.0 SDK
- OpenAI API Key (get from https://platform.openai.com/api-keys)

### Installation & Setup

1. **Configure OpenAI API Key** (Terminal 1)
   ```powershell
   cd mcp-server
   cp .env.example .env
   # Edit .env and add your OpenAI API key
   ```

2. **Start Backend API** (Terminal 1)
   ```powershell
   cd VisitorApi
   dotnet run
   # Backend runs on http://localhost:5142
   # OpenAPI spec at: http://localhost:5142/openapi/v1.json
   ```

3. **Run Reflection Engine** (Terminal 2) - ONE TIME SETUP
   ```powershell
   cd mcp-server
   node reflection/reflect.js
   # Auto-discovers all API endpoints
   # Generates: discovery/apiMetadata.json
   ```

4. **Start MCP Server** (Terminal 3)
   ```powershell
   cd mcp-server
   npm install  # if not already done
   node index.js
   ```

## 💡 Usage Examples

Once all services are running, interact with the system using natural language:

```
> create a visitor named John for meeting
✅ Visitor created successfully: { id: 1, name: "John", purpose: "meeting", status: "Pending" }

> show pending visitors
📋 Pending visitors: [ { id: 1, name: "John", purpose: "meeting", status: "Pending" } ]

> approve visitor 1
✅ Visitor approved: { id: 1, name: "John", status: "Approved" }

> show visitor history
📋 All visitors: [ { id: 1, name: "John", purpose: "meeting", status: "Approved" } ]
```

## 📁 Project Structure

```
MCP/
├── VisitorApi/              # ASP.NET Core Backend
│   ├── Controllers/         # API endpoints
│   ├── Services/            # Business logic
│   └── Models/              # Data models
├── mcp-server/              # Node.js MCP Server
│   ├── tools/               # Tool definitions
│   ├── handlers/            # Tool execution logic
│   ├── config/              # Configuration
│   └── index-ollama.js      # Main entry point
└── docs/                    # Documentation
    └── architecture.md      # Detailed architecture docs
```

## 🔧 API Endpoints

| Method | Endpoint | Request | Response |
|--------|----------|---------|----------|
| POST | `/api/visitors/create` | `{name, purpose}` | Visitor object with status "Pending" |
| POST | `/api/visitors/approve` | `{id}` | Visitor object with status "Approved" |
| GET | `/api/visitors/history` | — | Array of all visitors |

## 🎓 Learning Objectives

This project demonstrates:

1. **MCP Concept** - How AI models use tools/functions to interact with external systems
2. **Automatic API Discovery** - Reflection Engine auto-discovers endpoints from OpenAPI specs
3. **Dynamic Tool Generation** - Discovery Engine creates MCP tools without manual work
4. **Layered Architecture** - Clear separation: UI → AI → Auto-Discovery → MCP → Backend → Data
5. **Tool Calling with OpenAI** - Using OpenAI's native tool calling with auto-generated tools
6. **REST API with OpenAPI** - ASP.NET Core exposing standard OpenAPI documentation
7. **Metadata-Driven Design** - Single source of truth (apiMetadata.json) drives everything
8. **Integration Patterns** - How different technologies communicate through automated discovery

## 📊 Data Flow Example

**User says:** "create a visitor named Asif for interview"

### Setup Phase (One-time)
1. **Reflection Engine Discovery** - Run `node reflection/reflect.js`
   - Fetches OpenAPI spec from ASP.NET Core
   - Discovers all endpoints automatically
   - Generates `discovery/apiMetadata.json`

2. **Tool Generation** - DiscoveryEngine reads metadata
   - Creates MCP tools in OpenAI format
   - Tools ready for AI model

### Execution Phase (Every user interaction)
1. **Input Processing** - User input received
2. **AI Processing** - OpenAI receives auto-generated tools
3. **Tool Selection** - OpenAI calls appropriate tool
4. **Tool Execution** - Handler queries DiscoveryEngine for endpoint info
5. **Backend Call** - HTTP POST to `/api/visitors/create`
6. **Processing** - VisitorService creates visitor with "Pending" status
7. **Response Display** - OpenAI generates natural language response

## 🔐 Security Note

This is a learning/demo project. For production use, it can be enhanced with:
- Authentication (JWT, OAuth)
- Input validation & sanitization
- Rate limiting
- CORS policies
- Error message sanitization
- Logging & monitoring


## 📚 Documentation

For detailed architecture information:
- **Complete Architecture:** [docs/architecture.md](docs/architecture.md)
- **Reflection Engine:** [mcp-server/reflection/README.md](mcp-server/reflection/README.md)
- **Discovery Engine:** [mcp-server/discovery/README.md](mcp-server/discovery/README.md)
- **Quick Start Guide:** [mcp-server/reflection/QUICKSTART.md](mcp-server/reflection/QUICKSTART.md)

---

## 🎯 Architecture Evolution

### Version 1.0 (Original)
- Local Ollama LLM
- Hardcoded MCP tools
- Manual tool maintenance

### Version 2.0 (Current) ✨
- ✨ OpenAI API (gpt-4o-mini)
- ✨ Reflection Engine (auto-discovers endpoints)
- ✨ Discovery Engine (auto-generates tools)
- ✨ Zero manual tool maintenance
- ✨ Metadata-driven architecture

**Key Improvement:** Add endpoint in backend → Run reflection → Tool available automatically! 🚀

---


# MCP Visitor Management System

A learning/demo project demonstrating how to build an **AI-powered assistant using Model Context Protocol (MCP)**. This system enables natural language interaction with a backend for managing visitor records.

## 🎯 Overview

This project showcases the integration of AI models with external systems through the Model Context Protocol (MCP). Users can interact with the system using plain English to create, approve, and view visitor records, while the AI intelligently calls backend APIs via MCP tools.

### Key Features

- ✅ **Natural Language Interface** - Interact using plain English commands
- ✅ **Automated Tool Calling** - AI intelligently detects and calls appropriate backend APIs
- ✅ **Visitor Management** - Create, approve, and view visitor records
- ✅ **Local LLM Support** - Uses Ollama (Phi3 mini) for privacy and zero API costs
- ✅ **Clean Architecture** - Clear separation between AI layer and backend logic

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
| **AI/LLM** | Ollama + Phi3:mini (3.8B params) | Local LLM inference |
| **MCP Server** | Node.js + axios | Tool definitions & handlers |
| **Backend API** | ASP.NET Core (.NET 10.0) | REST API endpoints |
| **Data Store** | In-Memory List | Temporary storage |

## 🚀 Quick Start

### Prerequisites

- Node.js v18+
- .NET 10.0 SDK
- Ollama with phi3:mini model installed

### Installation & Setup

1. **Install Ollama and Phi3 Model**
   ```bash
   # Download Ollama from https://ollama.ai
   # Pull the model
   ollama pull phi3:mini
   ```

2. **Start Backend API** (Terminal 1)
   ```powershell
   cd VisitorApi
   dotnet run
   # Backend runs on http://localhost:5142
   ```

3. **Start Ollama** (Terminal 2)
   ```powershell
   ollama serve
   # Ollama runs on http://localhost:11434
   ```

4. **Start MCP Server** (Terminal 3)
   ```powershell
   cd mcp-server
   npm install
   node index-ollama.js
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
2. **Layered Architecture** - Clear separation: UI → AI → MCP → Backend → Data
3. **Tool Calling** - AI understanding intent and calling appropriate functions
4. **Local LLMs** - Building with Ollama instead of paid APIs
5. **REST API Design** - Simple, RESTful backend
6. **Integration Patterns** - How different technologies communicate

## 📊 Data Flow Example

**User says:** "create a visitor named Asif for interview"

1. **Input Processing** - User input received
2. **AI Processing** - Ollama analyzes intent and generates tool call
3. **Tool Extraction** - MCP server extracts tool call and normalizes arguments
4. **Backend Call** - HTTP POST to `/api/visitors/create`
5. **Processing** - VisitorService creates visitor with "Pending" status
6. **Response Display** - Success message shown to user

## 🔐 Security Note

This is a learning/demo project. For production use, it can be enhanced with:
- Authentication (JWT, OAuth)
- Input validation & sanitization
- Rate limiting
- CORS policies
- Error message sanitization
- Logging & monitoring


## 📚 Documentation

For detailed architecture information, see [docs/architecture.md](docs/architecture.md)

---


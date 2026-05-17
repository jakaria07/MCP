# 🔍 Discovery Engine - Complete Guide

## What is the Discovery Engine?

The **Discovery Engine** automatically finds what tools/endpoints your API has and creates MCP tool definitions without you having to write them manually.

---

## 📊 How It Works (Step by Step)

### **Phase 1: Metadata** 📖
```
apiMetadata.json (What endpoints exist)
├── baseUrl: "http://localhost:5142"
└── endpoints: [
    {
      path: "/api/visitors/create"
      method: "POST"
      name: "createVisitor"
      description: "Create a new visitor"
      parameters: [{ name: "name", type: "string" }]
    },
    { ... more endpoints ... }
  ]
```

### **Phase 2: Discovery** 🔍
```
DiscoveryEngine reads apiMetadata.json
     ↓
Converts each endpoint to MCP tool format
     ↓
Returns array of tools
```

### **Phase 3: Tools** 🛠️
```
tools.js imports DiscoveryEngine
     ↓
Calls discoveryEngine.discoverTools()
     ↓
Exports discovered tools to AI model
```

### **Phase 4: Execution** ⚡
```
AI calls tool "createVisitor"
     ↓
Handler receives tool name + arguments
     ↓
Handler queries DiscoveryEngine for endpoint info
     ↓
Handler makes HTTP call to API
     ↓
Returns result to AI
```

---

## 🎯 Before vs After

### ❌ BEFORE (Hardcoded):
```javascript
// tools.js - Manual, static
export const tools = [
  {
    type: "function",
    function: {
      name: "createVisitor",
      // ... hardcoded definition
    }
  }
  // Add new endpoint? Have to manually add tool here!
];
```

### ✅ AFTER (Discovered):
```javascript
// tools.js - Automatic, dynamic
import { discoveryEngine } from "./discovery/DiscoveryEngine.js";

discoveryEngine.loadMetadata();
const tools = discoveryEngine.discoverTools();  // Auto-generates from metadata!

export { tools };
```

---

## 📝 How to Add a New Endpoint

**Scenario**: You added a new endpoint in ASP.NET Core: `POST /api/visitors/delete`

### Step 1️⃣: Add to apiMetadata.json
```json
{
  "path": "/api/visitors/delete",
  "method": "POST",
  "name": "deleteVisitor",
  "description": "Delete a visitor record",
  "parameters": [
    {
      "name": "id",
      "type": "number",
      "required": true,
      "description": "The visitor ID to delete"
    }
  ]
}
```

### Step 2️⃣: Done! 🎉
- Restart the MCP server
- The tool is automatically available to your AI
- No code changes needed!

---

## 🧬 Code Flow Diagram

```
USER INPUT
    ↓
OLLAMA/AI MODEL
    ↓
tools.js (from DiscoveryEngine)
    ↓
AI selects tool: "createVisitor"
    ↓
handlers.js
    ↓
DiscoveryEngine.getToolMetadata("createVisitor")
    ↓
Gets: { path: "/api/visitors/create", method: "POST", ... }
    ↓
axios.post("http://localhost:5142/api/visitors/create", args)
    ↓
ASP.NET CORE API
    ↓
Returns response
    ↓
Back to AI
    ↓
AI processes result → USER OUTPUT
```

---

## 🚀 Key Benefits

| Feature | Before | After |
|---------|--------|-------|
| **Adding new endpoint** | Edit `tools.js` + `handlers.js` | Just add to `apiMetadata.json` |
| **Endpoint info** | Hardcoded everywhere | Single source of truth |
| **Maintenance** | Error-prone | Automatic |
| **Scalability** | Hard to scale | Easy to scale |

---

## 🧪 Test the Discovery Engine

```bash
node discovery/test.js
```

Expected output:
```
✅ Loaded 3 endpoints
✨ Discovered 3 tools:
   - createVisitor: Create a new visitor record
   - approveVisitor: Approve a pending visitor by their ID
   - getVisitorHistory: Retrieve all visitor records
```

---

## 📚 Files Changed

1. **NEW: `discovery/apiMetadata.json`** - Endpoint definitions
2. **NEW: `discovery/DiscoveryEngine.js`** - Discovery logic
3. **NEW: `discovery/test.js`** - Test file
4. **UPDATED: `tools/tools.js`** - Now uses DiscoveryEngine
5. **UPDATED: `handlers/handlers.js`** - Now uses DiscoveryEngine metadata

---

## 🎓 Next Steps

The Discovery Engine is **Manual Metadata Based**. Future improvements:

- **Phase 2 (Advanced)**: Auto-scan ASP.NET Core's reflection APIs
- **Phase 3 (Expert)**: Real-time API introspection (no manual metadata needed)

For now, this gives you the benefits of automatic tool discovery! 🚀

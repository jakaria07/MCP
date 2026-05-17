# 🪞 Reflection Engine - Complete Guide

## What is the Reflection Engine?

The **Reflection Engine** **automatically discovers** your ASP.NET Core API endpoints by reading the OpenAPI specification. Instead of manually writing `apiMetadata.json`, it generates it for you!

---

## 🔄 Reflection vs Discovery

### Discovery Engine (Already Built)
```
apiMetadata.json (manually maintained)
           ↓
DiscoveryEngine reads metadata
           ↓
Generates MCP tools
```

### Reflection Engine (New)
```
ASP.NET Core API (OpenAPI endpoint)
           ↓
ReflectionEngine reads OpenAPI spec
           ↓
Generates apiMetadata.json automatically
           ↓
DiscoveryEngine reads generated metadata
           ↓
Generates MCP tools
```

---

## 📊 Complete Architecture

```
┌─────────────────────────────────────────┐
│   ASP.NET Core API                      │
│   (OpenAPI at /openapi/v1.json)         │
└────────────────────┬────────────────────┘
                     │
                     ▼
┌─────────────────────────────────────────┐
│   🪞 REFLECTION ENGINE                  │
│   (ReflectionEngine.js)                 │
│                                         │
│   1. Fetch OpenAPI spec                 │
│   2. Extract endpoints                  │
│   3. Parse parameters                   │
│   4. Generate metadata                  │
└────────────────────┬────────────────────┘
                     │
                     ▼
          apiMetadata.json
          (Auto-generated!)
                     │
                     ▼
┌─────────────────────────────────────────┐
│   🔍 DISCOVERY ENGINE                   │
│   (DiscoveryEngine.js)                  │
│                                         │
│   1. Read generated metadata            │
│   2. Convert to MCP tools               │
│   3. Provide to AI model                │
└────────────────────┬────────────────────┘
                     │
                     ▼
          MCP Tools (for OpenAI)
                     │
                     ▼
┌─────────────────────────────────────────┐
│   🤖 AI Model (OpenAI)                  │
│   index.js                              │
└─────────────────────────────────────────┘
```

---

## ✨ Step-by-Step How It Works

### **Phase 1️⃣: Fetch OpenAPI**
```javascript
ReflectionEngine connects to ASP.NET Core
     ↓
Requests: GET /openapi/v1.json
     ↓
Receives: Full API documentation in JSON
```

### **Phase 2️⃣: Parse Endpoints**
```javascript
Reads all paths: ["/api/visitors/create", "/api/visitors/approve", ...]
     ↓
For each endpoint:
- Extract HTTP method (POST, GET, etc.)
- Get parameters and their types
- Parse descriptions and requirements
```

### **Phase 3️⃣: Generate Tool Names**
```javascript
POST /api/visitors/create
     ↓
Generates: "createVisitor"

POST /api/visitors/approve
     ↓
Generates: "approveVisitor"

GET /api/visitors/history
     ↓
Generates: "getVisitorHistory"
```

### **Phase 4️⃣: Create Metadata**
```javascript
Converts to our format:
{
  "baseUrl": "http://localhost:5142",
  "endpoints": [
    {
      "path": "/api/visitors/create",
      "method": "POST",
      "name": "createVisitor",
      "parameters": [...]
    },
    ...
  ]
}
```

### **Phase 5️⃣: Save File**
```javascript
Saves to: discovery/apiMetadata.json
     ↓
Ready for DiscoveryEngine to use!
```

---

## 🚀 How to Use

### **One-Time Setup**

1. **Make sure ASP.NET Core API is running**:
```bash
cd VisitorApi
dotnet run
# Should output: Now listening on: http://localhost:5142
```

2. **Run Reflection Engine** (in another terminal):
```bash
cd mcp-server
node reflection/reflect.js
```

Expected output:
```
🚀 Starting Reflection Engine
📡 Target API: http://localhost:5142

🔍 Fetching OpenAPI specification from ASP.NET Core...
✅ Found OpenAPI spec at: /openapi/v1.json

🔎 Extracting endpoints from OpenAPI spec...
✨ Extracted 3 endpoints

💾 Saving metadata to: discovery/apiMetadata.json
✅ Metadata saved successfully!

📋 Discovered Endpoints:

1. POST /api/visitors/create
   Tool: createVisitor
   Description: Create a new visitor
   Parameters: name, purpose
```

3. **Restart MCP server**:
```bash
node index.js
```

### **Periodic Updates**

If you add new endpoints to ASP.NET Core:

```bash
# Just run reflection again!
node reflection/reflect.js

# Then restart the MCP server
node index.js
```

---

## 🎯 Real-World Example

### Scenario: You add a new endpoint

**In ASP.NET Core:**
```csharp
[HttpDelete("delete")]
public IActionResult Delete([FromBody] DeleteVisitorRequest request)
{
    _service.Delete(request.Id);
    return Ok();
}
```

**Automatic Process:**
```bash
$ node reflection/reflect.js
     ↓
ReflectionEngine finds: DELETE /api/visitors/delete
     ↓
Extracts: Parameter "id" (number, required)
     ↓
Generates tool: "deleteVisitor"
     ↓
Saves to: discovery/apiMetadata.json
     ↓
$ node index.js
     ↓
DiscoveryEngine reads new metadata
     ↓
Tool "deleteVisitor" is now available to AI! 🎉
```

**No code changes needed!**

---

## 🔧 Advanced Usage

### Use Custom API URL

```bash
node reflection/reflect.js http://production-api.com:5142
```

### Check What Was Discovered

The `apiMetadata.json` contains all discovered endpoints:

```bash
cat discovery/apiMetadata.json
```

---

## 📝 Key Features

| Feature | Benefit |
|---------|---------|
| **Auto-Discovery** | No manual metadata writing |
| **OpenAPI Parsing** | Works with standard OpenAPI specs |
| **Parameter Extraction** | Automatically gets types and requirements |
| **Tool Name Generation** | Smart naming from endpoint paths |
| **Type Mapping** | Converts OpenAPI types to JavaScript |
| **Single Command** | One command to update everything |

---

## 🧠 How It Works Behind The Scenes

### Type Mapping
```
OpenAPI Type → JavaScript Type
string       → "string"
integer      → "number"
boolean      → "boolean"
array        → "array"
```

### Tool Naming Logic
```
POST   /api/visitors/create  → createVisitor
POST   /api/visitors/approve → approveVisitor
GET    /api/visitors/history → getVisitorHistory
DELETE /api/visitors/delete  → deleteVisitor
```

### Parameter Extraction
```
RequestBody Schema:
{
  "name": { "type": "string", "description": "..." },
  "purpose": { "type": "string", ... }
}
     ↓
Parameters:
[
  { "name": "name", "type": "string", "required": true, ... },
  { "name": "purpose", "type": "string", "required": true, ... }
]
```

---

## 🔄 Workflow Summary

```
Traditional Way (Old):
Add endpoint → Manually edit tools.js → Manually edit handlers.js → Restart

With Reflection + Discovery (New):
Add endpoint → Run: node reflection/reflect.js → Restart → Done! ✨
```

---

## ⚠️ Important Notes

1. **ASP.NET Core must expose OpenAPI**
   - It's enabled by default in .NET 8+
   - Located at: `/openapi/v1.json`

2. **ReflectionEngine is optional**
   - You can still manually edit `apiMetadata.json`
   - Reflection just automates the process

3. **Discovery Engine is required**
   - ReflectionEngine generates metadata
   - DiscoveryEngine uses that metadata
   - They work together!

---

## 🚨 Troubleshooting

### Error: "Could not find OpenAPI spec"

**Solution:**
- Ensure ASP.NET Core API is running
- Check it's listening on `http://localhost:5142`
- Verify OpenAPI is enabled in `Program.cs`:
  ```csharp
  builder.Services.AddOpenApi();
  app.MapOpenApi();  // in Development
  ```

### Error: "Cannot reach API"

**Solution:**
- ASP.NET Core must be running: `dotnet run`
- Check firewall/network connectivity
- Try custom URL: `node reflection/reflect.js http://localhost:5142`

### Error: "No parameters extracted"

**Solution:**
- Some endpoints may not have detailed OpenAPI specs
- Manually edit `apiMetadata.json` to add parameters
- Or update endpoint documentation in ASP.NET Core

---

## 🎓 Next Steps

1. ✅ Run reflection: `node reflection/reflect.js`
2. ✅ Verify metadata: `cat discovery/apiMetadata.json`
3. ✅ Restart server: `node index.js`
4. ✅ Use your AI assistant!

Enjoy automatic API discovery! 🚀

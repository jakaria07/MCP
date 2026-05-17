# 🚀 Reflection Engine - Quick Start Guide

## What It Does (In Simple Words)

**Before**: You manually edit `apiMetadata.json` every time you add an endpoint ❌

**Now**: The Reflection Engine **reads your ASP.NET Core API automatically** and generates the metadata for you ✨

---

## 5-Step Quick Start

### Step 1️⃣: Make sure ASP.NET Core API is running
```bash
cd VisitorApi
dotnet run
```
You should see: `Now listening on: http://localhost:5142`

### Step 2️⃣: Run Reflection Engine (new terminal)
```bash
cd mcp-server
node reflection/reflect.js
```

**You'll see output like:**
```
🔍 Fetching OpenAPI specification from ASP.NET Core...
✅ Found OpenAPI spec at: /openapi/v1.json

🔎 Extracting endpoints from OpenAPI spec...
✨ Extracted 3 endpoints

💾 Saving metadata to: discovery/apiMetadata.json
✅ Metadata saved successfully!

📋 Discovered Endpoints:

1. POST /api/visitors/create
   Tool: createVisitor
   Parameters: name, purpose

2. POST /api/visitors/approve
   Tool: approveVisitor
   Parameters: id

3. GET /api/visitors/history
   Tool: getVisitorHistory
   Parameters: none
```

### Step 3️⃣: Check the generated metadata
```bash
cat discovery/apiMetadata.json
```

It looks like:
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

### Step 4️⃣: Restart MCP Server
```bash
node index.js
```

### Step 5️⃣: Use your AI assistant! 
```
Type: create a visitor named John for a meeting
✅ AI finds createVisitor tool and calls it automatically
```

---

## 🎯 Common Scenarios

### Scenario 1: Add a new endpoint

**In ASP.NET Core:**
```csharp
[HttpDelete("remove")]
public IActionResult Remove(int id)
{
    // ...
}
```

**What to do:**
```bash
node reflection/reflect.js    # Run once
node index.js                 # Restart MCP server
```

**Result**: New tool `removeVisitor` is automatically available! 🎉

### Scenario 2: Update endpoint description

**Edit your ASP.NET Core endpoint:**
```csharp
/// <summary>Delete a visitor permanently</summary>
[HttpDelete("remove")]
public IActionResult Remove(int id) { ... }
```

**Run reflection again:**
```bash
node reflection/reflect.js
```

**Result**: Description is updated in metadata automatically!

---

## 🔍 How It Works (Simple Explanation)

```
┌─────────────────────────┐
│  ASP.NET Core API       │
│  Has endpoints:         │
│  - POST /api/visitors/create
│  - POST /api/visitors/approve
│  - GET  /api/visitors/history
└────────────┬────────────┘
             │
             │ "Tell me about your endpoints!"
             │
             ▼
┌─────────────────────────┐
│ Reflection Engine       │
│ (reads OpenAPI spec)    │
│                         │
│ 1. Fetch spec           │
│ 2. Parse endpoints      │
│ 3. Extract parameters   │
│ 4. Generate tool names  │
│ 5. Save to metadata     │
└────────────┬────────────┘
             │
             │ "Generated metadata!"
             │
             ▼
┌─────────────────────────┐
│ apiMetadata.json        │
│ (Auto-generated!)       │
│                         │
│ - createVisitor         │
│ - approveVisitor        │
│ - getVisitorHistory     │
└────────────┬────────────┘
             │
             │ "Here are the tools!"
             │
             ▼
┌─────────────────────────┐
│ Discovery Engine        │
│ + OpenAI + Your AI      │
│ (ready to use!)         │
└─────────────────────────┘
```

---

## ⚙️ Technical Details

### What Reflection Engine Does

1. **Fetches OpenAPI Spec**
   - Connects to: `http://localhost:5142/openapi/v1.json`
   - Gets complete API documentation

2. **Parses All Endpoints**
   - Reads: `paths`, `methods`, `parameters`
   - Extracts: `type`, `required`, `description`

3. **Generates Tool Names**
   - `POST /api/visitors/create` → `createVisitor`
   - `POST /api/visitors/approve` → `approveVisitor`
   - `GET /api/visitors/history` → `getVisitorHistory`

4. **Converts Parameter Types**
   - OpenAPI `string` → JavaScript `"string"`
   - OpenAPI `integer` → JavaScript `"number"`

5. **Saves Metadata**
   - Creates: `discovery/apiMetadata.json`
   - Ready for Discovery Engine!

---

## ❓ FAQ

### Q: Do I need to manually edit metadata?
**A:** No! But you can if you want. Manual edits won't be overwritten unless you run reflection again.

### Q: What if ASP.NET Core adds a new endpoint?
**A:** Just run `node reflection/reflect.js` again!

### Q: Can I use a different API URL?
**A:** Yes! `node reflection/reflect.js http://your-api.com:port`

### Q: Is this mandatory?
**A:** No! You can still manually maintain `apiMetadata.json`. Reflection just automates it.

---

## 🚨 Troubleshooting

### Error: "Could not find OpenAPI spec"

**Check:**
- Is ASP.NET Core running? (`dotnet run`)
- Is it on port 5142?
- OpenAPI enabled in Program.cs? ✅

### Error: "Cannot reach Ollama/API"

**Check:**
- Backend running: `dotnet run` (in VisitorApi folder)
- Listening on `http://localhost:5142`

### Error: "Module not found"

**Check:**
- Run from `mcp-server` directory
- Dependencies installed: `npm install`

---

## 📚 Learn More

- Full docs: `reflection/README.md`
- Discovery Engine docs: `discovery/README.md`
- System architecture: See diagrams in README.md

---

## 🎓 What You Now Have

```
✅ Reflection Engine - Auto-discovers API endpoints
✅ Discovery Engine - Auto-generates MCP tools
✅ OpenAI Integration - Uses tools automatically
✅ Clean Code - No manual metadata maintenance!
```

**You're all set!** 🚀

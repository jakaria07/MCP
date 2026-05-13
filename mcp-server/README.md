# MCP Server Structure

```
mcp-server/
├── config/
│   └── config.js          # Configuration (API URLs, endpoints)
├── tools/
│   └── tools.js           # Tool definitions for OpenAI
├── handlers/
│   └── handlers.js        # API call handlers
├── index.js               # Main OpenAI version (requires payment)
├── index-mock.js          # Mock version (free, no OpenAI required)
├── .env                   # Environment variables
└── package.json
```

## File Descriptions

### config/config.js
**Is it necessary?** Not strictly required, but highly recommended for:
- Centralizing configuration (API URLs, ports, endpoints)
- Easy environment switching (dev/staging/prod)
- Avoiding hardcoded values throughout codebase
- Easier maintenance and updates

### tools/tools.js
- Defines the tools/functions that OpenAI can call
- Contains tool names, descriptions, and parameters
- No logic changes needed when updating tools

### handlers/handlers.js
- Contains the actual API call logic
- Connects to your .NET backend
- Uses configuration from config.js

### index.js
- Main version with OpenAI integration
- Requires OpenAI API payment

### index-mock.js
- Free mock version for testing
- Simulates AI responses without OpenAI
- Perfect for development and testing

## Usage

### Free Mock Version (No payment required)
```bash
node index-mock.js
```

### OpenAI Version (Payment required)
```bash
node index.js
```

## Configuration

To change backend URL or endpoints, edit `config/config.js`:
```javascript
export const config = {
  apiUrl: "http://localhost:5142",  // Change your backend port
  endpoints: {
    createVisitor: "/api/visitors/create",
    approveVisitor: "/api/visitors/approve",
    getVisitorHistory: "/api/visitors/history"
  }
};
```

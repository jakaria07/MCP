export const tools = [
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
  },
  {
    type: "function",
    function: {
      name: "approveVisitor",
      description: "Approve a visitor by ID",
      parameters: {
        type: "object",
        properties: {
          id: { type: "number" }
        },
        required: ["id"]
      }
    }
  },
  {
    type: "function",
    function: {
      name: "getVisitorHistory",
      description: "Get all visitors",
      parameters: {
        type: "object",
        properties: {}
      }
    }
  }
];

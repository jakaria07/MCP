import axios from "axios";
import { config } from "../config/config.js";

export async function handleToolCall(name, args) {
  const { apiUrl, endpoints } = config;
  
  switch (name) {
    case "createVisitor":
      return axios.post(`${apiUrl}${endpoints.createVisitor}`, args);

    case "approveVisitor":
      return axios.post(`${apiUrl}${endpoints.approveVisitor}`, args);

    case "getVisitorHistory":
      return axios.get(`${apiUrl}${endpoints.getVisitorHistory}`);

    default:
      throw new Error("Unknown tool");
  }
}

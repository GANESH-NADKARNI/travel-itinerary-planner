import axios from "axios";

const API = axios.create({
  baseURL: import.meta.env.VITE_API_BASE_URL || "http://localhost:5000/api",
  timeout: 90000,
});

export const generateItinerary = (data) => API.post("/itinerary/generate", data).then(r => r.data);
export const generatePacking   = (data) => API.post("/packing/generate",   data).then(r => r.data);
export const checkHealth       = ()     => API.get("/health").then(r => r.data);

export const chatWithAI = (data) => API.post("/chat", data).then(r => r.data);

// Vision — image analysis (monument symbols, inscriptions, etc.)
export const analyzeImage = (data) => API.post("/vision/analyze", data).then(r => r.data);

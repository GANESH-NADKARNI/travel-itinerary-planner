import NodeCache from "node-cache";
import dotenv from "dotenv";
dotenv.config();

const cache = new NodeCache({
  stdTTL: parseInt(process.env.CACHE_TTL) || 300,
  checkperiod: 60,
});

export const getCache = (key) => cache.get(key);
export const setCache = (key, val) => cache.set(key, val);
export const buildKey = (obj) => JSON.stringify(obj);
export const cacheStats = () => cache.getStats();

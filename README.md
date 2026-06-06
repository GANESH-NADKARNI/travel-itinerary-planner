# ✈️ AI Travel Itinerary Planner — Industry Edition v2.0

Personalized AI travel plans powered by **Groq** (primary) + **Google Gemini** (fallback).

## 🌟 Features
- 🗺️ Day-by-day itinerary with morning / afternoon / evening
- 🌤️ Live weather forecast (Open-Meteo — no API key needed)
- 🎒 AI-powered packing list generator
- 💰 Visual budget breakdown chart
- 🕐 Trip history (last 10 trips, localStorage)
- 📋 Share itinerary (copy to clipboard)
- 🖨️ Print-ready export
- ⚡ Request caching (5 min TTL — saves API calls)
- 🛡️ Rate limiting, security headers, input validation
- 📝 Winston structured logging

## 📁 Structure
```
travel-itinerary-planner/
├── backend/
│   ├── middleware/    rateLimiter, validate, errorHandler
│   ├── routes/        itinerary, packing
│   ├── services/      groq, gemini, cache
│   └── utils/         promptBuilder, packingPrompt, logger
└── frontend/
    ├── src/components/ Form, Display, DayCard, Weather,
    │                   PackingList, BudgetChart, HistoryPanel
    └── src/hooks/      useHistory, useWeather
```

## 🚀 Quick Start

### 1 — Get free API keys
| Service | Link |
|---------|------|
| Groq    | https://console.groq.com/keys |
| Gemini  | https://aistudio.google.com/app/apikey |

### 2 — Configure
```bash
cd backend && cp .env.example .env
# Add GROQ_API_KEY and GEMINI_API_KEY
```

### 3 — Install
```bash
cd backend  && npm install
cd ../frontend && npm install
```

### 4 — Run
```bash
# Terminal 1
cd backend && npm start

# Terminal 2
cd frontend && npm run dev
```

Open → http://localhost:5173

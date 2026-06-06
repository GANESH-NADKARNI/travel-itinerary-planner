export function buildItineraryPrompt({ destination, days, budget, currency, interests, travelStyle, accommodation, travelDates }) {
  const daily = (budget / days).toFixed(0);
  const dateNote = travelDates ? `Travel dates: ${travelDates}. ` : "";
  return `
${dateNote}Generate a detailed ${days}-day travel itinerary for ${destination}.

PROFILE: Budget ${currency} ${budget} total (~${currency} ${daily}/day) | Style: ${travelStyle} | Stay: ${accommodation} | Interests: ${interests.join(", ")}

Respond ONLY with this JSON inside \`\`\`json\`\`\` fences:
\`\`\`json
{
  "destination": "${destination}",
  "totalDays": ${days},
  "totalBudget": ${budget},
  "currency": "${currency}",
  "summary": "2-3 sentence overview",
  "highlights": ["highlight1","highlight2","highlight3"],
  "travelTips": ["tip1","tip2","tip3","tip4"],
  "days": [
    {
      "day": 1,
      "theme": "Day theme",
      "totalCost": 0,
      "morning": { "time": "8:00 AM–12:00 PM", "activity": "", "description": "", "location": "", "cost": 0, "tips": "" },
      "afternoon": { "time": "12:00 PM–6:00 PM", "activity": "", "description": "", "location": "", "cost": 0, "tips": "" },
      "evening": { "time": "6:00 PM–10:00 PM", "activity": "", "description": "", "location": "", "cost": 0, "tips": "" },
      "meals": [
        { "type": "Breakfast", "suggestion": "", "estimatedCost": 0 },
        { "type": "Lunch", "suggestion": "", "estimatedCost": 0 },
        { "type": "Dinner", "suggestion": "", "estimatedCost": 0 }
      ],
      "accommodation": { "name": "", "estimatedCost": 0, "notes": "" }
    }
  ]
}
\`\`\``;
}

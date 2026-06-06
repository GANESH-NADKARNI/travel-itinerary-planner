export function buildPackingPrompt({ destination, days, interests, travelStyle, accommodation }) {
  return `
Generate a smart packing list for a ${days}-day ${travelStyle} trip to ${destination}.
Interests: ${interests.join(", ")}. Accommodation: ${accommodation}.

Respond ONLY with JSON inside \`\`\`json\`\`\` fences:
\`\`\`json
{
  "destination": "${destination}",
  "categories": [
    { "name": "Documents & Money", "emoji": "📄", "items": [] },
    { "name": "Clothing", "emoji": "👕", "items": [] },
    { "name": "Footwear", "emoji": "👟", "items": [] },
    { "name": "Electronics", "emoji": "🔌", "items": [] },
    { "name": "Toiletries", "emoji": "🧴", "items": [] },
    { "name": "Health & Safety", "emoji": "💊", "items": [] },
    { "name": "Activity Gear", "emoji": "🎒", "items": [] },
    { "name": "Snacks & Comfort", "emoji": "🍫", "items": [] }
  ]
}
\`\`\`
Keep each item concise (2–5 words). Include destination-specific items.`;
}

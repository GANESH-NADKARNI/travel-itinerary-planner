import { useState, useEffect } from "react";

const WMO = {
  0:"Clear",1:"Mainly Clear",2:"Partly Cloudy",3:"Overcast",
  45:"Foggy",48:"Icy Fog",51:"Light Drizzle",61:"Light Rain",63:"Rain",65:"Heavy Rain",
  71:"Light Snow",73:"Snow",75:"Heavy Snow",80:"Showers",81:"Showers",82:"Heavy Showers",
  95:"Thunderstorm",96:"Thunderstorm+Hail",99:"Heavy Thunderstorm",
};

const WMO_EMOJI = {
  0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",48:"🌫️",
  51:"🌦️",61:"🌧️",63:"🌧️",65:"🌧️",71:"🌨️",73:"❄️",75:"❄️",
  80:"🌦️",81:"🌦️",82:"⛈️",95:"⛈️",96:"⛈️",99:"⛈️",
};

export function useWeather(destination) {
  const [weather, setWeather] = useState(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);

  useEffect(() => {
    if (!destination) return;
    setLoading(true);
    setError(null);

    fetch(`https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(destination)}&count=1&language=en&format=json`)
      .then(r => r.json())
      .then(geo => {
        const loc = geo.results?.[0];
        if (!loc) throw new Error("Location not found");
        return fetch(`https://api.open-meteo.com/v1/forecast?latitude=${loc.latitude}&longitude=${loc.longitude}&daily=temperature_2m_max,temperature_2m_min,precipitation_probability_max,weathercode&timezone=auto&forecast_days=7`)
          .then(r => r.json())
          .then(w => ({ ...w, locationName: `${loc.name}, ${loc.country}`, WMO, WMO_EMOJI }));
      })
      .then(setWeather)
      .catch(e => setError(e.message))
      .finally(() => setLoading(false));
  }, [destination]);

  return { weather, loading, error };
}

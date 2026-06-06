import { useWeather } from "../hooks/useWeather";

const WC = {0:"☀️",1:"🌤️",2:"⛅",3:"☁️",45:"🌫️",51:"🌦️",61:"🌧️",63:"🌧️",65:"🌧️",71:"❄️",80:"🌦️",95:"⛈️"};
const label = (c) => WC[c] || "🌡️";
const day = (d) => new Date(d).toLocaleDateString("en",{weekday:"short"});

export default function WeatherStrip({ destination }) {
  const { weather, loading, error } = useWeather(destination);
  if (loading) return <div className="weather-strip loading">🌍 Fetching weather for {destination}...</div>;
  if (error || !weather) return null;
  const { daily, locationName } = weather;
  return (
    <div className="weather-strip">
      <span className="weather-loc">🌍 {locationName}</span>
      <div className="weather-days">
        {daily.time.map((d, i) => (
          <div key={d} className="weather-day">
            <span className="wd-name">{day(d)}</span>
            <span className="wd-icon">{label(daily.weathercode[i])}</span>
            <span className="wd-temp">{Math.round(daily.temperature_2m_max[i])}°/{Math.round(daily.temperature_2m_min[i])}°</span>
            <span className="wd-rain">💧{daily.precipitation_probability_max[i]}%</span>
          </div>
        ))}
      </div>
    </div>
  );
}

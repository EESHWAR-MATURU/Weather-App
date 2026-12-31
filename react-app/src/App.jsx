import { useState } from "react";
import "./Weather.css";

const weatherDescriptions = {
  0: "Clear sky",
  1: "Mainly clear",
  2: "Partly cloudy",
  3: "Overcast",
  45: "Fog",
  48: "Depositing rime fog",
  51: "Light drizzle",
  53: "Moderate drizzle",
  55: "Dense drizzle",
  56: "Light freezing drizzle",
  57: "Dense freezing drizzle",
  61: "Slight rain",
  63: "Moderate rain",
  65: "Heavy rain",
  66: "Light freezing rain",
  67: "Heavy freezing rain",
  71: "Slight snow",
  73: "Moderate snow",
  75: "Heavy snow",
  77: "Snow grains",
  80: "Slight rain showers",
  81: "Moderate rain showers",
  82: "Violent rain showers",
  85: "Slight snow showers",
  86: "Heavy snow showers",
  95: "Thunderstorm",
  96: "Thunderstorm with slight hail",
  99: "Thunderstorm with heavy hail",
};

const getWeatherDescription = (code) =>
  weatherDescriptions[code] || "Unknown conditions";

const getWeatherSymbol = (code) => {
  if (code === 0) return "☀️";
  if (code <= 2) return "🌤️";
  if (code === 3) return "☁️";
  if (code === 45 || code === 48) return "🌫️";
  if (code >= 71 && code <= 86) return "🌨️";
  if (code >= 95) return "⛈️";
  return "🌧️";
};

const fetchJson = async (url) => {
  const response = await fetch(url);
  if (!response.ok) {
    throw new Error("Weather service request failed. Please try again.");
  }
  return response.json();
};

const WeatherApp = () => {
  const [city, setCity] = useState("");
  const [weatherData, setWeatherData] = useState(null);
  const [hourlyForecast, setHourlyForecast] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const getWeather = async () => {
    const cityName = city.trim();
    if (!cityName) {
      alert("Please enter a city");
      return;
    }

    setLoading(true);
    setError("");
    setWeatherData(null);
    setHourlyForecast([]);

    try {
      const locationData = await fetchJson(
        `https://geocoding-api.open-meteo.com/v1/search?name=${encodeURIComponent(
          cityName
        )}&count=1&language=en&format=json`
      );
      const location = locationData.results?.[0];
      if (!location) {
        throw new Error(`No location found for "${cityName}".`);
      }

      const forecastData = await fetchJson(
        `https://api.open-meteo.com/v1/forecast?latitude=${location.latitude}&longitude=${location.longitude}&current=temperature_2m,weather_code&hourly=temperature_2m,weather_code&forecast_days=2&timezone=auto`
      );
      const { current, hourly } = forecastData;
      if (
        !current ||
        !hourly?.time?.length ||
        !hourly.temperature_2m ||
        !hourly.weather_code
      ) {
        throw new Error("Weather forecast data is unavailable.");
      }

      const forecastStart = hourly.time.findIndex(
        (time) => time >= current.time
      );
      const startIndex = Math.max(0, forecastStart);
      const forecast = hourly.time
        .slice(startIndex, startIndex + 24)
        .map((time, index) => ({
          time,
          temperature: Math.round(hourly.temperature_2m[startIndex + index]),
          weatherCode: hourly.weather_code[startIndex + index],
        }));

      setWeatherData({
        cityName: [location.name, location.country].filter(Boolean).join(", "),
        temperature: Math.round(current.temperature_2m),
        description: getWeatherDescription(current.weather_code),
      });
      setHourlyForecast(forecast);
    } catch (error) {
      setError(error.message || "Error fetching weather data. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const displayWeather = () => {
    if (error) {
      return <p className="error">Error: {error}</p>;
    }

    if (loading) {
      return <p>Loading...</p>;
    }

    if (!weatherData) return null;

    return (
      <>
        <p>City: {weatherData.cityName}</p>
        <p>Description: {weatherData.description}</p>
        <p>Temperature: {weatherData.temperature}°C</p>
      </>
    );
  };

  const displayHourlyForecast = () => {
    if (!hourlyForecast || hourlyForecast.length === 0) {
      return null;
    }

    return hourlyForecast.map((item) => {
      return (
        <div className="hourly-item" key={item.time}>
          <span>{item.time.slice(11, 16)}</span>
          <span role="img" aria-label={getWeatherDescription(item.weatherCode)}>
            {getWeatherSymbol(item.weatherCode)}
          </span>
          <span>{item.temperature}°C</span>
        </div>
      );
    });
  };

  return (
    <div id="app-container">
      <h2>Simple Weather App</h2>
      <div>
        <input
          type="text"
          value={city}
          onChange={(e) => setCity(e.target.value)}
          placeholder="Enter city"
          onKeyPress={(e) => e.key === "Enter" && getWeather()}
        />
        <button onClick={getWeather} disabled={loading}>
          {loading ? "Searching..." : "Search"}
        </button>
      </div>
      <div id="weather-info">{displayWeather()}</div>
      <div id="hourly-forecast">
        {hourlyForecast.length > 0 && <h3>24-Hour Forecast</h3>}
        {displayHourlyForecast()}
      </div>
    </div>
  );
};

export default WeatherApp;

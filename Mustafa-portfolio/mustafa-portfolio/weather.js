const byId = id => document.getElementById(id);
const form = byId("search-form");
const loading = byId("loading");
const error = byId("error");
const matches = byId("matches");
const dashboard = byId("dashboard");
let requestNumber = 0;
function weatherCondition(code) {
  if (code === 0) return ["Clear sky", "☀️"];
  if (code === 1 || code === 2) return ["Partly cloudy", "🌤️"];
  if (code === 3) return ["Overcast", "☁️"];
  if (code === 45 || code === 48) return ["Fog", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Rain", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow", "❄️"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈️"];
  return ["Unknown conditions", "🌡️"];
}
async function getJSON(url) {
  const response = await fetch(url);
  if (!response.ok) throw new Error("Weather service is unavailable. Please try again.");
  return response.json();
}
function cityLabel(city) {
  return [...new Set([city.name, city.admin1, city.country].filter(Boolean))].join(", ");
}
function renderWeather(city, data) {
  const current = data.current;
  const [condition, icon] = weatherCondition(current.weather_code);
  byId("location").textContent = cityLabel(city);
  byId("condition").textContent = condition;
  byId("weather-icon").textContent = icon;
  byId("temperature").textContent = Math.round(current.temperature_2m);
  byId("humidity").textContent = current.relative_humidity_2m + "%";
  byId("wind").textContent = Math.round(current.wind_speed_10m) + " km/h";
  byId("pressure").textContent = Math.round(current.pressure_msl) + " hPa";
  byId("updated").textContent = "Local observation time · " + current.time.replace("T", " ");
  const forecast = byId("forecast");
  forecast.replaceChildren();
  data.daily.time.forEach((date, i) => {
    const [label, symbol] = weatherCondition(data.daily.weather_code[i]);
    const card = document.createElement("article");
    card.className = "forecast-day";
    const day = document.createElement("span");
    day.textContent = new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
    const graphic = document.createElement("div");
    graphic.className = "forecast-icon";
    graphic.textContent = symbol;
    graphic.title = label;
    const temp = document.createElement("strong");
    temp.textContent = Math.round(data.daily.temperature_2m_max[i]) + "° / " + Math.round(data.daily.temperature_2m_min[i]) + "°";
    card.append(day, graphic, temp);
    forecast.append(card);
  });
  dashboard.hidden = false;
}
async function loadForecast(city, id) {
  const params = new URLSearchParams({
    latitude: city.latitude, longitude: city.longitude,
    current: "temperature_2m,relative_humidity_2m,weather_code,wind_speed_10m,pressure_msl",
    daily: "weather_code,temperature_2m_max,temperature_2m_min",
    timezone: "auto", forecast_days: "5"
  });
  const data = await getJSON("https://api.open-meteo.com/v1/forecast?" + params);
  if (id === requestNumber) renderWeather(city, data);
}
async function selectCity(city) {
  const id = ++requestNumber;
  matches.hidden = true; error.hidden = true; dashboard.hidden = true; loading.hidden = false;
  try { await loadForecast(city, id); }
  catch (err) { if (id === requestNumber) { error.textContent = err.message || "Could not load weather."; error.hidden = false; } }
  finally { if (id === requestNumber) loading.hidden = true; }
}
async function searchCity(name, showChoices = true) {
  const id = ++requestNumber;
  loading.hidden = false; error.hidden = true; matches.hidden = true; dashboard.hidden = true;
  try {
    const params = new URLSearchParams({ name, count: "5", language: "en", format: "json" });
    const data = await getJSON("https://geocoding-api.open-meteo.com/v1/search?" + params);
    if (id !== requestNumber) return;
    const cities = data.results || [];
    if (!cities.length) throw new Error("City not found. Try another city name.");
    if (cities.length === 1 || !showChoices) {
      await loadForecast(cities[0], id);
    } else {
      matches.replaceChildren();
      const label = document.createElement("p"); label.textContent = "Choose a matching city:"; matches.append(label);
      cities.forEach(city => {
        const button = document.createElement("button"); button.type = "button"; button.textContent = cityLabel(city);
        button.addEventListener("click", () => selectCity(city)); matches.append(button);
      });
      matches.hidden = false;
    }
  } catch (err) {
    if (id === requestNumber) { error.textContent = err.message || "Could not load weather."; error.hidden = false; }
  } finally { if (id === requestNumber) loading.hidden = true; }
}
form.addEventListener("submit", event => {
  event.preventDefault();
  const name = byId("city").value.trim();
  if (name.length >= 2) searchCity(name);
});
searchCity("Chennai", false);

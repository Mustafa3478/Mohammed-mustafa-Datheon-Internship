// Open-Meteo weather codes. Current conditions also account for night.
function weatherCondition(code, isDay = true) {
  if (code === 0) return ["Clear sky", isDay ? "☀️" : "🌙"];
  if (code === 1 || code === 2) return ["Partly cloudy", isDay ? "🌤️" : "🌙"];
  if (code === 3) return ["Overcast", "☁️"];
  if ([45, 48].includes(code)) return ["Fog", "🌫️"];
  if ([51, 53, 55, 56, 57].includes(code)) return ["Drizzle", "🌦️"];
  if ([61, 63, 65, 66, 67, 80, 81, 82].includes(code)) return ["Rain", "🌧️"];
  if ([71, 73, 75, 77, 85, 86].includes(code)) return ["Snow", "❄️"];
  if ([95, 96, 99].includes(code)) return ["Thunderstorm", "⛈️"];
  return ["Unknown conditions", "🌡️"];
}
function cityLabel(city) {
  return [...new Set([city.name, city.admin1, city.country].filter(Boolean))].join(", ");
}
function measurement(value, unit, decimals = 0) {
  return Number.isFinite(value) ? value.toFixed(decimals) + unit : "—";
}
function chooseWeatherEffect(temperature, code) {
  if (!Number.isFinite(temperature)) return "none";
  if (temperature > 30) return "heat";
  if (temperature < 15) return "snow";
  return "none";
}

if (typeof module !== "undefined" && module.exports) {
  module.exports = { weatherCondition, cityLabel, measurement, chooseWeatherEffect };
}

if (typeof document !== "undefined") {
  const byId = id => document.getElementById(id);
  const form = byId("search-form");
  const loading = byId("loading");
  const errorBox = byId("error-box");
  const matches = byId("matches");
  const dashboard = byId("dashboard");
  let activeRequest;
  let retryAction = () => searchCity("Chennai", false);
  let selectedCity;

  async function getJSON(url, signal) {
    const controller = new AbortController();
    const cancel = () => controller.abort();
    if (signal.aborted) cancel();
    signal.addEventListener("abort", cancel, { once: true });
    const timeout = setTimeout(cancel, 12000);
    try {
      const response = await fetch(url, { signal: controller.signal });
      if (!response.ok) throw new Error("Weather service is unavailable. Please try again.");
      return await response.json();
    } catch (err) {
      if (signal.aborted) throw err;
      if (controller.signal.aborted) throw new Error("The request timed out. Please try again.");
      if (err instanceof TypeError) throw new Error("Could not connect. Check your internet connection and try again.");
      throw err;
    } finally {
      clearTimeout(timeout);
      signal.removeEventListener("abort", cancel);
    }
  }
  function renderWeather(city, data) {
    const current = data.current;
    const daily = data.daily;
    if (!current || !daily || !Array.isArray(daily.time) || !daily.time.length ||
        !Array.isArray(daily.weather_code) || !Array.isArray(daily.temperature_2m_max) ||
        !Array.isArray(daily.temperature_2m_min)) {
      throw new Error("Weather data is incomplete. Please try again.");
    }
    const [condition, icon] = weatherCondition(current.weather_code, current.is_day !== 0);
    if (window.setWeatherEffect) window.setWeatherEffect(chooseWeatherEffect(current.temperature_2m, current.weather_code));
    byId("location").textContent = cityLabel(city);
    byId("condition").textContent = condition;
    byId("weather-icon").textContent = icon;
    byId("temperature").textContent = Number.isFinite(current.temperature_2m) ? Math.round(current.temperature_2m) : "—";
    byId("humidity").textContent = measurement(current.relative_humidity_2m, "%");
    byId("wind").textContent = measurement(current.wind_speed_10m, " km/h");
    byId("pressure").textContent = measurement(current.pressure_msl, " hPa");
    byId("updated").textContent = "Local model time · " + (current.time || "Unavailable").replace("T", " ");
    const forecast = byId("forecast");
    forecast.replaceChildren();
    daily.time.slice(0, 5).forEach((date, i) => {
      const [label, symbol] = weatherCondition(daily.weather_code[i]);
      const card = document.createElement("article");
      card.className = "forecast-day";
      const day = document.createElement("span");
      day.textContent = new Date(date + "T12:00:00").toLocaleDateString(undefined, { weekday: "short", month: "short", day: "numeric" });
      const graphic = document.createElement("div");
      graphic.className = "forecast-icon";
      graphic.textContent = symbol;
      graphic.setAttribute("aria-label", label);
      const temp = document.createElement("strong");
      temp.textContent = measurement(daily.temperature_2m_max[i], "°") + " / " + measurement(daily.temperature_2m_min[i], "°");
      card.append(day, graphic, temp);
      forecast.append(card);
    });
    selectedCity = city;
    dashboard.hidden = false;
  }
  function beginRequest() {
    if (activeRequest) activeRequest.abort();
    activeRequest = new AbortController();
    loading.hidden = false;
    errorBox.hidden = true;
    matches.hidden = true;
    dashboard.hidden = true;
    if (window.setWeatherEffect) window.setWeatherEffect("none");
    return activeRequest;
  }
  async function loadForecast(city, signal) {
    const params = new URLSearchParams({
      latitude: city.latitude, longitude: city.longitude,
      current: "temperature_2m,relative_humidity_2m,weather_code,is_day,wind_speed_10m,pressure_msl",
      daily: "weather_code,temperature_2m_max,temperature_2m_min",
      timezone: "auto", forecast_days: "5"
    });
    const data = await getJSON("https://api.open-meteo.com/v1/forecast?" + params, signal);
    if (!signal.aborted) renderWeather(city, data);
  }
  async function runRequest(action) {
    const request = beginRequest();
    retryAction = () => runRequest(action);
    try { await action(request.signal); }
    catch (err) {
      if (!request.signal.aborted) {
        byId("error").textContent = err.message || "Could not load weather. Please try again.";
        errorBox.hidden = false;
      }
    } finally {
      if (activeRequest === request) loading.hidden = true;
    }
  }
  function selectCity(city) {
    return runRequest(signal => loadForecast(city, signal));
  }
  function searchCity(name, showChoices = true) {
    return runRequest(async signal => {
      const params = new URLSearchParams({ name, count: "5", language: "en", format: "json" });
      const data = await getJSON("https://geocoding-api.open-meteo.com/v1/search?" + params, signal);
      if (signal.aborted) return;
      const cities = data.results || [];
      if (!cities.length) throw new Error("City not found. Try another city name.");
      if (cities.length === 1 || !showChoices) {
        await loadForecast(cities[0], signal);
      } else {
        matches.replaceChildren();
        const label = document.createElement("p");
        label.textContent = "Choose a matching city:";
        matches.append(label);
        cities.forEach(city => {
          const button = document.createElement("button");
          button.type = "button";
          button.textContent = cityLabel(city);
          button.addEventListener("click", () => selectCity(city));
          matches.append(button);
        });
        matches.hidden = false;
      }
    });
  }
  form.addEventListener("submit", event => {
    event.preventDefault();
    const name = byId("city").value.trim();
    if (name.length >= 2) searchCity(name);
  });
  byId("retry").addEventListener("click", () => retryAction());
  byId("refresh").addEventListener("click", () => { if (selectedCity) selectCity(selectedCity); });
  searchCity("Chennai", false);
}

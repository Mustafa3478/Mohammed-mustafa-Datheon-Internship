const test = require("node:test");
const assert = require("node:assert/strict");
const { weatherCondition, cityLabel, measurement, chooseWeatherEffect } = require("../weather.js");

test("maps weather codes to conditions and icons", () => {
  assert.deepEqual(weatherCondition(0), ["Clear sky", "☀️"]);
  assert.deepEqual(weatherCondition(0, false), ["Clear sky", "🌙"]);
  assert.equal(weatherCondition(3)[0], "Overcast");
  assert.equal(weatherCondition(61)[0], "Rain");
  assert.equal(weatherCondition(75)[0], "Snow");
  assert.equal(weatherCondition(95)[0], "Thunderstorm");
  assert.equal(weatherCondition(999)[0], "Unknown conditions");
});
test("formats location names without duplicates", () => {
  assert.equal(cityLabel({ name: "Singapore", country: "Singapore" }), "Singapore");
  assert.equal(cityLabel({ name: "Chennai", admin1: "Tamil Nadu", country: "India" }), "Chennai, Tamil Nadu, India");
});
test("formats measurements and handles missing values", () => {
  assert.equal(measurement(25.6, " °C"), "26 °C");
  assert.equal(measurement(null, "%"), "—");
  assert.equal(measurement(undefined, " hPa"), "—");
});
test("selects heat, snow, or neutral backgrounds", () => {
  assert.equal(chooseWeatherEffect(31, 0), "heat");
  assert.equal(chooseWeatherEffect(14, 3), "snow");
  assert.equal(chooseWeatherEffect(15, 0), "none");
  assert.equal(chooseWeatherEffect(30, 0), "none");
  assert.equal(chooseWeatherEffect(23, 0), "none");
  assert.equal(chooseWeatherEffect(null, 0), "none");
});

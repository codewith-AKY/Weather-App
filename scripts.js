const cityInput = document.querySelector(".city-input");
const SearchBtn = document.querySelector(".search-button");

const apiKey = "ef187b940d0330ddf3eaafa87ad09741";

const countryTxt = document.querySelector(".country-txt");
const tempTxt = document.querySelector(".temp-txt");
const conditionTxt = document.querySelector(".conditions-txt");
const humidityValueTxt = document.querySelector(".humidity-value-txt");
const windValueTxt = document.querySelector(".wind-value-txt");
const forecastItemsContainer = document.querySelector(
  ".forecast-items-container"
);

const weatherSummaryImg = document.querySelector(".weather-summary-img");
const currentTimeTxt = document.querySelector(".current-time-txt");
const currentDateTxt = document.querySelector(".current-date-txt");

const notFoundSection = document.querySelector(".not-found");

const SearchCitySection = document.querySelector(".search-city");
const WeatherInfoSection = document.querySelector(".weather-info");

SearchBtn.addEventListener("click", () => {
  if (cityInput.value.trim() !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

cityInput.addEventListener("keydown", (event) => {
  if (event.key == "Enter" && cityInput.value.trim() !== "") {
    updateWeatherInfo(cityInput.value);
    cityInput.value = "";
    cityInput.blur();
  }
});

async function getFetchData(endPoint, city) {
  const apiUrl = `https://api.openweathermap.org/data/2.5/${endPoint}?q=${city}&appid=${apiKey}&units=metric`;
  const response = await fetch(apiUrl);

  return response.json();
}

function getWeatherIcon(id) {
  if (id <= 232) return "thunderstorm.svg";
  if (id <= 321) return "drizzle.svg";
  if (id <= 531) return "rain.svg";
  if (id <= 622) return "snow.svg";
  if (id <= 781) return "atmosphere.svg";
  if (id == 800) return "clear.svg";
  if (id <= 804) return "clouds.svg";
}
function getCurrentDate() {
  const currentDate = new Date();
  const options = {
    weekday: "short",
    month: "short",
    day: "2-digit",
  };
  return currentDate.toLocaleDateString("en-US", options);
}

async function updateWeatherInfo(city) {
  const weatherData = await getFetchData("weather", city);

  if (weatherData.cod != 200) {
    showDisplaySection(notFoundSection);
    return;
  }
  console.log(weatherData);

  const {
    name: cityName,
    sys: { country },
    main: { temp, humidity },
    weather: [{ id, main }],
    wind: { speed },
    timezone,
  } = weatherData;
  //update local time
  const utc = new Date().getTime() + new Date().getTimezoneOffset() * 60000;
  const localTime = new Date(utc + timezone * 1000);
  const timeString = localTime.toLocaleTimeString("en-US", {
    hour: "2-digit",
    minute: "2-digit",
  });

  //live updating clock
  clearInterval(window.timeUpdater); //stop previous timers
  window.timeUpdater = setInterval(() => {
    const utcNow =
      new Date().getTime() + new Date().getTimezoneOffset() * 60000;
    const localNow = new Date(utcNow + timezone * 1000);
    const timeString = localNow.toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
      second: "2-digit",
    });
    currentTimeTxt.textContent = timeString; //only update time text
  }, 1000);
  if (
    countryTxt &&
    tempTxt &&
    conditionTxt &&
    humidityValueTxt &&
    windValueTxt &&
    currentDateTxt &&
    weatherSummaryImg &&
    currentTimeTxt
  ) {
    countryTxt.textContent = `${cityName}, ${country}`;
    tempTxt.textContent = Math.round(temp) + "°C";
    conditionTxt.textContent = main;
    humidityValueTxt.textContent = humidity + "%";
    windValueTxt.textContent = speed + " M/s";
    currentDateTxt.textContent = getCurrentDate();
    currentTimeTxt.textContent = "local time: " + timeString;

    weatherSummaryImg.src = `./assets/weather/${getWeatherIcon(id)}`;
  }

  await updateForecastsInfo(city);
  showDisplaySection(WeatherInfoSection);
}
async function updateForecastsInfo(city) {
  const forecastData = await getFetchData("forecast", city);
  const timeTaken = "12:00:00";
  const todayDate = new Date().toISOString().split("T")[0];

  //clear previous forecast items
  forecastItemsContainer.innerHTML = "";
  forecastData.list.forEach((forecastWeather) => {
    if (
      forecastWeather.dt_txt.includes(timeTaken) &&
      !forecastWeather.dt_txt.includes(todayDate)
    ) {
      updateForecastsItem(forecastWeather);
    }
  });
}
function updateForecastsItem(weatherData) {
  const {
    dt_txt: date,
    weather: [{ id }],
    main: { temp },
  } = weatherData;
  const dateTaken = new Date(date);
  const dayoption = {
    day: "2-digit",
    month: "short",
  };
  const dateResult = dateTaken.toLocaleDateString("en-US", dayoption);

  const forecastItem = `<div class="forecast-item">
    <h3 class="forecast-day-txt">${dateResult}</h3>
    <img src="./assets/weather/${getWeatherIcon(
      id
    )}" alt="" class="forecast-weather-img">
    <h3 class="forecast-temp-txt">${Math.round(temp)}°C</h3>
  </div>`;
  forecastItemsContainer.insertAdjacentHTML("beforeend", forecastItem);
}

function showDisplaySection(section) {
  [WeatherInfoSection, SearchCitySection, notFoundSection].forEach(
    (section) => (section.style.display = "none")
  );

  section.style.display = "flex";
}



// DOM
const searchInput = document.getElementById('search');
const searchButton = document.querySelector('.search-btn');
const countryEl = document.querySelector('.country');
const dateEl = document.querySelector('.date');
const weatherNum = document.querySelector('.weather-number');
const weatherIcon = document.querySelector('#weather-img');
const unitBtn = document.querySelector('.units-btn');
const unitBtns = document.querySelector('.unit-btns');
const feels = document.querySelector('.feels');
const humidity = document.querySelector('.humidity');
const windSpeed = document.querySelector('.windspeed');
const prep = document.querySelector('.prep');
const errorEl = document.querySelector('.error');
const pickDaybtn = document.querySelector('.pick-day-btn');
const dayDropdown = document.querySelector('.day_dropdown');
const forecastContainer = document.querySelector('.weekly-forecast');
const hourlyContainer = document.querySelector('.hourly-container');
const switchBtn = document.querySelector('.switchbtn');
const loadingEl = document.querySelector('.loading');


const savedUnit = localStorage.getItem('unit');





// Units toggle

unitBtn.addEventListener('click', function(e){
    e.preventDefault();
   
  if (unitBtns.style.display === "none") {
    unitBtns.style.display = "flex";
  } else {
    unitBtns.style.display = "none";
  }

});


function showLoading() {
  loadingEl.style.display = "block";
}

function hideLoading() {
  loadingEl.style.display = "none";
};


// Day Toggle
pickDaybtn.addEventListener('click', (e) => {
    e.preventDefault();

    if (dayDropdown.style.display === "none") {
    dayDropdown.style.display = "flex";
  } else {
    dayDropdown.style.display = "none";
  }
});

function formatFullDate(dateString) {
  const date = new Date(dateString);

  const dayName = date.toLocaleDateString('en-US', { weekday: 'long' });
  const day = date.getDate();
  const month = date.toLocaleDateString('en-US', { month: 'long' });
  const year = date.getFullYear();

  return `${dayName}, ${getOrdinal(day)} ${month} ${year}`;
};

function getOrdinal(day) {
  if (day > 3 && day < 21) return day + "th";

  switch (day % 10) {
    case 1: return day + "st";
    case 2: return day + "nd";
    case 3: return day + "rd";
    default: return day + "th";
  }
};




// API KEY
const apiKey = "ef7ec1905adf4bd4b46155142261703";

let isCelsius = true;
let currentData = null;
let isLoading = false;

if (savedUnit === 'fahrenheit') {
  isCelsius = false;
} else {
  isCelsius = true;
};

switchBtn.textContent = isCelsius 
  ? "Switch to Imperial" 
  : "Switch to Metric";


// 🔍 Get weather by city
async function getWeatherByCity() {
  const city = searchInput.value.trim();
  if (!city) return;

  fetchWeather(city);
};

searchInput.addEventListener('keydown', (e) => {
  if (e.key === 'Enter') {
  e.preventDefault();
  getWeatherByCity();
  searchInput.value = "";
  }
});





// 📍 Get weather by location
function getCurrentLocationWeather() {
  navigator.geolocation.getCurrentPosition(
    (position) => {
      const lat = position.coords.latitude;
      const lon = position.coords.longitude;

      fetchWeather(`${lat},${lon}`);
    },
    () => {
      console.error("Location access denied");
    }
  );
};


// 🌐 Fetch weather (reusable)
async function fetchWeather(query) {
  try {

    const response = await fetch(
      `https://api.weatherapi.com/v1/forecast.json?key=${apiKey}&q=${query}&days=7`
    );

    if (!response.ok) {
      throw new Error("City not found");
    }

    const data = await response.json();
    console.log(data);

    currentData = data;
    displayWeather(data);

  } catch (error) {
    showError(error.message);
  } finally{
    isLoading = false;
    hideLoading();
  }
};

function showError(msg) {
  errorEl.textContent = msg;
  errorEl.style.display = "flex";

};

function clearError() {
  errorEl.style.display = "none";
};


switchBtn.addEventListener('click', () => {
  isCelsius = !isCelsius;

  // Save preference
  localStorage.setItem('unit', isCelsius ? 'celsius' : 'fahrenheit');

  // Update button text
  switchBtn.textContent = isCelsius 
    ? "Switch to Imperial" 
    : "Switch to Metric";

  // Re-render UI
  if (currentData) {
    displayWeather(currentData);
  }
});


// When a user click outside the units-btn
document.addEventListener('click', (e) => {
  const isClickInside = unitBtns.contains(e.target) || unitBtn.contains(e.target);

  if (!isClickInside) {
    unitBtns.style.display = "none";
  }
});



// 🎨 Update UI 
function displayWeather(data) {
  updateLocation(data);
  updateTemperature(data);
  updateCustomImage(data);
  renderForecast(data);
  renderHourlyForecast(
  data.forecast.forecastday[0],
  data.location.localtime
);
};

// 🌍 Update location + date
function updateLocation(data) {
  const city = data.location.name;
  const country = data.location.country;
  const formattedDate = formatFullDate(data.location.localtime);

  countryEl.textContent = `${city}, ${country}`;
  dateEl.textContent = formattedDate;
};

// 🌡️ Update temperature
function updateTemperature(data) {
  const temp = isCelsius ? data.current.temp_c : data.current.temp_f;
  const feelsLike = isCelsius ? data.current.feelslike_c : data.current.feelslike_f;
  const wind = isCelsius ? data.current.wind_kph : data.current.wind_mph;
  const precip = isCelsius ? data.current.precip_mm : data.current.precip_in;

  const tempUnit = isCelsius ? "°C" : "°F";
  const windUnit = isCelsius ? "km/h" : "mph";
  const precipUnit = isCelsius ? "mm" : "in";

  weatherNum.textContent = `${temp}${tempUnit}`;
  feels.textContent = `${feelsLike}${tempUnit}`;
  humidity.textContent = `${data.current.humidity}%`;
  windSpeed.textContent = `${wind} ${windUnit}`;
  prep.textContent = `${precip} ${precipUnit}`;
};



// 🌦️ Update weather icon
function updateCustomImage(data) {
  const condition = data.current.condition.text.toLowerCase();

  if (condition.includes('rain')) {
    weatherIcon.src = "./assets/images/icon-rain.webp";
  } else if (condition.includes('cloud')) {
    weatherIcon.src = "./assets/images/icon-overcast.webp";
  } else if (condition.includes('snow')) {
    weatherIcon.src = "./assets/images/icon-snow.webp";
  } else if (condition.includes('fog')) {
    weatherIcon.src = "./assets/images/icon-fog.webp";
  } else if (condition.includes('partly cloudy')) {
    weatherIcon.src = "./assets/images/icon-partly-cloudy.webp";
  } else {
    weatherIcon.src = "./assets/images/icon-sunny.webp";
  }
}


function getWeatherIcon(condition) {
  condition = condition.toLowerCase();

  if (condition.includes('rain')) {
    return "./assets/images/icon-rain.webp";
  } else if (condition.includes('cloud')) {
    return "./assets/images/icon-overcast.webp";
  } else if (condition.includes('snow')) {
    return "./assets/images/icon-snow.webp";
  } else if (condition.includes('fog')) {
    return "./assets/images/icon-fog.webp";
  } else if (condition.includes('partly cloudy')) {
    return "./assets/images/icon-partly-cloudy.webp";
  } else {
    return "./assets/images/icon-sunny.webp";
  }
}


function getDayName(dateString) {
  const date = new Date(dateString);

  return date.toLocaleDateString('en-US', {
    weekday: 'short'
  });
}

function renderForecast(data) {
  forecastContainer.innerHTML = "";

  data.forecast.forecastday.slice(1).forEach(day => {
    const div = document.createElement("div");
    div.classList.add("weekly-details");

    const dayName = getDayName(day.date);
    const temp = isCelsius ? day.day.avgtemp_c : day.day.avgtemp_f;
    const icon = getWeatherIcon(day.day.condition.text);

    div.innerHTML = `
      <p>${dayName}</p>
      <img src="${icon}" alt="">
      <h3>${temp}${isCelsius ? "°C" : "°F"}</h3>
    `;

    div.addEventListener("click", () => {
      renderHourlyForecast(day, data.location.localtime);
    });

    forecastContainer.appendChild(div);
  });
};


function renderHourlyForecast(dayData, locationTime) {
  hourlyContainer.innerHTML = "";


  const localDate = new Date(locationTime);
  const nextHour = localDate.getHours() + 1;

  let hoursToShow = dayData.hour.slice(nextHour, nextHour + 7);

  // handle overflow (end of day)
  if (hoursToShow.length < 7) {
    hoursToShow.push(...dayData.hour.slice(0, 7 - hoursToShow.length));
  }

  hoursToShow.forEach(hour => {
    const div = document.createElement("div");
    div.classList.add("hourly-details");

    const time = formatHour(hour.time);
    const temp = isCelsius ? hour.temp_c : hour.temp_f;
    const icon = getWeatherIcon(hour.condition.text);

    div.innerHTML = `
      <div class="img-p">
        <img src="${icon}" alt="${hour.condition.text}">
        <p>${time}</p>
      </div>
      <h3>${temp}${isCelsius ? "°C" : "°F"}</h3>
    `;

    hourlyContainer.appendChild(div);
  });
};

function formatHour(timeString) {
  const date = new Date(timeString);

  return date.toLocaleTimeString('en-US', {
    hour: 'numeric',
    hour12: true
  }).toLowerCase(); // → 2pm
};




// 🎯 Events
searchButton.addEventListener("click", getWeatherByCity);


// 🚀 Load with current location
getCurrentLocationWeather();









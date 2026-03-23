
const apikey = "5a78cc39037a9dcd418d8480e57a2536";
const apiCountryUrl = "https://flagcdn.com/w320/";

const cityInput = document.querySelector("#city-input");
const searchBtn = document.querySelector("#search");

const cityElement = document.querySelector("#city");
const tempElement = document.querySelector("#temperature span");
const descElement = document.querySelector("#description");
const weatherIconElement = document.querySelector("#weather-icon");
const countryElement = document.querySelector("#country");
const humidityElement = document.querySelector("#humidity span");
const windElement = document.querySelector("#wind span");

const weatherContainer = document.querySelector("#weather-data");
const errorMessageContainer = document.querySelector("#error-message");
const loadingContainer = document.querySelector("#loading");

// Inicializa com geolocalização se possível
window.addEventListener("load", () => {
    if ("geolocation" in navigator) {
        navigator.geolocation.getCurrentPosition(async (position) => {
            const lat = position.coords.latitude;
            const lon = position.coords.longitude;
            await showWeatherDataCoords(lat, lon);
        });
    }
});

const getWeatherData = async (city) => {
    const apiWeatherURL = `https://api.openweathermap.org/data/2.5/weather?q=${city}&units=metric&appid=${apikey}&lang=pt_br`;

    try {
        const res = await fetch(apiWeatherURL);
        if (!res.ok) {
            throw new Error(`Erro: ${res.statusText}`);
        }
        const data = await res.json();
        return data;
    } catch (error) {
        console.error("Erro ao buscar dados do clima:", error);
        return null;
    }
};

const getWeatherDataCoords = async (lat, lon) => {
    const apiWeatherURL = `https://api.openweathermap.org/data/2.5/weather?lat=${lat}&lon=${lon}&units=metric&appid=${apikey}&lang=pt_br`;
    try {
        const res = await fetch(apiWeatherURL);
        if (!res.ok) throw new Error(`Erro: ${res.statusText}`);
        return await res.json();
    } catch (error) {
        console.error("Erro na busca por coordenadas:", error);
        return null;
    }
};

const hideInformation = () => {
    errorMessageContainer.classList.add("hide");
    weatherContainer.classList.add("hide");
    loadingContainer.classList.remove("hide"); 
};

const preProcessData = (data) => {
    loadingContainer.classList.add("hide");
    if (!data) {
        errorMessageContainer.classList.remove("hide");
        return false;
    }
    return true;
};

const showWeatherDataCoords = async (lat, lon) => {
    hideInformation();
    const data = await getWeatherDataCoords(lat, lon);
    if (!preProcessData(data)) return;
    updateInterface(data);
};

const showWeatherData = async (city) => {
    hideInformation();
    const data = await getWeatherData(city);
    if (!preProcessData(data)) return;
    updateInterface(data);
};

const updateInterface = (data) => {

    cityElement.innerText = data.name;
    tempElement.innerText = parseInt(data.main.temp);
    descElement.innerText = data.weather[0].description;
    weatherIconElement.setAttribute("src", `https://openweathermap.org/img/wn/${data.weather[0].icon}.png`);
    countryElement.setAttribute("src", `https://flagcdn.com/w320/${data.sys.country.toLowerCase()}.png`);
    humidityElement.innerText = `${data.main.humidity}%`;
    const windSpeed = data.wind.speed ? (data.wind.speed * 3.6).toFixed(1) : 'N/A';
    windElement.innerText = `${windSpeed} km/h`;

    weatherContainer.classList.remove("hide");
    cityInput.value = ""; // UX: Limpa o input
};

searchBtn.addEventListener("click", (e) => {
    e.preventDefault();
    const city = cityInput.value.trim();
    if (!city) return;
    showWeatherData(city);
});

cityInput.addEventListener("keyup", (e) => {
    if (e.code === "Enter") {
        const city = e.target.value.trim();
        if (!city) return;
        showWeatherData(city);
    }
});
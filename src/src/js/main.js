const CONFIG = {
    ticketmasterKey: 'VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y',
    nagerBase: 'https://date.nager.at/api/v3',
    restCountriesBase: 'https://restcountries.com/v3.1',
    weatherUrl: (lat, lon) => `https://api.open-meteo.com/v1/forecast?latitude=${lat}&longitude=${lon}&current=temperature_2m,relative_humidity_2m&timezone=auto`,
    eventsUrl: (city, code) => `https://app.ticketmaster.com/discovery/v2/events.json?apikey=VwECw2OiAzxVzIqnwmKJUG41FbeXJk1y&city=${city}&countryCode=${code}&size=10`
};


const countrySelect = document.getElementById("global-country");
const citySelect = document.getElementById("global-city");
const searchBtn = document.getElementById("global-search-btn");
const holidaysContent = document.getElementById("holidays-content");
const weatherContent = document.getElementById("weather-content");
const eventsContent = document.getElementById("events-content");

let allCountriesData = [];


async function initApp() {
    try {
        const res = await fetch(`${CONFIG.nagerBase}/AvailableCountries`);
        allCountriesData = await res.json();
        

        countrySelect.innerHTML = '<option value="">Select Country</option>';
        allCountriesData.sort((a, b) => a.name.localeCompare(b.name)).forEach(c => {
            const opt = document.createElement("option");
            opt.value = c.countryCode;
            opt.textContent = c.name;
            countrySelect.appendChild(opt);
        });
        console.log("✅ Countries Loaded");
    } catch (err) {
        console.error("❌ Error loading countries:", err);
    }
}


async function fetchCities(countryCode) {
    if (!countryCode) return;
    try {
        const res = await fetch(`${CONFIG.restCountriesBase}/alpha/${countryCode}`);
        const [data] = await res.json();
        
        citySelect.innerHTML = "";
        if (data.capital) {
            data.capital.forEach(city => {
                const opt = document.createElement("option");
                opt.value = city;
                opt.textContent = city;
                citySelect.appendChild(opt);
            });
        }
    } catch (err) {
        console.error("❌ Error fetching cities:", err);
    }
}


function updateDashboardUI(countryData, city) {

    document.getElementById("selected-country-name").textContent = countryData.name.common;
    document.getElementById("selected-city-name").textContent = ` • ${city}`;
    document.getElementById("selected-country-flag").src = countryData.flags.png;


    document.querySelector('.dashboard-country-title h3').textContent = countryData.name.common;
    document.querySelector('.official-name').textContent = countryData.name.official;
    document.querySelector('.dashboard-country-flag').src = countryData.flags.png;
    

    const stats = document.querySelectorAll('.dashboard-country-detail .value');
    if (stats.length >= 3) {
        stats[0].textContent = countryData.capital?.[0] || "N/A";
        stats[1].textContent = countryData.population.toLocaleString();
        stats[2].textContent = `${countryData.area.toLocaleString()} km²`;
        if (stats[3]) stats[3].textContent = countryData.continents[0];
    }
}





searchBtn.addEventListener("click", async () => {
    const countryCode = countrySelect.value;
    const city = citySelect.value;

    if (!countryCode || !city) {
        Swal.fire("Info", "Please select a country and a city", "info");
        return;
    }

    Swal.fire({ title: 'Syncing Destination...', allowOutsideClick: false, didOpen: () => Swal.showLoading() });

    try {

        const res = await fetch(`${CONFIG.restCountriesBase}/alpha/${countryCode}`);
        const [countryData] = await res.json();
        const [lat, lon] = countryData.latlng;


        updateDashboardUI(countryData, city);

        Swal.close();

        const dashboardTab = document.querySelector('[data-view="dashboard"]');
        if (dashboardTab) dashboardTab.click();

    } catch (err) {
        console.error(err);
        Swal.fire("Error", "Could not fetch data for this location", "error");
    }
});


function initNavigation() {
    document.querySelectorAll('.nav-item').forEach(item => {
        item.addEventListener('click', function(e) {
            e.preventDefault();
            const viewId = this.getAttribute('data-view');
            document.querySelectorAll('.nav-item').forEach(n => n.classList.remove('active'));
            document.querySelectorAll('.view').forEach(v => v.classList.remove('active'));
            this.classList.add('active');
            document.getElementById(`${viewId}-view`).classList.add('active');
        });
    });
}


document.addEventListener('DOMContentLoaded', () => {
    initApp();
    initNavigation();
    countrySelect.addEventListener("change", () => fetchCities(countrySelect.value));
});
const API_KEY = '2816507926ff430e90e101802252911';
const BASE_URL = 'https://api.weatherapi.com/v1';


const cityInput = document.getElementById('cityInput');
const searchBtn = document.getElementById('searchBtn');
const locName = document.getElementById('locName');
const locMeta = document.getElementById('locMeta');
const localTime = document.getElementById('localTime');
const tz = document.getElementById('tz');
const condIcon = document.getElementById('condIcon');
const tempC = document.getElementById('tempC');
const condText = document.getElementById('condText');
const feels = document.getElementById('feels');
const humidity = document.getElementById('humidity');
const wind = document.getElementById('wind');
const vis = document.getElementById('vis');
const aqIndex = document.getElementById('aqIndex');
const aqText = document.getElementById('aqText');
const aqDetails = document.getElementById('aqDetails');
const pressure = document.getElementById('pressure');
const gust = document.getElementById('gust');
const forecastDate = document.getElementById('forecastDate');
const forecastCond = document.getElementById('forecastCond');
const tempRange = document.getElementById('tempRange');
const chanceRain = document.getElementById('chanceRain');
const hourlyContainer = document.getElementById('hourlyContainer');
const dew = document.getElementById('dew');
const uv = document.getElementById('uv');
const cloud = document.getElementById('cloud');
const precip = document.getElementById('precip');
const latlon = document.getElementById('latlon');
const sunrise = document.getElementById('sunrise');
const sunset = document.getElementById('sunset');
const windDir = document.getElementById('windDir');
const windMph = document.getElementById('windMph');
const chanceSnow = document.getElementById('chanceSnow');
const pressureIn = document.getElementById('pressureIn');


function safeIcon(url) {
    if (!url) return '';
    if (url.startsWith('//')) return 'https:' + url;
    return url;
}
function setText(el, v) { if (el) el.textContent = v }
function aqiLabel(val) {
    if (val <= 1) return 'Good';
    if (val <= 2) return 'Fair';
    if (val <= 3) return 'Moderate';
    if (val <= 4) return 'Poor';
    return 'Very poor';
}


function render(data) {
    const loc = data.location; const cur = data.current; const f0 = data.forecast && data.forecast.forecastday && data.forecast.forecastday[0];
    setText(locName, loc.name || '—');
    setText(locMeta, [loc.region, loc.country].filter(Boolean).join(' • '));
    setText(localTime, 'Local: ' + (loc.localtime || '--'));
    setText(tz, 'TZ: ' + (loc.tz_id || '--'));

    condIcon.src = safeIcon((cur.condition && cur.condition.icon) || '');
    condIcon.alt = (cur.condition && cur.condition.text) || 'weather';
    setText(tempC, (cur.temp_c != null) ? Math.round(cur.temp_c) + '°C' : '--');
    setText(condText, (cur.condition && cur.condition.text) || '--');
    setText(feels, 'Feels like ' + (cur.feelslike_c != null ? cur.feelslike_c + '°C' : '--'));

    setText(humidity, 'Humidity: ' + (cur.humidity ?? '--') + '%');
    setText(wind, 'Wind: ' + (cur.wind_kph ?? '--') + ' kph');
    setText(vis, 'Vis: ' + (cur.vis_km ?? '--') + ' km');

   
    const aqi = (cur.air_quality && (cur.air_quality['us-epa-index'] || cur.air_quality['gb-defra-index'])) || 1;
    setText(aqIndex, aqi);
    setText(aqText, aqiLabel(aqi));
    setText(aqDetails, 'PM2.5: ' + ((cur.air_quality && cur.air_quality.pm2_5) ? cur.air_quality.pm2_5 + ' µg/m³' : '--'));

    setText(pressure, (cur.pressure_mb ?? '--') + ' mb');
    setText(gust, 'Gust: ' + (cur.gust_kph ?? '--') + ' kph');

    if (f0) {
        setText(forecastDate, f0.date);
        setText(forecastCond, (f0.day && f0.day.condition && f0.day.condition.text) || '--');
        setText(tempRange, (f0.day ? Math.round(f0.day.maxtemp_c) : '--') + ' / ' + (f0.day ? Math.round(f0.day.mintemp_c) : '--') + '°C');
        setText(chanceRain, 'Rain: ' + ((f0.day && f0.day.daily_chance_of_rain) ? f0.day.daily_chance_of_rain + '%' : '--'));
    } else {
        setText(forecastDate, '—'); setText(forecastCond, '—'); setText(tempRange, '— / —°C'); setText(chanceRain, 'Rain: —');
    }

    
    hourlyContainer.innerHTML = '';
    if (f0 && f0.hour) {
        f0.hour.forEach(h => {
            const div = document.createElement('div'); div.className = 'hour';
            const t = (h.time || '').split(' ')[1] || (h.time || '');
            div.innerHTML = `<div style="font-weight:600">${t}</div><img src="${safeIcon(h.condition && h.condition.icon)}" alt="icon" style="width:36px;height:36px;display:block;margin:8px auto"><div style="font-weight:700">${(h.temp_c != null) ? Math.round(h.temp_c) + '°C' : '—'}</div>`;
            hourlyContainer.appendChild(div);
        });
    }

    
    setText(dew, cur.dewpoint_c != null ? cur.dewpoint_c + '°C' : '--');
    setText(uv, cur.uv != null ? cur.uv : '--');
    setText(cloud, cur.cloud != null ? cur.cloud + '%' : '--');
    setText(precip, cur.precip_mm != null ? cur.precip_mm + ' mm' : '--');
    setText(latlon, (loc.lat != null ? loc.lat : '--') + ' / ' + (loc.lon != null ? loc.lon : '--'));
    setText(sunrise, (f0 && f0.astro && f0.astro.sunrise) || '--');
    setText(sunset, (f0 && f0.astro && f0.astro.sunset) || '--');
    setText(windDir, 'Dir: ' + (cur.wind_dir || '--'));
    setText(windMph, (cur.wind_mph != null ? cur.wind_mph : '--') + ' mph');
    setText(chanceSnow, 'Snow: ' + ((f0 && f0.day && f0.day.daily_chance_of_snow) || 0) + '%');
    setText(pressureIn, (cur.pressure_in != null ? cur.pressure_in + ' in' : '--'));

    document.title = (loc.name || 'Weather') + ' — ' + ((cur.temp_c != null) ? cur.temp_c + '°C' : '');
    
}


async function fetchWeather(city) {
    if (!API_KEY) { throw new Error('No API key provided'); }
    const url = `${BASE_URL}/forecast.json?key=${API_KEY}&q=${encodeURIComponent(city)}&days=3&aqi=yes&alerts=no`;
    const res = await fetch(url);
    if (!res.ok) {
        const body = await res.text().catch(() => '');
        throw new Error('Fetch failed: ' + res.status + ' ' + res.statusText + ' ' + body);
    }
    const data = await res.json();
    return data;
}


async function doSearch() {
    const city = (cityInput.value || '').trim();
    if (!city) return;
    searchBtn.disabled = true; searchBtn.textContent = 'Loading...';
    try {
        const data = await fetchWeather(city);
        render(data);
    } catch (e) {
        console.error(e);
        alert('Could not load weather for "' + city + '". Check console for details.');
    } finally {
        searchBtn.disabled = false; searchBtn.textContent = 'Search';
    }
}

searchBtn.addEventListener('click', doSearch);
cityInput.addEventListener('keydown', e => { if (e.key === 'Enter') doSearch(); });


(function init() {
    const defaultCity = cityInput.value || 'London';
   
    fetchWeather(defaultCity).then(render).catch(err => {
        console.warn('initial load failed:', err);
        
    });
})();
async function weatherBehindWindow() {
  const weatherImage = document.getElementById('weather');

  // Helper to wrap the Geolocation API in a Promise
  function getUserCoordinates() {
    return new Promise((resolve, reject) => {
      if (!navigator.geolocation) {
        reject(new Error('Geolocation is not supported by your browser.'));
      } else {
        navigator.geolocation.getCurrentPosition(
          (position) => resolve(position.coords),
          (error) => reject(error)
        );
      }
    });
  }

  async function getLocalWeather(lat, lon) {
    // Only send the Accept header; browsers manage User-Agent automatically
    const headers = {
      'Accept': 'application/geo+json'
    };

    try {
      const pointsRes = await fetch(`https://api.weather.gov/points/${lat},${lon}`, { headers });
      if (!pointsRes.ok) {
        throw new Error(`Points lookup failed: ${pointsRes.status}`);
      }
      const pointsData = await pointsRes.json();
      const forecastUrl = pointsData.properties.forecast;

      const forecastRes = await fetch(forecastUrl, { headers });
      if (!forecastRes.ok) {
        throw new Error(`Forecast fetch failed: ${forecastRes.status}`);
      }
      const forecastData = await forecastRes.json();

      const periods = forecastData.properties.periods;
      const currentPeriod = periods[0];

      console.log(`${currentPeriod.name}: ${currentPeriod.temperature}°${currentPeriod.temperatureUnit}`);
      console.log(`Conditions: ${currentPeriod.shortForecast}`);
      console.log(`Details: ${currentPeriod.detailedForecast}`);

      return periods;
    } catch (error) {
      console.error('Error fetching NWS weather:', error);
    }
  }

  try {
    // 1. Wait for the user's coordinates (fallback to Columbus, OH if denied/unavailable)
    const coords = await getUserCoordinates();
    const lat = coords.latitude.toFixed(4);
    const lon = coords.longitude.toFixed(4);

    console.log(`Fetching weather for: ${lat}, ${lon}`);

    // 2. Wait for the weather data to return
    const periods = await getLocalWeather(lat, lon);
    
    if (periods) {
      console.log('Weather data fetched and logged to console.');
      // You can now use periods[0].shortForecast to update `weatherImage`!
    }
  } catch (geoError) {
    console.error('Location error:', geoError.message);
  }
}

// Don't forget to call the function!
weatherBehindWindow();

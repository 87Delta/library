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

function updateWindowImage(){
  const date = new Date();
  const season = date.getMonth();
  const seasonImage = document.getElementById("weather"); // Get the image element - seasonImage has id weather

  if (!seasonImage) {
    console.error("Could not find image element with ID weather");
    return;
  } 
  else if (season <= 1 || season === 11){
    seasonImage.src = "../assests/gifs/winter.gif";
  }
  else if (season >= 2 && season <= 4){
    seasonImage.src = "../assests/gifs/spring.gif";
  }
  else if (season >= 5 && season <= 7){
    seasonImage.src = "../assests/gifs/summer.gif";
  }
  else if (season >= 8 && season <= 10){
    seasonImage.src = "../assests/gifs/autumn.gif";
  }
  else{
    seasonImage.src = "../assests/gifs/winter.gif";
  }
  
  document.addEventListener("DOMContentLoaded", () => {
  updateWindowImage();
});
}

function addToLibrary() {
  const booksToLibrary = document.getElementById('addToLibrary');
  const bookTitle = prompt("Enter the title of the book you want to add to your library:");
  
  booksToLibrary.addEventListener('click', (event) => {
    const newBook = document.createElement('input');

    newBook.placeholder = "Enter book title";
    //newBook.textContent = bookTitle;
    //booksToLibrary.after(newBook);
  })

  if (bookTitle) {
    // Here you would typically send this data to a server or save it in local storage
    console.log(`Book added to library: ${bookTitle}`);
  }
}

// Don't forget to call the function!
weatherBehindWindow();
updateWindowImage();

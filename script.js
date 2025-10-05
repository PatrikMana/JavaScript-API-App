const countrySelect = document.getElementById("country-select");
const fetchButton = document.getElementById("fetch-data");
const resultsDiv = document.getElementById("results");

async function fetchCountries() {
  try {
    const response = await fetch("https://restcountries.com/v3.1/all");
    const countries = await response.json();

    const sortedCountries = countries.sort((a, b) => {
      const nameA = a.name.common.toLowerCase();
      const nameB = b.name.common.toLowerCase();
      return nameA.localeCompare(nameB);
    });

    sortedCountries.forEach((country) => {
      const option = document.createElement("option");
      option.value = country.name.common;
      option.textContent = country.name.common;
      countrySelect.appendChild(option);
    });
  } catch (error) {
    console.error("List of countries:", error);
  }
}

async function fetchCountryData(countryName) {
  try {
    const response = await fetch(`https://restcountries.com/v3.1/name/${countryName}`);
    const data = await response.json();
    const country = data[0];

    const neighbors = await fetchNeighborNames(country.borders || []);
    const countryData = {
      flag: country.flags.png,
      area: country.area,
      capital: country.capital ? country.capital[0] : "N/A",
      population: country.population,
      continent: country.continents ? country.continents[0] : "N/A",
      timezones: country.timezones ? country.timezones.join(", ") : "N/A",
      map: country.maps ? country.maps.googleMaps : "N/A",
      neighbors: neighbors.length > 0 ? neighbors.join(", ") : "None",
    };

    displayResults(countryName, countryData);
  } catch (error) {
    console.error("Error fetching country data:", error);
    resultsDiv.innerHTML = "<p>Something went wrong or country doesn't exist.<p>";
  }
}

async function fetchNeighborNames(borders) {
  if (!borders.length) return [];
  try {
    const response = await fetch("https://restcountries.com/v3.1/all");
    const countries = await response.json();

    return borders.map((code) => {
      const neighbor = countries.find((country) => country.cca3 === code);
      return neighbor ? neighbor.name.common : code;
    });
  } catch (error) {
    console.error("Neighboring country names:", error);
    return borders;
  }
}

function displayResults(countryName, data) {
  resultsDiv.innerHTML = "";

  const countryTitle = document.createElement("h2");
  countryTitle.textContent = countryName;

  const flagImage = document.createElement("img");
  flagImage.src = data.flag;
  flagImage.alt = `${countryName} Flag`;
  flagImage.style.width = "250px";

  const resultsContent = document.createElement("div");
  resultsContent.innerHTML = `
    <p><strong>Area:</strong> ${data.area.toLocaleString()} km²</p>
    <p><strong>Capital:</strong> ${data.capital}</p>
    <p><strong>Population:</strong> ${data.population.toLocaleString()}</p>
    <p><strong>Continent:</strong> ${data.continent}</p>
    <p><strong>Timezones:</strong> ${data.timezones}</p>
    <p><strong>Neighboring Countries:</strong> ${data.neighbors}</p>
    <p><strong>Map:</strong> <a href="${data.map}" target="_blank">View on Google Maps</a></p>
  `;

  resultsDiv.appendChild(countryTitle);
  resultsDiv.appendChild(flagImage);
  resultsDiv.appendChild(resultsContent);
}

fetchButton.addEventListener("click", () => {
  const selectedCountryName = countrySelect.value;

  if (selectedCountryName) {
    fetchCountryData(selectedCountryName);
  } else {
    resultsDiv.innerHTML = "<p>Please select a country.</p>";
  }
});

fetchCountries();
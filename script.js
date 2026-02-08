const shows = [
  { id: 82, name: "Game of Thrones" },
  { id: 431, name: "Friends" },
  { id: 169, name: "Breaking Bad" }
];

let allEpisodes = []; 

function setup() {
  createControls(); // combined controls for search, dropdowns and counter
  loadShowEpisodes(shows[0].id); 
}

// create the top bar with all controls
function createControls() {
  const rootElem = document.getElementById("root");
  
  const controlsWrapper = document.createElement("div");
  controlsWrapper.id = "controls-wrapper";
  
  // 1. Show Selector (Dropdown for Series)
  const showSelect = document.createElement("select");
  showSelect.id = "show-selector";
  shows.forEach(show => {
    const option = document.createElement("option");
    option.value = show.id;
    option.textContent = show.name;
    showSelect.appendChild(option);
  });

  // 2. Episode Selector (Dropdown for specific episodes)
  const episodeSelect = document.createElement("select");
  episodeSelect.id = "episode-selector";

  // 3. Search Input
  const searchInput = document.createElement("input");
  searchInput.id = "search-input";
  searchInput.type = "text";
  searchInput.placeholder = "Search name or code...";

  // 4. Counter
  const counter = document.createElement("span");
  counter.id = "search-count";

  controlsWrapper.append(searchInput, showSelect, episodeSelect, counter);
  rootElem.before(controlsWrapper); // put it above the root

  // --- Events ---
  showSelect.addEventListener("change", e => {
    loadShowEpisodes(parseInt(e.target.value));
  });

  searchInput.addEventListener("input", e => {
    const query = e.target.value.toLowerCase();
    const filtered = allEpisodes.filter(ep => {
      const code = getEpisodeCode(ep.season, ep.number).toLowerCase();
      // only search in Name and Code (not summary)
      return ep.name.toLowerCase().includes(query) || code.includes(query);
    });
    makePageForEpisodes(filtered);
  });

  episodeSelect.addEventListener("change", e => {
    const val = e.target.value;
    if (val === "all") makePageForEpisodes(allEpisodes);
    else makePageForEpisodes(allEpisodes.filter(ep => ep.id == val));
  });
}

// fill the episode dropdown based on current data
function updateEpisodeDropdown(episodes) {
  const episodeSelect = document.getElementById("episode-selector");
  episodeSelect.innerHTML = '<option value="all">All Episodes</option>';
  episodes.forEach(ep => {
    const option = document.createElement("option");
    option.value = ep.id;
    option.textContent = `${getEpisodeCode(ep.season, ep.number)} - ${ep.name}`;
    episodeSelect.appendChild(option);
  });
}

function loadShowEpisodes(showId) {
  fetch(`https://api.tvmaze.com/shows/${showId}/episodes`)
    .then(res => res.json())
    .then(episodes => {
      allEpisodes = episodes; 
      updateEpisodeDropdown(episodes);
      makePageForEpisodes(episodes);
    })
    .catch(err => console.error(err));
}

function getEpisodeCode(season, number) {
  const s = String(season).padStart(2, "0");
  const e = String(number).padStart(2, "0");
  return `S${s}E${e}`;
}

function makePageForEpisodes(episodeList) {
  const rootElem = document.getElementById("root");
  rootElem.innerHTML = ""; 

  // update the counter text
  const counter = document.getElementById("search-count");
  counter.textContent = `Found ${episodeList.length}/${allEpisodes.length} episodes`;

  episodeList.forEach(episode => {
    const episodeDiv = document.createElement("article");
    episodeDiv.className = "episode-card";

    const code = getEpisodeCode(episode.season, episode.number);
    const cleanSummary = episode.summary ? episode.summary.replace(/<[^>]*>/g, "") : "No summary.";

    episodeDiv.innerHTML = `
      <div class="card-header">
        <h3>${code} - ${episode.name}</h3>
      </div>
      <img src="${episode.image ? episode.image.medium : ''}" alt="${episode.name}">
      <div class="card-summary">
        ${cleanSummary}
      </div>
    `;
    rootElem.appendChild(episodeDiv);
  });

  // Footer
  const footer = document.createElement("footer");
  footer.innerHTML = `<p>Data from <a href="https://www.tvmaze.com" target="_blank">TVMaze.com</a></p>`;
  rootElem.appendChild(footer);
}

window.onload = setup;
const API_BASE = 'http://localhost:8080';

const sourceInput     = document.getElementById('sourceCode');
const destInput       = document.getElementById('destCode');
const searchBtn       = document.getElementById('searchBtn');
const swapBtn         = document.getElementById('swapBtn');
const loader          = document.getElementById('loader');
const errorBox        = document.getElementById('errorBox');
const errorMsg        = document.getElementById('errorMsg');
const resultsContainer = document.getElementById('resultsContainer');
const resultsMeta     = document.getElementById('resultsMeta');
const resultsBadge    = document.getElementById('resultsBadge');
const noResults       = document.getElementById('noResults');
const decoDivider     = document.getElementById('decoDivider');

/* ── Helpers ───────────────────────────────── */

function calcDuration(dep, arr) {
  const [dh, dm] = dep.split(':').map(Number);
  let [ah, am]   = arr.split(':').map(Number);
  let mins = (ah * 60 + am) - (dh * 60 + dm);
  if (mins < 0) mins += 24 * 60;
  const h = Math.floor(mins / 60), m = mins % 60;
  return h > 0 ? `${h}h ${m}m` : `${m}m`;
}

function resetUI() {
  errorBox.style.display       = 'none';
  resultsContainer.innerHTML   = '';
  resultsMeta.style.display    = 'none';
  noResults.style.display      = 'none';
  decoDivider.style.display    = 'none';
}

function showError(msg) {
  errorMsg.textContent     = msg;
  errorBox.style.display   = 'flex';
  loader.style.display     = 'none';
  searchBtn.disabled       = false;
}

/* ── Card renderer ─────────────────────────── */

function renderTicket(train, index) {
  const duration = calcDuration(train.departureTime, train.arrivalTime);

  const ticket = document.createElement('div');
  ticket.className = 'result-ticket';
  ticket.style.animationDelay = `${index * 0.1}s`;

  ticket.innerHTML = `
    <div class="ticket-top">
      <div class="train-badge">
        <div class="train-num-box">${train.train.trainNumber}</div>
        <div>
          <div class="train-title">${train.train.trainName}</div>
          <div class="train-class">Express · All Classes Available</div>
        </div>
      </div>
      <div class="duration-tag">
        <div class="duration-value">${duration}</div>
        <div class="duration-label">Journey</div>
      </div>
    </div>

    <div class="journey-strip">
      <div class="stn-block">
        <div class="stn-time">${train.departureTime}</div>
        <div class="stn-name">${train.source.stationName}</div>
        <div class="stn-code">${train.source.stationCode}</div>
      </div>

      <div class="route-line">
        <div class="route-dots">
          <div class="r-dot"></div>
          <div class="r-track">
            <span class="r-arrow">›</span>
          </div>
          <div class="r-dot end"></div>
        </div>
        <div class="route-label">Direct</div>
      </div>

      <div class="stn-block stn-block-right">
        <div class="stn-time arr">${train.arrivalTime}</div>
        <div class="stn-name">${train.destination.stationName}</div>
        <div class="stn-code">${train.destination.stationCode}</div>
      </div>
    </div>
  `;

  return ticket;
}

/* ── Main search ───────────────────────────── */

async function searchTrains() {
  const src = sourceInput.value.trim().toUpperCase();
  const dst = destInput.value.trim().toUpperCase();

  if (!src || !dst) {
    showError('Please enter both departure and arrival station codes.');
    return;
  }

  resetUI();
  loader.style.display  = 'flex';
  searchBtn.disabled    = true;

  try {
    const res = await fetch(
      `${API_BASE}/search/by-code?sourceCode=${src}&destinationCode=${dst}`
    );

    if (!res.ok) throw new Error(`Server responded with ${res.status} ${res.statusText}`);

    const data = await res.json();

    loader.style.display = 'none';
    searchBtn.disabled   = false;

    if (!data || data.length === 0) {
      noResults.style.display = 'block';
      return;
    }

    // Show deco divider + results header
    decoDivider.style.display = 'flex';
    resultsMeta.style.display = 'flex';
    resultsBadge.textContent  = `${data.length} train${data.length !== 1 ? 's' : ''} found`;

    data.forEach((t, i) => resultsContainer.appendChild(renderTicket(t, i)));

  } catch (err) {
    if (err.name === 'TypeError' && err.message.includes('fetch')) {
      showError('Cannot reach the server at localhost:8080. Is it running?');
    } else {
      showError(err.message || 'An unexpected error occurred. Please try again.');
    }
  }
}

/* ── Events ────────────────────────────────── */

searchBtn.addEventListener('click', searchTrains);

swapBtn.addEventListener('click', () => {
  [sourceInput.value, destInput.value] = [destInput.value, sourceInput.value];
});

[sourceInput, destInput].forEach(el => {
  el.addEventListener('keydown', e => { if (e.key === 'Enter') searchTrains(); });
  el.addEventListener('input',   () => { el.value = el.value.toUpperCase(); });
});

/* ── Pre-fill demo values ───────────────────── */
sourceInput.value = 'NDLS';
destInput.value   = 'CST';
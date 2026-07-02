const state = {
  page: 1,
  limit: 20,
  total: 0,
};

const scanForm = document.getElementById('scan-form');
const formError = document.getElementById('form-error');
const scansBody = document.getElementById('scans-body');
const pageInfo = document.getElementById('page-info');
const prevPageBtn = document.getElementById('prev-page');
const nextPageBtn = document.getElementById('next-page');

async function submitScan(event) {
  event.preventDefault();
  formError.textContent = '';

  const payload = {
    qrCode: document.getElementById('qrCode').value.trim(),
    eventType: document.getElementById('eventType').value,
    location: document.getElementById('location').value.trim(),
    scannedBy: document.getElementById('scannedBy').value.trim(),
  };

  try {
    const response = await fetch('/scan', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(payload),
    });

    const result = await response.json();

    if (!result.success) {
      formError.textContent = result.error;
      return;
    }

    scanForm.reset();
    state.page = 1;
    await loadScans();
  } catch (err) {
    formError.textContent = 'Failed to submit scan. Please try again.';
  }
}

async function loadScans() {
  try {
    const url = `/scans?page=${state.page}&limit=${state.limit}`;
    const response = await fetch(url);
    const result = await response.json();

    if (!result.success) {
      formError.textContent = result.error;
      return;
    }

    const { data, page, limit, total } = result.data;
    state.page = page;
    state.limit = limit;
    state.total = total;

    renderScans(data);
    renderPagination();
  } catch (err) {
    formError.textContent = 'Failed to load scan history.';
  }
}

function renderScans(rows) {
  scansBody.innerHTML = '';

  rows.forEach((row) => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${row.id}</td>
      <td>${row.qr_code}</td>
      <td>${row.event_type}</td>
      <td>${row.location}</td>
      <td>${row.scanned_by}</td>
      <td>${row.scanned_at}</td>
    `;
    scansBody.appendChild(tr);
  });
}

function renderPagination() {
  const totalPages = Math.max(1, Math.ceil(state.total / state.limit));
  pageInfo.textContent = `Page ${state.page} of ${totalPages}`;
  prevPageBtn.disabled = state.page <= 1;
  nextPageBtn.disabled = state.page >= totalPages;
}

prevPageBtn.addEventListener('click', () => {
  if (state.page > 1) {
    state.page -= 1;
    loadScans();
  }
});

nextPageBtn.addEventListener('click', () => {
  const totalPages = Math.max(1, Math.ceil(state.total / state.limit));
  if (state.page < totalPages) {
    state.page += 1;
    loadScans();
  }
});

scanForm.addEventListener('submit', submitScan);

loadScans();

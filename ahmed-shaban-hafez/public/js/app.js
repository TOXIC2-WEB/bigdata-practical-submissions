'use strict';

const API = '/api/pitches';

const form = document.getElementById('pitchForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const submitLabel = document.getElementById('submitLabel');
const cancelBtn = document.getElementById('cancelBtn');
const cardsEl = document.getElementById('cards');
const emptyEl = document.getElementById('empty');
const alertEl = document.getElementById('alert');
const countEl = document.getElementById('count');

const state = {
  pitches: [],
  editingId: null,
};

let alertTimer = null;

/* ---------------- helpers ---------------- */

function escapeHtml(value) {
  return String(value == null ? '' : value)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;');
}

function formatPrice(value) {
  const num = Number(value);
  const text = Number.isFinite(num) ? num.toLocaleString('en-US') : String(value);
  return `${text} ج.م للساعة`;
}

function showAlert(message, type) {
  clearTimeout(alertTimer);
  alertEl.textContent = message;
  alertEl.className = `alert alert-${type === 'success' ? 'success' : 'error'}`;
  alertEl.hidden = false;
  alertEl.scrollIntoView({ behavior: 'smooth', block: 'nearest' });
  if (type === 'success') {
    alertTimer = setTimeout(hideAlert, 4000);
  }
}

function hideAlert() {
  alertEl.hidden = true;
  alertEl.textContent = '';
}

async function api(path, options) {
  const res = await fetch(path, {
    headers: { 'Content-Type': 'application/json' },
    ...(options || {}),
  });

  let data = null;
  try {
    data = await res.json();
  } catch (err) {
    data = null;
  }

  if (!res.ok) {
    const message =
      (data && (data.message || (Array.isArray(data.errors) ? data.errors.join('، ') : null))) ||
      `فشل الطلب (كود ${res.status})`;
    const error = new Error(message);
    error.status = res.status;
    throw error;
  }

  return data;
}

/* ---------------- rendering ---------------- */

function cardHtml(pitch) {
  return `
    <article class="card" data-id="${escapeHtml(pitch._id)}">
      <div class="card-top">
        <h3>${escapeHtml(pitch.name)}</h3>
        <span class="price">${escapeHtml(formatPrice(pitch.pricePerHour))}</span>
      </div>
      <p class="card-row">
        <svg class="icon"><use href="#i-pin" /></svg>
        <span>${escapeHtml(pitch.area)}</span>
      </p>
      <p class="card-row">
        <svg class="icon"><use href="#i-phone" /></svg>
        <a href="tel:${escapeHtml(pitch.phone)}" dir="ltr">${escapeHtml(pitch.phone)}</a>
      </p>
      <div class="card-actions">
        <button type="button" class="btn btn-edit" data-action="edit">
          <svg class="icon"><use href="#i-edit" /></svg>
          <span>تعديل</span>
        </button>
        <button type="button" class="btn btn-delete" data-action="delete">
          <svg class="icon"><use href="#i-trash" /></svg>
          <span>حذف</span>
        </button>
      </div>
    </article>
  `;
}

function render() {
  const list = state.pitches;
  countEl.textContent = String(list.length);
  cardsEl.innerHTML = list.map(cardHtml).join('');
  emptyEl.hidden = list.length > 0;
}

async function loadPitches() {
  try {
    const pitches = await api(API);
    state.pitches = Array.isArray(pitches) ? pitches : [];
    render();
  } catch (err) {
    state.pitches = [];
    render();
    showAlert(`تعذر تحميل البيانات: ${err.message}`, 'error');
  }
}

/* ---------------- form ---------------- */

function resetForm() {
  state.editingId = null;
  form.reset();
  formTitle.textContent = 'إضافة ملعب جديد';
  submitLabel.textContent = 'إضافة الملعب';
  cancelBtn.hidden = true;
}

function startEdit(id) {
  const pitch = state.pitches.find((item) => item._id === id);
  if (!pitch) {
    showAlert('هذا الملعب لم يعد موجودًا، جارٍ تحديث القائمة', 'error');
    loadPitches();
    return;
  }

  state.editingId = id;
  form.elements.name.value = pitch.name;
  form.elements.area.value = pitch.area;
  form.elements.pricePerHour.value = pitch.pricePerHour;
  form.elements.phone.value = pitch.phone;

  formTitle.textContent = 'تعديل بيانات الملعب';
  submitLabel.textContent = 'حفظ التعديل';
  cancelBtn.hidden = false;

  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  form.elements.name.focus({ preventScroll: true });
}

form.addEventListener('submit', async (event) => {
  event.preventDefault();
  hideAlert();

  const payload = {
    name: form.elements.name.value,
    area: form.elements.area.value,
    pricePerHour: form.elements.pricePerHour.value,
    phone: form.elements.phone.value,
  };

  submitBtn.disabled = true;

  try {
    if (state.editingId) {
      await api(`${API}/${state.editingId}`, {
        method: 'PATCH',
        body: JSON.stringify(payload),
      });
      resetForm();
      await loadPitches();
      showAlert('تم تعديل بيانات الملعب بنجاح', 'success');
    } else {
      await api(API, {
        method: 'POST',
        body: JSON.stringify(payload),
      });
      form.reset();
      await loadPitches();
      showAlert('تمت إضافة الملعب بنجاح', 'success');
    }
  } catch (err) {
    showAlert(err.message, 'error');
  } finally {
    submitBtn.disabled = false;
  }
});

cancelBtn.addEventListener('click', () => {
  resetForm();
  hideAlert();
});

/* ---------------- cards (edit / delete) ---------------- */

cardsEl.addEventListener('click', async (event) => {
  const button = event.target.closest('button[data-action]');
  if (!button) return;

  const card = button.closest('.card');
  if (!card) return;
  const id = card.dataset.id;

  if (button.dataset.action === 'edit') {
    startEdit(id);
    return;
  }

  const pitch = state.pitches.find((item) => item._id === id);
  const label = pitch ? pitch.name : 'هذا الملعب';
  if (!window.confirm(`هل تريد حذف "${label}" نهائيًا؟`)) return;

  hideAlert();
  button.disabled = true;

  try {
    await api(`${API}/${id}`, { method: 'DELETE' });
    if (state.editingId === id) resetForm();
    await loadPitches();
    showAlert('تم حذف الملعب بنجاح', 'success');
  } catch (err) {
    button.disabled = false;
    showAlert(err.message, 'error');
  }
});

/* ---------------- boot ---------------- */

resetForm();
loadPitches();

// كود الصفحة: بنكلم السيرفر وبنعرض البيانات

const API = '/api/pitches';

const form = document.getElementById('pitchForm');
const formTitle = document.getElementById('formTitle');
const submitBtn = document.getElementById('submitBtn');
const cancelBtn = document.getElementById('cancelBtn');
const cards = document.getElementById('cards');
const empty = document.getElementById('empty');
const alertBox = document.getElementById('alert');
const count = document.getElementById('count');

let pitches = [];
let editingId = null;

// نعرض رسالة فوق
function showAlert(text, ok) {
  alertBox.textContent = text;
  alertBox.className = ok ? 'alert ok' : 'alert';
  alertBox.hidden = false;
}

function hideAlert() {
  alertBox.hidden = true;
  alertBox.textContent = '';
}

// نعمل كارت ملعب واحد
function makeCard(pitch) {
  const card = document.createElement('div');
  card.className = 'card';

  const title = document.createElement('h3');
  title.textContent = pitch.name;
  card.appendChild(title);

  const price = document.createElement('p');
  price.className = 'price';
  price.textContent = pitch.pricePerHour + ' ج.م للساعة';
  card.appendChild(price);

  const area = document.createElement('p');
  area.textContent = 'المنطقة: ' + pitch.area;
  card.appendChild(area);

  const phone = document.createElement('p');
  phone.textContent = 'الهاتف: ' + pitch.phone;
  card.appendChild(phone);

  const actions = document.createElement('div');
  actions.className = 'actions';

  const editBtn = document.createElement('button');
  editBtn.textContent = 'تعديل';
  editBtn.addEventListener('click', function () {
    startEdit(pitch._id);
  });
  actions.appendChild(editBtn);

  const delBtn = document.createElement('button');
  delBtn.className = 'delete';
  delBtn.textContent = 'حذف';
  delBtn.addEventListener('click', function () {
    removePitch(pitch._id, pitch.name);
  });
  actions.appendChild(delBtn);

  card.appendChild(actions);
  return card;
}

// نجيب كل الملاعب من السيرفر
async function loadPitches() {
  const res = await fetch(API);
  pitches = await res.json();

  count.textContent = pitches.length;
  empty.hidden = pitches.length > 0;

  cards.innerHTML = '';
  for (const pitch of pitches) {
    cards.appendChild(makeCard(pitch));
  }
}

// نمسح الفورم ونرجعه لوضع الاضافة
function resetForm() {
  editingId = null;
  form.reset();
  formTitle.textContent = 'إضافة ملعب جديد';
  submitBtn.textContent = 'إضافة الملعب';
  cancelBtn.hidden = true;
}

// نضغط تعديل: بنحط بيانات الملعب في الفورم
function startEdit(id) {
  const pitch = pitches.find(function (item) {
    return item._id === id;
  });
  if (!pitch) {
    return;
  }

  editingId = id;
  form.name.value = pitch.name;
  form.area.value = pitch.area;
  form.pricePerHour.value = pitch.pricePerHour;
  form.phone.value = pitch.phone;

  formTitle.textContent = 'تعديل بيانات الملعب';
  submitBtn.textContent = 'حفظ التعديل';
  cancelBtn.hidden = false;
  form.scrollIntoView();
}

// نضغط حذف
async function removePitch(id, name) {
  if (!confirm('متأكد إنك عايز تحذف ' + name + ' ؟')) {
    return;
  }

  const res = await fetch(API + '/' + id, { method: 'DELETE' });
  const data = await res.json();

  if (!res.ok) {
    showAlert(data.message, false);
    return;
  }

  if (editingId === id) {
    resetForm();
  }
  showAlert('تم حذف الملعب', true);
  loadPitches();
}

// نضيف او نعدل لما ندوس على الزر
form.addEventListener('submit', async function (event) {
  event.preventDefault();

  const body = {
    name: form.name.value,
    area: form.area.value,
    pricePerHour: form.pricePerHour.value,
    phone: form.phone.value,
  };

  let url = API;
  let method = 'POST';

  if (editingId) {
    url = API + '/' + editingId;
    method = 'PATCH';
  }

  const res = await fetch(url, {
    method: method,
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify(body),
  });

  const data = await res.json();

  if (!res.ok) {
    showAlert(data.message, false);
    return;
  }

  if (editingId) {
    showAlert('تم تعديل الملعب', true);
  } else {
    showAlert('تمت إضافة الملعب', true);
  }

  resetForm();
  loadPitches();
});

cancelBtn.addEventListener('click', function () {
  resetForm();
  hideAlert();
});

// اول ما الصفحة تفتح
loadPitches();

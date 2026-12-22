const $ = (id) => document.getElementById(id);
const form = $('form');
let movies = [];
let editingId = null;
let timer;

function notify(text, isError = false) {
  $('message').textContent = text;
  $('message').className = isError ? 'error' : '';
  clearTimeout(timer);
  timer = setTimeout(() => ($('message').textContent = ''), 4000);
}

async function api(url, method = 'GET', body) {
  let res;
  try {
    res = await fetch(url, {
      method,
      headers: body && { 'Content-Type': 'application/json' },
      body: body && JSON.stringify(body),
    });
  } catch {
    throw new Error('Could not reach the server');
  }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw new Error(data.message || 'Something went wrong');
  return data;
}

function el(tag, text, className) {
  const node = document.createElement(tag);
  if (text) node.textContent = text;
  if (className) node.className = className;
  return node;
}

function card(movie) {
  const item = el('li', '', 'ticket');
  const info = el('div', '', 'info');
  info.append(
    el('h3', movie.title),
    el('p', `${movie.genre}, ${movie.releaseYear}`),
    el('strong', movie.rating == null ? 'Not rated' : `★ ${movie.rating} / 10`)
  );
  const edit = el('button', 'Edit');
  edit.onclick = () => startEdit(movie);
  const remove = el('button', 'Delete', 'danger');
  remove.onclick = () => removeMovie(movie, remove);
  const actions = el('div', '', 'actions');
  actions.append(edit, remove);
  item.append(info, actions);
  return item;
}

function render() {
  const term = $('search').value.trim().toLowerCase();
  const shown = movies.filter((m) => `${m.title} ${m.genre}`.toLowerCase().includes(term));
  $('list').replaceChildren(...shown.map(card));
  $('count').textContent = `(${shown.length})`;
  $('empty').hidden = shown.length > 0;
  $('empty').textContent = movies.length ? 'No movies match your search.' : 'Your library is empty. Add your first movie using the form.';
}

async function load() {
  try {
    movies = await api('/api/movies');
    render();
  } catch (err) {
    notify(err.message, true);
  }
}

function setMode(movie) {
  editingId = movie ? movie._id : null;
  form.reset();
  if (movie) {
    for (const key of ['title', 'genre', 'releaseYear', 'rating']) form.elements[key].value = movie[key] ?? '';
  }
  $('form-title').textContent = movie ? 'Edit movie' : 'Add a movie';
  $('save').textContent = movie ? 'Save changes' : 'Add movie';
  $('cancel').hidden = !movie;
  form.parentElement.classList.toggle('editing', Boolean(movie));
}

function startEdit(movie) {
  setMode(movie);
  form.scrollIntoView({ behavior: 'smooth', block: 'center' });
  form.elements.title.focus({ preventScroll: true });
}

async function removeMovie(movie, button) {
  if (!confirm(`Delete "${movie.title}"?`)) return;
  button.disabled = true;
  try {
    await api(`/api/movies/${movie._id}`, 'DELETE');
    if (editingId === movie._id) setMode();
    notify('Movie deleted');
  } catch (err) {
    notify(err.message, true);
  }
  await load();
}

form.onsubmit = async (event) => {
  event.preventDefault();
  const data = Object.fromEntries(new FormData(form));
  $('save').disabled = true;
  try {
    if (editingId) await api(`/api/movies/${editingId}`, 'PATCH', data);
    else await api('/api/movies', 'POST', data);
    notify(editingId ? 'Changes saved' : 'Movie added');
    setMode();
    await load();
  } catch (err) {
    notify(err.message, true);
  }
  $('save').disabled = false;
};

$('cancel').onclick = () => setMode();
$('search').oninput = render;
load();

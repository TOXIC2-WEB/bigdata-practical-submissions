const API = "/api/products";
const form = document.getElementById("productForm");
const nameInput = document.getElementById("name");
const priceInput = document.getElementById("price");
const categoryInput = document.getElementById("category");
const list = document.getElementById("productList");
const notice = document.getElementById("notice");
const submitBtn = document.getElementById("submitBtn");
const cancelBtn = document.getElementById("cancelBtn");
let editingId = null;

function showNotice(message, type = "success") {
  notice.textContent = message;
  notice.className = `notice ${type}`;
}
function clearNotice() {
  notice.textContent = "";
  notice.className = "notice";
}
async function request(url, options = {}) {
  const response = await fetch(url, {
    headers: { "Content-Type": "application/json", ...(options.headers || {}) },
    ...options
  });
  const data = await response.json().catch(() => ({}));
  if (!response.ok) throw new Error(data.message || `Request failed (${response.status})`);
  return data;
}
function escapeHtml(value) {
  return String(value).replace(/[&<>"']/g, char => ({
    "&": "&amp;", "<": "&lt;", ">": "&gt;", '"': "&quot;", "'": "&#039;"
  }[char]));
}
function resetForm() {
  editingId = null;
  form.reset();
  document.getElementById("formTitle").textContent = "Add a product";
  document.getElementById("formMode").textContent = "NEW ITEM";
  submitBtn.textContent = "＋ Add product";
  cancelBtn.classList.add("hidden");
}
function renderProducts(products) {
  document.getElementById("totalCount").textContent = products.length;
  document.getElementById("countPill").textContent = `${products.length} ${products.length === 1 ? "item" : "items"}`;
  if (!products.length) {
    list.innerHTML = '<div class="empty"><strong>Your inventory is empty</strong>Add your first product using the form above.</div>';
    return;
  }
  list.innerHTML = products.map(product => `
    <article class="product-row">
      <div class="product-main">
        <div class="product-symbol">◇</div>
        <div><p class="product-name">${escapeHtml(product.name)}</p><p class="product-category">${escapeHtml(product.category)}</p></div>
      </div>
      <div class="product-price">${Number(product.price).toLocaleString("en-EG")} EGP</div>
      <div class="row-actions">
        <button class="edit-btn" data-action="edit" data-id="${product._id}">Edit</button>
        <button class="delete-btn" data-action="delete" data-id="${product._id}">Delete</button>
      </div>
    </article>`).join("");
}
async function loadProducts() {
  try {
    const products = await request(API);
    renderProducts(products);
  } catch (error) {
    list.innerHTML = `<div class="empty">${escapeHtml(error.message)}</div>`;
    showNotice("Could not connect to the server. Please refresh the page.", "error");
  }
}
form.addEventListener("submit", async event => {
  event.preventDefault();
  clearNotice();
  const payload = {
    name: nameInput.value.trim(),
    price: priceInput.value,
    category: categoryInput.value.trim()
  };
  if (!payload.name || payload.price === "" || !payload.category) {
    showNotice("Please fill in all three fields.", "error");
    return;
  }
  submitBtn.disabled = true;
  try {
    if (editingId) {
      await request(`${API}/${editingId}`, { method: "PATCH", body: JSON.stringify(payload) });
      showNotice("Product updated successfully.");
    } else {
      await request(API, { method: "POST", body: JSON.stringify(payload) });
      showNotice("Product added successfully.");
    }
    resetForm();
    await loadProducts();
  } catch (error) {
    showNotice(error.message, "error");
  } finally {
    submitBtn.disabled = false;
  }
});
list.addEventListener("click", async event => {
  const button = event.target.closest("button[data-action]");
  if (!button) return;
  const { action, id } = button.dataset;
  try {
    if (action === "edit") {
      const products = await request(API);
      const product = products.find(item => item._id === id);
      if (!product) throw new Error("Product not found.");
      editingId = id;
      nameInput.value = product.name;
      priceInput.value = product.price;
      categoryInput.value = product.category;
      document.getElementById("formTitle").textContent = "Edit product";
      document.getElementById("formMode").textContent = "EDITING ITEM";
      submitBtn.textContent = "Save changes";
      cancelBtn.classList.remove("hidden");
      clearNotice();
      form.scrollIntoView({ behavior: "smooth", block: "center" });
      nameInput.focus();
    } else if (action === "delete") {
      const confirmed = window.confirm("Are you sure you want to delete this product?");
      if (!confirmed) return;
      await request(`${API}/${id}`, { method: "DELETE" });
      if (editingId === id) resetForm();
      showNotice("Product deleted successfully.");
      await loadProducts();
    }
  } catch (error) {
    showNotice(error.message, "error");
  }
});
cancelBtn.addEventListener("click", () => { resetForm(); clearNotice(); });
loadProducts();

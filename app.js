const FALLBACK_IMAGE =
  "https://images.unsplash.com/photo-1434389677669-e08b4cac3105?auto=format&fit=crop&w=700&q=80";

const initialProducts = [
  {
    id: "kora-01",
    title: "Structured Wool Trench",
    category: "Outerwear",
    price: 8490,
    note: "Double-faced wool blend with clean lapel line.",
    imageUrl:
      "https://images.unsplash.com/photo-1539533018447-63fcce2678e3?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "kora-02",
    title: "Merino Ribbed Crew",
    category: "Knitwear",
    price: 3890,
    note: "Fine-gauge merino yarn with soft collar finish.",
    imageUrl:
      "https://images.unsplash.com/photo-1576566588028-4147f3842f27?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "kora-03",
    title: "Pleated Drape Trouser",
    category: "Trousers",
    price: 4490,
    note: "Relaxed wide leg with single front pleat.",
    imageUrl:
      "https://images.unsplash.com/photo-1594633312681-425c7b97ccd1?auto=format&fit=crop&w=700&q=80",
  },
  {
    id: "kora-04",
    title: "Cropped Utility Jacket",
    category: "Outerwear",
    price: 5690,
    note: "Crisp organic cotton canvas with horn buttons.",
    imageUrl:
      "https://images.unsplash.com/photo-1551028719-00167b16eac5?auto=format&fit=crop&w=700&q=80",
  },
];

let products = [...initialProducts];
let activeCategory = "All";
let activeMode = "product";
let bag = [];

const productGrid = document.getElementById("product-grid");
const filterButtons = document.querySelectorAll(".filter-btn");
const bagDrawer = document.getElementById("bag-drawer");
const bagItemsEl = document.getElementById("bag-items");
const bagCountEl = document.getElementById("bag-count");
const bagSubtotalEl = document.getElementById("bag-subtotal");

const form = document.getElementById("backend-form");
const modeButtons = document.querySelectorAll(".mode-btn");
const productFields = document.getElementById("product-fields");
const orderFields = document.getElementById("order-fields");
const submitBtn = document.getElementById("submit-form-btn");
const formStatus = document.getElementById("form-status");
const payloadPreview = document.getElementById("payload-preview");

function formatINR(amount) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(amount);
}

function renderProducts() {
  const visible =
    activeCategory === "All"
      ? products
      : products.filter((item) => item.category === activeCategory);

  productGrid.innerHTML = visible
    .map(
      (item) => `
      <article class="product-card">
        <div class="product-media">
          <img src="${item.imageUrl || FALLBACK_IMAGE}" alt="${item.title}" loading="lazy" />
        </div>
        <div class="product-body">
          <div class="product-meta">
            <span class="product-category">${item.category}</span>
            <span class="product-price">${formatINR(item.price)}</span>
          </div>
          <h3 class="product-title">${item.title}</h3>
          <p class="product-note">${item.note}</p>
          <div class="product-footer">
            <select class="size-select" aria-label="Select size for ${item.title}">
              <option value="S">S</option>
              <option value="M" selected>M</option>
              <option value="L">L</option>
            </select>
            <button type="button" class="btn-ghost add-to-bag" data-id="${item.id}">Add to Bag</button>
          </div>
        </div>
      </article>
    `
    )
    .join("");
}

function renderBag() {
  const totalCount = bag.reduce((sum, entry) => sum + entry.qty, 0);
  const subtotal = bag.reduce((sum, entry) => sum + entry.price * entry.qty, 0);

  bagCountEl.textContent = String(totalCount);
  bagSubtotalEl.textContent = formatINR(subtotal);

  if (bag.length === 0) {
    bagItemsEl.innerHTML = `<p class="bag-item-sub">Your shopping bag is currently empty.</p>`;
    return;
  }

  bagItemsEl.innerHTML = bag
    .map(
      (entry, index) => `
      <div class="bag-item">
        <div>
          <div class="bag-item-title">${entry.title} (${entry.size})</div>
          <div class="bag-item-sub">${formatINR(entry.price)} × ${entry.qty}</div>
        </div>
        <button type="button" class="btn-ghost remove-bag-item" data-index="${index}">Remove</button>
      </div>
    `
    )
    .join("");
}

function setMode(mode) {
  activeMode = mode;
  modeButtons.forEach((btn) => btn.classList.toggle("is-active", btn.dataset.mode === mode));
  productFields.classList.toggle("is-hidden", mode !== "product");
  orderFields.classList.toggle("is-hidden", mode !== "order");
  submitBtn.textContent = mode === "product" ? "Publish to Storefront" : "Submit Order";
  formStatus.textContent = "";
  formStatus.className = "form-status";
}

function setStatus(message, type) {
  formStatus.textContent = message;
  formStatus.className = `form-status ${type ? `is-${type}` : ""}`;
}

// Replace this stub with a real fetch('/api/...') call when connecting your backend server.
async function sendToBackend(endpoint, payload) {
  await new Promise((resolve) => setTimeout(resolve, 250));
  return { ok: true, endpoint, receivedAt: new Date().toISOString(), payload };
}

filterButtons.forEach((btn) => {
  btn.addEventListener("click", () => {
    activeCategory = btn.dataset.category;
    filterButtons.forEach((b) => b.classList.toggle("is-active", b === btn));
    renderProducts();
  });
});

productGrid.addEventListener("click", (event) => {
  const button = event.target.closest(".add-to-bag");
  if (!button) return;

  const card = button.closest(".product-card");
  const size = card.querySelector(".size-select").value;
  const product = products.find((p) => p.id === button.dataset.id);
  if (!product) return;

  const existing = bag.find((entry) => entry.id === product.id && entry.size === size);
  if (existing) {
    existing.qty += 1;
  } else {
    bag.push({
      id: product.id,
      title: product.title,
      price: product.price,
      size,
      qty: 1,
    });
  }
  renderBag();
  bagDrawer.classList.add("is-open");
  bagDrawer.setAttribute("aria-hidden", "false");
});

bagItemsEl.addEventListener("click", (event) => {
  const removeBtn = event.target.closest(".remove-bag-item");
  if (!removeBtn) return;
  bag.splice(Number(removeBtn.dataset.index), 1);
  renderBag();
});

document.getElementById("open-bag-btn").addEventListener("click", () => {
  bagDrawer.classList.add("is-open");
  bagDrawer.setAttribute("aria-hidden", "false");
});

document.getElementById("close-bag-btn").addEventListener("click", () => {
  bagDrawer.classList.remove("is-open");
  bagDrawer.setAttribute("aria-hidden", "true");
});

bagDrawer.addEventListener("click", (event) => {
  if (event.target === bagDrawer) {
    bagDrawer.classList.remove("is-open");
    bagDrawer.setAttribute("aria-hidden", "true");
  }
});

document.getElementById("open-form-btn").addEventListener("click", () => {
  document.getElementById("studio-form").scrollIntoView({ behavior: "smooth" });
});

document.getElementById("checkout-btn").addEventListener("click", () => {
  if (bag.length === 0) return;
  bagDrawer.classList.remove("is-open");
  bagDrawer.setAttribute("aria-hidden", "true");
  setMode("order");
  document.getElementById("studio-form").scrollIntoView({ behavior: "smooth" });
});

modeButtons.forEach((btn) => {
  btn.addEventListener("click", () => setMode(btn.dataset.mode));
});

document.getElementById("reset-form-btn").addEventListener("click", () => {
  form.reset();
  setStatus("", "");
  payloadPreview.textContent = "{}";
});

form.addEventListener("submit", async (event) => {
  event.preventDefault();
  const data = new FormData(form);

  if (activeMode === "product") {
    const title = String(data.get("title") || "").trim();
    const category = String(data.get("category") || "Outerwear");
    const price = Number(data.get("price"));
    const imageUrl = String(data.get("imageUrl") || "").trim() || FALLBACK_IMAGE;
    const note =
      String(data.get("note") || "").trim() || "Tailored small-batch garment.";

    if (!title || !Number.isFinite(price) || price <= 0) {
      setStatus("Please enter a valid garment title and price.", "error");
      return;
    }

    const payload = { title, category, price, imageUrl, note };
    payloadPreview.textContent = JSON.stringify(payload, null, 2);

    const res = await sendToBackend("/api/products", payload);
    if (res.ok) {
      products.unshift({ id: `custom-${Date.now()}`, ...payload });
      renderProducts();
      setStatus(`"${title}" added to the collection.`, "success");
      form.reset();
    }
  } else {
    const customerName = String(data.get("customerName") || "").trim();
    const customerEmail = String(data.get("customerEmail") || "").trim();
    const size = String(data.get("size") || "M");
    const quantity = Number(data.get("quantity") || 1);
    const address = String(data.get("address") || "").trim();

    if (!customerName || !customerEmail || !address) {
      setStatus("Please fill in your name, email, and delivery address.", "error");
      return;
    }

    const payload = {
      customerName,
      customerEmail,
      size,
      quantity,
      address,
      bagItems: bag,
    };
    payloadPreview.textContent = JSON.stringify(payload, null, 2);

    const res = await sendToBackend("/api/orders", payload);
    if (res.ok) {
      bag = [];
      renderBag();
      setStatus(`Order details recorded for ${customerName}.`, "success");
      form.reset();
    }
  }
});

renderProducts();
renderBag();
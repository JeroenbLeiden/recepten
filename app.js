const state = {
  recipes: [],
  categories: [],
  category: "Alle",
  query: "",
  sort: "category",
  page: 1,
  perPage: 12,
  view: "all",
  favorites: new Set(JSON.parse(localStorage.getItem("recipe-favorites") || "[]"))
};

const grid = document.querySelector("#recipeGrid");
const search = document.querySelector("#search");
const sortSelect = document.querySelector("#sort");
const categoryPanel = document.querySelector("#categoryPanel");
const filterToggle = document.querySelector("#filterToggle");
const pagination = document.querySelector("#pagination");
const resultCount = document.querySelector("#resultCount");
const emptyState = document.querySelector("#emptyState");
const dialog = document.querySelector("#recipeDialog");

async function init() {
  const response = await fetch("recipes.json");
  const data = await response.json();
  state.recipes = data.recipes;
  state.categories = data.categories;

  for (const category of ["Alle", ...state.categories]) {
    if (category === "Alle") continue;
    const button = document.createElement("button");
    button.className = "category-chip";
    button.dataset.category = category;
    button.textContent = category;
    categoryPanel.append(button);
  }

  updateFavoriteCount();
  render();
}

function filteredRecipes() {
  const normalizedQuery = state.query.trim().toLowerCase();
  let recipes = state.recipes.filter(recipe => {
    const matchesCategory = state.category === "Alle" || recipe.category === state.category;
    const matchesQuery = !normalizedQuery ||
      recipe.title.toLowerCase().includes(normalizedQuery) ||
      recipe.category.toLowerCase().includes(normalizedQuery);
    const matchesFavorites = state.view !== "favorites" || state.favorites.has(recipe.id);
    return matchesCategory && matchesQuery && matchesFavorites;
  });

  recipes = [...recipes].sort((a, b) => {
    if (state.sort === "name") return a.title.localeCompare(b.title, "nl");
    return a.category.localeCompare(b.category, "nl") || a.title.localeCompare(b.title, "nl");
  });

  return recipes;
}

function render() {
  const recipes = filteredRecipes();
  const pageCount = Math.max(1, Math.ceil(recipes.length / state.perPage));
  state.page = Math.min(state.page, pageCount);
  const start = (state.page - 1) * state.perPage;
  const pageRecipes = recipes.slice(start, start + state.perPage);

  resultCount.textContent = `${recipes.length} ${recipes.length === 1 ? "gerecht" : "gerechten"}`;
  grid.innerHTML = "";
  emptyState.hidden = recipes.length > 0;

  for (const recipe of pageRecipes) {
    const card = document.createElement("article");
    card.className = "recipe-card";

    const imageWrap = document.createElement("button");
    imageWrap.className = "card-image";
    imageWrap.type = "button";
    imageWrap.setAttribute("aria-label", `Open ${recipe.title}`);
    imageWrap.innerHTML = `
      <img src="${escapeHtml(recipe.image)}" alt="${escapeHtml(recipe.title)}" loading="lazy" />
      <span class="favorite-button ${state.favorites.has(recipe.id) ? "selected" : ""}" role="button" aria-label="Favoriet"></span>
    `;

    const favoriteButton = imageWrap.querySelector(".favorite-button");
    favoriteButton.innerHTML = `<svg aria-hidden="true" viewBox="0 0 24 24"><path d="M20.84 4.61a5.5 5.5 0 0 0-7.78 0L12 5.67l-1.06-1.06a5.5 5.5 0 0 0-7.78 7.78L12 21.23l8.84-8.84a5.5 5.5 0 0 0 0-7.78Z"/></svg>`;
    favoriteButton.addEventListener("click", event => {
      event.stopPropagation();
      toggleFavorite(recipe.id);
    });
    imageWrap.addEventListener("click", () => openRecipe(recipe));

    const meta = document.createElement("div");
    meta.className = "card-meta";
    meta.innerHTML = `<p>${escapeHtml(recipe.category)}</p><h2>${escapeHtml(recipe.title)}</h2>`;

    card.append(imageWrap, meta);
    grid.append(card);
  }

  renderPagination(pageCount);
}

function renderPagination(pageCount) {
  pagination.innerHTML = "";
  if (pageCount <= 1) return;

  addPageButton("‹", state.page - 1, state.page === 1);
  for (let page = 1; page <= pageCount; page++) {
    if (pageCount > 7 && page > 2 && page < pageCount - 1 && Math.abs(page - state.page) > 1) continue;
    addPageButton(String(page), page, false, page === state.page);
  }
  addPageButton("›", state.page + 1, state.page === pageCount);
}

function addPageButton(label, page, disabled, active = false) {
  const button = document.createElement("button");
  button.type = "button";
  button.className = `page-button${active ? " active" : ""}`;
  button.textContent = label;
  button.disabled = disabled;
  if (active) button.setAttribute("aria-current", "page");
  button.addEventListener("click", () => {
    state.page = page;
    render();
    document.querySelector(".results-section").scrollIntoView({ behavior: "smooth", block: "start" });
  });
  pagination.append(button);
}

function toggleFavorite(id) {
  if (state.favorites.has(id)) state.favorites.delete(id);
  else state.favorites.add(id);
  localStorage.setItem("recipe-favorites", JSON.stringify([...state.favorites]));
  updateFavoriteCount();
  render();
}

function updateFavoriteCount() {
  document.querySelector("#favoriteCount").textContent = state.favorites.size;
}

function openRecipe(recipe) {
  document.querySelector("#dialogImage").src = recipe.image;
  document.querySelector("#dialogImage").alt = recipe.title;
  document.querySelector("#dialogCategory").textContent = recipe.category;
  document.querySelector("#dialogTitle").textContent = recipe.title;
  document.querySelector("#dialogDetails").textContent =
    recipe.details || "Het recept staat in het PDF-document en wordt toegevoegd aan deze kaart.";
  dialog.showModal();
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;");
}

search.addEventListener("input", event => {
  state.query = event.target.value;
  state.page = 1;
  render();
});

sortSelect.addEventListener("change", event => {
  state.sort = event.target.value;
  state.page = 1;
  render();
});

filterToggle.addEventListener("click", () => {
  const open = categoryPanel.classList.toggle("open");
  filterToggle.setAttribute("aria-expanded", String(open));
});

categoryPanel.addEventListener("click", event => {
  const button = event.target.closest("[data-category]");
  if (!button) return;
  state.category = button.dataset.category;
  state.page = 1;
  categoryPanel.querySelectorAll("[data-category]").forEach(chip => chip.classList.remove("active"));
  button.classList.add("active");
  render();
});

document.querySelectorAll("[data-view]").forEach(button => {
  button.addEventListener("click", () => {
    state.view = button.dataset.view;
    state.page = 1;
    document.querySelectorAll("[data-view]").forEach(link => link.classList.remove("active"));
    button.classList.add("active");
    render();
  });
});

document.querySelector("#clearFilters").addEventListener("click", () => {
  state.category = "Alle";
  state.query = "";
  state.view = "all";
  state.page = 1;
  search.value = "";
  categoryPanel.querySelectorAll("[data-category]").forEach(chip => chip.classList.toggle("active", chip.dataset.category === "Alle"));
  document.querySelectorAll("[data-view]").forEach(link => link.classList.toggle("active", link.dataset.view === "all"));
  render();
});

document.querySelector("#dialogClose").addEventListener("click", () => dialog.close());
dialog.addEventListener("click", event => {
  if (event.target === dialog) dialog.close();
});

init();

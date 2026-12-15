async function init() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const response = await fetch("recipes.json");
  const catalog = await response.json();
  const recipe = catalog.recipes.find(item => item.id === id);

  if (!recipe) {
    document.querySelector("#recipeTitle").textContent = "Recept niet gevonden";
    return;
  }

  document.title = `${recipe.title} | J & G's Recepten`;
  document.querySelector("#recipeCategory").textContent = recipe.category;
  document.querySelector("#recipeTitle").textContent = recipe.title;

  const image = document.querySelector("#recipeImage");
  image.src = recipe.image;
  image.alt = recipe.title;

  const ingredientBody = document.querySelector("#ingredientsTable tbody");
  for (const ingredient of recipe.ingredients?.length ? recipe.ingredients : [recipe.details || "Zie het recept in het oorspronkelijke PDF-document."]) {
    const row = document.createElement("tr");
    const cell = document.createElement("td");
    cell.textContent = ingredient;
    row.append(cell);
    ingredientBody.append(row);
  }

  const stepsList = document.querySelector("#stepsList");
  const steps = recipe.steps?.length ? recipe.steps : ["Het recept is beschikbaar in het oorspronkelijke PDF-document."];
  for (const step of steps) {
    const item = document.createElement("li");
    item.textContent = step;
    stepsList.append(item);
  }
}

init();

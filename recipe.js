async function init() {
  const params = new URLSearchParams(window.location.search);
  const id = params.get("id");
  const response = await fetch(`recipes.json?v=${Date.now()}`);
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

  const ingredientGroups = recipe.ingredientGroups || [{
    title: "",
    ingredients: recipe.ingredients?.length
      ? recipe.ingredients
      : ["Ingrediënten worden nog toegevoegd."]
  }];
  const ingredientsContent = document.querySelector("#ingredientsContent");
  for (const group of ingredientGroups) {
    if (group.title) {
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      ingredientsContent.append(heading);
    }
    const table = document.createElement("table");
    table.className = "ingredients-table";
    const body = document.createElement("tbody");
    for (const ingredient of group.ingredients) {
      const row = document.createElement("tr");
      const cell = document.createElement("td");
      cell.textContent = ingredient;
      row.append(cell);
      body.append(row);
    }
    table.append(body);
    ingredientsContent.append(table);
  }

  const stepGroups = recipe.stepGroups || [{
    title: "",
    steps: recipe.steps?.length ? recipe.steps : ["Bereiding wordt nog toegevoegd."]
  }];
  const stepsContent = document.querySelector("#stepsContent");
  for (const group of stepGroups) {
    if (group.title) {
      const heading = document.createElement("h3");
      heading.textContent = group.title;
      stepsContent.append(heading);
    }
    const list = document.createElement("ol");
    list.className = "steps-list";
    for (const step of group.steps) {
      const item = document.createElement("li");
      item.textContent = step;
      list.append(item);
    }
    stepsContent.append(list);
  }

  if (recipe.description) {
    const description = document.querySelector("#recipeDescription");
    description.textContent = recipe.description;
    description.hidden = false;
  }
}

init();

const answers = {};
let currentQuestionIndex = 0;

function start() {
  const app = document.getElementById("app");
  const welcome = document.createElement("section");
  const welcomeIntro = document.createElement("div");
  const welcomeCopy = document.createElement("div");
  const welcomeActions = document.createElement("div");
  const heading = document.createElement("h1");
  const description = document.createElement("p");
  const button = document.createElement("button");
  const catalogueButton = document.createElement("button");

  app.textContent = "";
  welcome.className = "welcome-screen";
  welcomeIntro.className = "welcome-intro";
  welcomeCopy.className = "welcome-copy";
  welcomeActions.className = "welcome-actions";
  heading.textContent = "Советник за ритуал за нега на кожа";
  description.textContent = "Одговорете на неколку прашања и откријте предлог за нега со производи на Pura Perla.";
  button.className = "start-button";
  button.type = "button";
  button.textContent = "Започни";
  button.addEventListener("click", showQuestion);
  catalogueButton.className = "secondary-button catalogue-button";
  catalogueButton.type = "button";
  catalogueButton.textContent = "Каталог";
  catalogueButton.addEventListener("click", showCatalogue);

  welcomeCopy.appendChild(heading);
  welcomeCopy.appendChild(description);
  welcomeActions.appendChild(button);
  welcomeActions.appendChild(catalogueButton);
  welcomeIntro.appendChild(welcomeCopy);
  welcomeIntro.appendChild(welcomeActions);
  welcome.appendChild(welcomeIntro);
  welcome.appendChild(createCataloguePanel(false));
  app.appendChild(welcome);
}

function showQuestion() {
  const app = document.getElementById("app");
  const question = QUESTIONS[currentQuestionIndex];
  const screen = document.createElement("section");
  const progress = document.createElement("p");
  const group = document.createElement("p");
  const heading = document.createElement("h1");
  const options = document.createElement("div");
  const validationMessage = document.createElement("p");
  const actions = document.createElement("div");

  app.textContent = "";
  screen.className = "question-screen";
  progress.className = "question-progress";
  progress.textContent = `Прашање ${currentQuestionIndex + 1} од ${QUESTIONS.length}`;
  group.className = "question-group";
  group.textContent = question.group;
  heading.className = "question-title";
  heading.id = "question-title";
  heading.textContent = question.text;
  screen.setAttribute("aria-labelledby", heading.id);
  options.className = "answer-list";
  validationMessage.className = "validation-message";
  validationMessage.setAttribute("aria-live", "polite");
  actions.className = "question-actions";

  question.options.forEach(option => {
    const button = document.createElement("button");
    const selected = question.multiple
      ? Array.isArray(answers[question.id]) && answers[question.id].includes(option.value)
      : answers[question.id] === option.value;

    button.type = "button";
    button.className = selected ? "answer-option is-selected" : "answer-option";
    button.setAttribute("aria-pressed", String(selected));
    button.textContent = option.label;
    button.addEventListener("click", () => selectAnswer(question, option, button, validationMessage));
    options.appendChild(button);
  });

  if (currentQuestionIndex > 0) {
    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "secondary-button";
    backButton.textContent = "Назад";
    backButton.addEventListener("click", () => {
      currentQuestionIndex -= 1;
      showQuestion();
    });
    actions.appendChild(backButton);
  }

  if (question.multiple) {
    const continueButton = document.createElement("button");
    continueButton.type = "button";
    continueButton.className = "start-button continue-button";
    continueButton.textContent = "Продолжи";
    continueButton.addEventListener("click", () => {
      const selectedAnswers = answers[question.id];
      if (!Array.isArray(selectedAnswers) || selectedAnswers.length === 0) {
        validationMessage.textContent = "Изберете барем една опција за да продолжите.";
        return;
      }
      goToNextQuestion();
    });
    actions.appendChild(continueButton);
  }

  screen.appendChild(progress);
  screen.appendChild(group);
  screen.appendChild(heading);
  screen.appendChild(options);
  screen.appendChild(validationMessage);
  screen.appendChild(actions);
  app.appendChild(screen);
}

function selectAnswer(question, option, button, validationMessage) {
  if (question.multiple) {
    const selectedAnswers = answers[question.id] || [];
    if (selectedAnswers.includes(option.value)) {
      answers[question.id] = selectedAnswers.filter(value => value !== option.value);
    } else {
      answers[question.id] = [...selectedAnswers, option.value];
    }

    const selected = answers[question.id].includes(option.value);
    button.className = selected ? "answer-option is-selected" : "answer-option";
    button.setAttribute("aria-pressed", String(selected));
    validationMessage.textContent = "";
    return;
  }

  answers[question.id] = option.value;
  if (question.id === "skinType" && option.value === "normal") {
    showResult(answers);
    return;
  }
  goToNextQuestion();
}

function goToNextQuestion() {
  currentQuestionIndex += 1;
  if (currentQuestionIndex === QUESTIONS.length) {
    showResult(answers);
    return;
  }
  showQuestion();
}

function showResult(currentAnswers) {
  const app = document.getElementById("app");
  const routine = getRoutine(currentAnswers);
  const screen = document.createElement("section");
  const heading = document.createElement("h1");
  const description = document.createElement("p");
  const productGrid = document.createElement("div");
  const disclaimer = document.createElement("p");
  const restartButton = document.createElement("button");

  app.textContent = "";
  screen.className = "result-screen";
  heading.textContent = currentAnswers.skinType === "normal"
    ? "Основна рутина"
    : "Вашата рутина за нега";
  description.textContent = "Предлогот е составен според вашите одговори.";
  productGrid.className = "result-product-grid";
  screen.appendChild(heading);
  screen.appendChild(description);

  routine.products.forEach(product => {
    productGrid.appendChild(createProductCard(product));
  });

  screen.appendChild(productGrid);

  if (routine.missing.length > 0) {
    const missingNote = document.createElement("p");
    missingNote.className = "missing-note";
    missingNote.textContent = `Во продавницата недостасува: ${routine.missing.join(", ")}.`;
    screen.appendChild(missingNote);
  }

  disclaimer.className = "disclaimer";
  disclaimer.textContent = "Овој советник дава општи предлози за нега, не медицински совет. За проблеми со кожата, консултирајте дерматолог.";
  screen.appendChild(disclaimer);

  restartButton.type = "button";
  restartButton.className = "start-button restart-button";
  restartButton.textContent = "Почни одново";
  restartButton.addEventListener("click", resetAdvisor);
  screen.appendChild(restartButton);

  app.appendChild(screen);
}

function createProductCard(product) {
  const card = document.createElement("article");
  const name = document.createElement("h2");
  const collection = document.createElement("p");
  const price = document.createElement("p");
  const link = document.createElement("a");

  card.className = "product-card";
  name.textContent = product.name;
  collection.textContent = `Колекција: ${product.collection}`;
  price.textContent = `ориентациона цена: ${product.price} ден.`;
  link.href = product.url;
  link.target = "_blank";
  link.rel = "noopener";
  link.textContent = "Види на puraperla.mk";

  card.appendChild(name);
  card.appendChild(collection);
  card.appendChild(price);

  if (!product.inStock) {
    const stock = document.createElement("p");
    stock.className = "stock-status";
    stock.textContent = "Нема на залиха";
    card.appendChild(stock);
  }

  card.appendChild(link);
  return card;
}

function showCatalogue() {
  const app = document.getElementById("app");
  app.textContent = "";
  app.appendChild(createCataloguePanel(true));
}

function createCataloguePanel(showBackButton) {
  const screen = document.createElement("section");
  const heading = document.createElement("h1");
  const controls = document.createElement("div");
  const searchField = document.createElement("div");
  const searchLabel = document.createElement("label");
  const searchInput = document.createElement("input");
  const collectionField = document.createElement("div");
  const collectionLabel = document.createElement("label");
  const collectionSelect = document.createElement("select");
  const genderField = document.createElement("div");
  const genderLabel = document.createElement("label");
  const genderSelect = document.createElement("select");
  const productGrid = document.createElement("div");

  screen.className = showBackButton
    ? "catalogue-screen"
    : "catalogue-screen welcome-catalogue";
  heading.textContent = "Каталог";
  controls.className = "catalogue-controls";
  searchField.className = "catalogue-field";
  searchLabel.htmlFor = "catalogue-search";
  searchLabel.textContent = "Пребарување по име";
  searchInput.id = "catalogue-search";
  searchInput.type = "search";
  searchInput.placeholder = "Пребарај по име";
  searchField.appendChild(searchLabel);
  searchField.appendChild(searchInput);

  collectionField.className = "catalogue-field";
  collectionLabel.htmlFor = "catalogue-collection";
  collectionLabel.textContent = "Колекција";
  collectionSelect.id = "catalogue-collection";
  addSelectOption(collectionSelect, "all", "Сите колекции");
  const collections = PRODUCTS
    .map(product => product.collection)
    .filter((collection, index, allCollections) => allCollections.indexOf(collection) === index);
  collections.forEach(collection => addSelectOption(collectionSelect, collection, collection));
  collectionField.appendChild(collectionLabel);
  collectionField.appendChild(collectionSelect);

  genderField.className = "catalogue-field";
  genderLabel.htmlFor = "catalogue-gender";
  genderLabel.textContent = "Пол";
  genderSelect.id = "catalogue-gender";
  addSelectOption(genderSelect, "all", "Сите");
  addSelectOption(genderSelect, "female", "Женски");
  addSelectOption(genderSelect, "male", "Машки");
  genderField.appendChild(genderLabel);
  genderField.appendChild(genderSelect);

  controls.appendChild(searchField);
  controls.appendChild(collectionField);
  controls.appendChild(genderField);
  productGrid.className = "result-product-grid";

  const updateCatalogue = () => renderCatalogueProducts(
    searchInput.value,
    collectionSelect.value,
    genderSelect.value,
    productGrid
  );
  searchInput.addEventListener("input", updateCatalogue);
  collectionSelect.addEventListener("change", updateCatalogue);
  genderSelect.addEventListener("change", updateCatalogue);

  screen.appendChild(heading);
  screen.appendChild(controls);
  screen.appendChild(productGrid);
  if (showBackButton) {
    const backButton = document.createElement("button");
    backButton.type = "button";
    backButton.className = "secondary-button catalogue-back";
    backButton.textContent = "Назад";
    backButton.addEventListener("click", start);
    screen.appendChild(backButton);
  }
  updateCatalogue();
  return screen;
}

function addSelectOption(select, value, label) {
  const option = document.createElement("option");
  option.value = value;
  option.textContent = label;
  select.appendChild(option);
}

function renderCatalogueProducts(search, collection, gender, productGrid) {
  const searchText = search.trim().toLowerCase();
  const matchingProducts = PRODUCTS.filter(product => {
    const matchesName = product.name.toLowerCase().includes(searchText);
    const matchesCollection = collection === "all" || product.collection === collection;
    const matchesGender = gender === "all" || product.gender === gender || product.gender === "any";
    return matchesName && matchesCollection && matchesGender;
  });

  productGrid.textContent = "";
  if (matchingProducts.length === 0) {
    const emptyMessage = document.createElement("p");
    emptyMessage.className = "catalogue-empty";
    emptyMessage.textContent = "Нема производи";
    productGrid.appendChild(emptyMessage);
    return;
  }

  matchingProducts.forEach(product => {
    productGrid.appendChild(createProductCard(product));
  });
}

function resetAdvisor() {
  Object.keys(answers).forEach(key => {
    delete answers[key];
  });
  currentQuestionIndex = 0;
  start();
}

function getFlags(answers) {
  const response = answers || {};
  const problems = Array.isArray(response.problems) ? response.problems : [];
  const blackheadsAnswered = response.blackheads !== undefined
    && response.blackheads !== null
    && response.blackheads !== "";
  const acneAnswered = response.acne !== undefined
    && response.acne !== null
    && response.acne !== "";
  const ageAnswered = response.age !== undefined
    && response.age !== null
    && response.age !== "";

  return {
    oily: response.skinType === "oily",
    dry: response.skinType === "dry",
    tight: response.afterWash === "tight" || response.afterWash === "partly-tight",
    sensitive: response.sensitivity === "often" || response.sensitivity === "very",
    pores: problems.includes("pores"),
    peeling: problems.includes("dry-peeling"),
    spots: problems.includes("pigment-spots") || problems.includes("acne-marks"),
    blackheads: blackheadsAnswered && response.blackheads !== "no",
    acneRed: response.acne === "red",
    acneWhiteOrNone: response.acne === "white" || response.acne === "none",
    anyAcne: problems.includes("acne") || (acneAnswered && response.acne !== "none"),
    under14: response.age === "under-14",
    over20: ageAnswered && response.age !== "under-14" && response.age !== "14-20",
    shortRoutine: response.routineTime === "2-3-min",
    longRoutine: response.routineTime === "10-min"
  };
}

function getRoutine(answers) {
  const response = answers || {};
  let selectedRoutine = BASIC_ROUTINE;

  if (response.skinType !== "normal") {
    const flags = getFlags(response);
    selectedRoutine = ROUTINE_SETS.find(routine =>
      routine.needs.every(flag => flags[flag] === true)
      && !routine.mustNot.some(flag => flags[flag] === true)
    ) || BASIC_ROUTINE;
  }

  const products = selectedRoutine.products.map(productId => {
    const product = PRODUCTS.find(item => item.id === productId);
    if (!product) {
      throw new Error(`Product ${productId} from routine ${selectedRoutine.id} was not found in PRODUCTS.`);
    }
    return product;
  });

  return {
    id: selectedRoutine.id,
    products,
    missing: [...selectedRoutine.missing]
  };
}

start();

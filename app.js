const answers = {};
let currentQuestionIndex = 0;

function start() {
  const app = document.getElementById("app");
  const welcome = document.createElement("section");
  const heading = document.createElement("h1");
  const description = document.createElement("p");
  const button = document.createElement("button");

  app.textContent = "";
  welcome.className = "welcome-screen";
  heading.textContent = "Советник за ритуал за нега на кожа";
  description.textContent = "Одговорете на неколку прашања и откријте предлог за нега со производи на Pura Perla.";
  button.className = "start-button";
  button.type = "button";
  button.textContent = "Започни";
  button.addEventListener("click", showQuestion);

  welcome.appendChild(heading);
  welcome.appendChild(description);
  welcome.appendChild(button);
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
    productGrid.appendChild(card);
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

function start() {
  const app = document.getElementById("app");
  const welcome = document.createElement("section");
  const heading = document.createElement("h1");
  const description = document.createElement("p");
  const button = document.createElement("button");

  welcome.className = "welcome-screen";
  heading.textContent = "Советник за ритуал за нега на кожа";
  description.textContent = "Одговорете на неколку прашања и откријте предлог за нега со производи на Pura Perla.";
  button.className = "start-button";
  button.type = "button";
  button.textContent = "Започни";

  welcome.appendChild(heading);
  welcome.appendChild(description);
  welcome.appendChild(button);
  app.appendChild(welcome);
}

start();

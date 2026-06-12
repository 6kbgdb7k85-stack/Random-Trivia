/**
 * @jest-environment jsdom
 */

let triviaState;
let questions;
let setElements;
let updateTriviaState;

describe("trivia-state", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="menu-container" class="">
        <div id="trivia-container" class="hidden"></div>
        <div id="results-container" class="hidden"></div>
      </div>
      <div id="trivia-question"></div>
      <select id="question-options"></select>
      <div id="answer-explaination"></div>
      <div id="answer-sources"></div>
      <div id="timer-panel"></div>
      <button id="submit-button"></button>
      <button id="next-button"></button>
      <button id="results-button"></button>
      <button id="reset-button"></button>
      <div id="results"></div>
    `;

    global.resetTriviaState = jest.fn();
    global.setQuestion = jest.fn();
    global.getResultsList = jest.fn().mockReturnValue("");

    jest.resetModules();
    const module = require("../trivia-state");
    triviaState = module.triviaState;
    questions = module.questions;
    setElements = module.setElements;
    updateTriviaState = module.updateTriviaState;

    setElements();
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete global.resetTriviaState;
    delete global.setQuestion;
    delete global.getResultsList;
  });

  test("exports trivia state helpers", () => {
    expect(triviaState).toBeDefined();
    expect(Array.isArray(questions)).toBe(true);
    expect(typeof setElements).toBe("function");
    expect(typeof updateTriviaState).toBe("function");
  });

  test("setElements resets trivia state and binds DOM refs", () => {
    expect(global.resetTriviaState).toHaveBeenCalledWith(triviaState);
    expect(document.getElementById("trivia-question")).toBeTruthy();
    expect(document.getElementById("submit-button")).toBeTruthy();
  });

  test("updateTriviaState('start') hides menu, shows trivia, and sets first question", () => {
    const menuContainer = document.getElementById("menu-container");
    const triviaContainer = document.getElementById("trivia-container");

    menuContainer.classList.remove("hidden");
    triviaContainer.classList.add("hidden");

    updateTriviaState(triviaState, "start");

    expect(global.resetTriviaState).toHaveBeenCalledWith(triviaState);
    expect(global.setQuestion).toHaveBeenCalledWith(questions[0], triviaState);
    expect(menuContainer.classList.contains("hidden")).toBe(true);
    expect(triviaContainer.classList.contains("hidden")).toBe(false);
  });

  test("updateTriviaState('next') shows the current question if not complete", () => {
    triviaState.currentQuestion = 0;

    updateTriviaState(triviaState, "next");

    expect(global.setQuestion).toHaveBeenCalledWith(questions[0], triviaState);
  });

  test("updateTriviaState('next') completes when currentQuestion is at the end", () => {
    const menuContainer = document.getElementById("menu-container");
    const triviaContainer = document.getElementById("trivia-container");
    const resultsPanel = document.getElementById("results-container");
    const resultsButton = document.getElementById("results-button");
    const resetButton = document.getElementById("reset-button");
    const resultsElement = document.getElementById("results");

    resultsButton.disabled = true;
    resetButton.disabled = true;
    menuContainer.classList.remove("hidden");
    triviaContainer.classList.remove("hidden");
    resultsPanel.classList.add("hidden");

    global.getResultsList.mockReturnValue("<p>results</p>");
    triviaState.currentQuestion = questions.length;

    updateTriviaState(triviaState, "next");

    expect(resultsButton.disabled).toBe(false);
    expect(resetButton.disabled).toBe(false);
    expect(triviaContainer.classList.contains("hidden")).toBe(true);
    expect(resultsPanel.classList.contains("hidden")).toBe(false);
    expect(resultsElement.innerHTML).toContain("You got");
    expect(global.getResultsList).toHaveBeenCalledWith(triviaState);
  });

  test("updateTriviaState('reset') delegates to resetTriviaState", () => {
    updateTriviaState(triviaState, "reset");

    expect(global.resetTriviaState).toHaveBeenCalledWith(triviaState);
  });

  test("updateTriviaState unknown action logs an error", () => {
    jest.spyOn(console, "error").mockImplementation(() => {});

    updateTriviaState(triviaState, "invalid-action");

    expect(console.error).toHaveBeenCalledWith("Unknown action invalid-action");
  });
});

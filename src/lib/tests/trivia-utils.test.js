/**
 * @jest-environment jsdom
 */

const {
  submitAnswer,
  setQuestion,
  getResultsList,
  resetTriviaState,
} = require("../trivia-utils");

describe("trivia-utils", () => {
  beforeEach(() => {
    document.body.innerHTML = `
      <div id="trivia-question"></div>
      <select id="question-options"></select>
      <div id="answer-explaination"></div>
      <div id="answer-sources"></div>
      <button id="submit-button"></button>
      <button id="next-button"></button>
      <div id="timer-panel"></div>
      <button id="results-button"></button>
      <button id="reset-button"></button>
    `;

    global.questionElement = document.getElementById("trivia-question");
    global.selectionElement = document.getElementById("question-options");
    global.explanationElement = document.getElementById("answer-explaination");
    global.sourcesElement = document.getElementById("answer-sources");
    global.submitButton = document.getElementById("submit-button");
    global.nextButton = document.getElementById("next-button");
    global.timerPanel = document.getElementById("timer-panel");
    global.resultsButton = document.getElementById("results-button");
    global.resetButton = document.getElementById("reset-button");

    global.questions = [
      {
        question: "What is the capital of Canada?",
        options: ["Ottawa", "Toronto", "Vancouver"],
        answer: "Ottawa",
        answerDetails: "Ottawa is the capital of Canada.",
        sources: ["https://example.com/canada"],
      },
    ];

    global.selectionElement.innerHTML = global.questions[0].options
      .map((option) => `<option value="${option}">${option}</option>`)
      .join("");
  });

  afterEach(() => {
    jest.clearAllMocks();
    delete global.questionElement;
    delete global.selectionElement;
    delete global.explanationElement;
    delete global.sourcesElement;
    delete global.submitButton;
    delete global.nextButton;
    delete global.timerPanel;
    delete global.resultsButton;
    delete global.resetButton;
    delete global.questions;
    delete global.startTimer;
    delete global.stopTimer;
  });

  test("exports utility functions", () => {
    expect(submitAnswer).toBeDefined();
    expect(typeof submitAnswer).toBe("function");
    expect(setQuestion).toBeDefined();
    expect(typeof setQuestion).toBe("function");
    expect(getResultsList).toBeDefined();
    expect(typeof getResultsList).toBe("function");
    expect(resetTriviaState).toBeDefined();
    expect(typeof resetTriviaState).toBe("function");
  });

  test("setQuestion populates question fields and starts the timer", () => {
    const triviaState = { currentQuestion: 0 };
    global.startTimer = jest.fn();
    const question = global.questions[0];

    setQuestion(question, triviaState);

    expect(global.startTimer).toHaveBeenCalledWith(global.timerPanel, triviaState);
    expect(global.questionElement.innerHTML).toBe(question.question);
    expect(global.selectionElement.innerHTML).toContain(
      `<option name="Ottawa" value="Ottawa">Ottawa</option>`
    );
    expect(global.selectionElement.innerHTML).toContain(
      `<option name="Toronto" value="Toronto">Toronto</option>`
    );
    expect(global.explanationElement.innerHTML).toBe("");
    expect(global.sourcesElement.innerHTML).toBe("");
    expect(global.submitButton.disabled).toBe(false);
    expect(global.nextButton.disabled).toBe(true);
  });

  describe("submitAnswer", () => {
    test("records a correct answer and updates UI", () => {
      const triviaState = {
        currentQuestion: 0,
        questionsRight: [],
        questionsWrong: [],
      };
      global.stopTimer = jest.fn();
      global.selectionElement.value = "Ottawa";
      const question = global.questions[0];

      submitAnswer(triviaState, false);

      expect(global.stopTimer).toHaveBeenCalled();
      expect(triviaState.questionsRight).toHaveLength(1);
      expect(triviaState.questionsWrong).toHaveLength(0);
      expect(triviaState.questionsRight[0]).toMatchObject({
        number: 1,
        question: question.question,
        answer: "Ottawa",
        correctAnswer: question.answer,
      });
      expect(triviaState.currentQuestion).toBe(1);
      expect(global.submitButton.disabled).toBe(true);
      expect(global.nextButton.disabled).toBe(false);
      expect(global.explanationElement.innerHTML).toContain("Correct!");
      expect(global.explanationElement.innerHTML).toContain(question.answerDetails);
      expect(global.sourcesElement.innerHTML).toContain(
        `<a href="${question.sources[0]}">${question.sources[0]}</a>`
      );
    });

    test("records an incorrect answer and updates UI", () => {
      const triviaState = {
        currentQuestion: 0,
        questionsRight: [],
        questionsWrong: [],
      };
      global.stopTimer = jest.fn();
      global.selectionElement.value = "Toronto";
      const question = global.questions[0];

      submitAnswer(triviaState, false);

      expect(global.stopTimer).toHaveBeenCalled();
      expect(triviaState.questionsRight).toHaveLength(0);
      expect(triviaState.questionsWrong).toHaveLength(1);
      expect(triviaState.questionsWrong[0]).toMatchObject({
        number: 1,
        question: question.question,
        answer: "Toronto",
        correctAnswer: question.answer,
      });
      expect(global.explanationElement.innerHTML).toContain("Incorrect.");
    });

    test("records a timed out answer and treats it as wrong", () => {
      const triviaState = {
        currentQuestion: 0,
        questionsRight: [],
        questionsWrong: [],
      };
      global.stopTimer = jest.fn();
      const question = global.questions[0];

      submitAnswer(triviaState, true);

      expect(global.stopTimer).toHaveBeenCalled();
      expect(triviaState.questionsRight).toHaveLength(0);
      expect(triviaState.questionsWrong).toHaveLength(1);
      expect(triviaState.questionsWrong[0].answer).toBe("Timed Out");
      expect(global.explanationElement.innerHTML).toContain("Timed Out.");
    });
  });

  test("getResultsList returns a sorted HTML list of answered questions", () => {
    const triviaState = {
      questionsRight: [
        { number: 2, question: "Q2", answer: "A2", correctAnswer: "A2" },
      ],
      questionsWrong: [
        { number: 1, question: "Q1", answer: "A1", correctAnswer: "A1" },
      ],
    };

    const results = getResultsList(triviaState);

    expect(Array.isArray(results)).toBe(true);
    expect(results).toHaveLength(2);
    expect(results[0]).toContain("1: Q1");
    expect(results[0]).toContain("Your answer: A1");
    expect(results[0]).toContain("Correct answer: A1");
    expect(results[1]).toContain("2: Q2");
  });

  test("resetTriviaState clears state and disables buttons", () => {
    const triviaState = {
      currentQuestion: 2,
      questionsRight: [{ number: 1 }],
      questionsWrong: [{ number: 2 }],
    };
    global.resultsButton.disabled = false;
    global.resetButton.disabled = false;

    resetTriviaState(triviaState);

    expect(triviaState.currentQuestion).toBe(0);
    expect(triviaState.questionsRight).toEqual([]);
    expect(triviaState.questionsWrong).toEqual([]);
    expect(global.resultsButton.disabled).toBe(true);
    expect(global.resetButton.disabled).toBe(true);
  });
});

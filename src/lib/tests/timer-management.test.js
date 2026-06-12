const {
  startTimer,
  updateTimer,
  stopTimer,
} = require("../timer-management");

describe("timer-management", () => {
  beforeEach(() => {
    jest.useFakeTimers();
  });

  afterEach(() => {
    jest.useRealTimers();
    jest.clearAllTimers();
    jest.restoreAllMocks();
    delete global.submitAnswer;
  });

  test("exports timer helper functions", () => {
    expect(startTimer).toBeDefined();
    expect(typeof startTimer).toBe("function");
    expect(updateTimer).toBeDefined();
    expect(typeof updateTimer).toBe("function");
    expect(stopTimer).toBeDefined();
    expect(typeof stopTimer).toBe("function");
  });

  test("startTimer initializes time and schedules updateTimer", () => {
    const timerElement = { innerHTML: "" };
    const triviaState = {};

    startTimer(timerElement, triviaState);

    expect(timerElement.innerHTML).toBe(5);

    jest.advanceTimersByTime(1000);
    expect(timerElement.innerHTML).toBe(4);

    stopTimer();
  });

  test("stopTimer clears the interval", () => {
    const timerElement = { innerHTML: "" };
    const triviaState = {};

    startTimer(timerElement, triviaState);
    jest.spyOn(global, "clearInterval");

    stopTimer();

    expect(global.clearInterval).toHaveBeenCalled();
  });

  test("updateTimer triggers submitAnswer when time reaches zero", () => {
    const timerElement = { innerHTML: "" };
    const triviaState = {};
    global.submitAnswer = jest.fn();

    startTimer(timerElement, triviaState);
    jest.advanceTimersByTime(5000);

    expect(global.submitAnswer).toHaveBeenCalledWith(triviaState, true);

    stopTimer();
  });
});

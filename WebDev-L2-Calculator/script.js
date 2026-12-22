
const display = document.getElementById("display");
const buttons = document.querySelectorAll(".buttons button");

let currentInput = "0";
let firstOperand = null;
let operator = null;
let waitingForSecondOperand = false;

function updateDisplay() {
    display.value = currentInput;
}

function inputNumber(number) {
    if (waitingForSecondOperand) {
        currentInput = number;
        waitingForSecondOperand = false;
    } else {
        currentInput = currentInput === "0"
            ? number
            : currentInput + number;
    }

    updateDisplay();
}

function inputDecimal() {
    if (waitingForSecondOperand) {
        currentInput = "0.";
        waitingForSecondOperand = false;
    } else if (!currentInput.includes(".")) {
        currentInput += ".";
    }

    updateDisplay();
}

function calculate(a, b, op) {
    switch (op) {
        case "+":
            return a + b;
        case "−":
            return a - b;
        case "×":
            return a * b;
        case "÷":
            return b === 0 ? "Error" : a / b;
        case "%":
            return a % b;
        default:
            return b;
    }
}

function formatResult(number) {
    if (!Number.isFinite(number)) {
        return "Error";
    }

    return String(Number(number.toPrecision(12)));
}

function handleOperator(nextOperator) {
    const inputValue = Number(currentInput);

    if (operator && !waitingForSecondOperand) {
        const result = calculate(
            firstOperand,
            inputValue,
            operator
        );

        if (result === "Error") {
            currentInput = "Error";
            firstOperand = null;
            operator = null;
            waitingForSecondOperand = true;
            updateDisplay();
            return;
        }

        currentInput = formatResult(result);
        firstOperand = Number(currentInput);
        updateDisplay();
    } else {
        firstOperand = inputValue;
    }

    operator = nextOperator;
    waitingForSecondOperand = true;
}

function handleEquals() {
    if (operator === null || waitingForSecondOperand) {
        return;
    }

    const secondOperand = Number(currentInput);
    const result = calculate(
        firstOperand,
        secondOperand,
        operator
    );

    currentInput = result === "Error"
        ? "Error"
        : formatResult(result);

    firstOperand = null;
    operator = null;
    waitingForSecondOperand = true;

    updateDisplay();
}

function clearCalculator() {
    currentInput = "0";
    firstOperand = null;
    operator = null;
    waitingForSecondOperand = false;
    updateDisplay();
}

function deleteLastDigit() {
    if (currentInput === "Error") {
        clearCalculator();
        return;
    }

    if (waitingForSecondOperand) {
        return;
    }

    currentInput = currentInput.length > 1
        ? currentInput.slice(0, -1)
        : "0";

    if (currentInput === "-") {
        currentInput = "0";
    }

    updateDisplay();
}

buttons.forEach((button) => {
    button.addEventListener("click", () => {
        const value = button.textContent.trim();

        if (button.classList.contains("clear")) {
            clearCalculator();
        } else if (button.classList.contains("delete")) {
            deleteLastDigit();
        } else if (button.classList.contains("equal")) {
            handleEquals();
        } else if (button.classList.contains("operator")) {
            if (currentInput === "Error") return;
            handleOperator(value);
        } else if (value === ".") {
            if (currentInput === "Error") clearCalculator();
            inputDecimal();
        } else {
            if (currentInput === "Error") clearCalculator();
            inputNumber(value);
        }
    });
});

updateDisplay();

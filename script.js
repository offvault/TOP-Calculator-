function add(a, b) {
  return a + b;
}

function subtract(a, b) {
  return a - b;
}

function multiply(a, b) {
  return a * b;
}

function divide(a, b) {
  if (b === 0) return 'ERROR';
  return a / b;
}

function operate(operator, a, b) {
  a = Number(a);
  b = Number(b);
  switch (operator) {
    case '+': return add(a, b);
    case '-': return subtract(a, b);
    case '*': return multiply(a, b);
    case '/': return divide(a, b);
    default: return null;
  }
}

const display = document.getElementById('display');
const buttons = document.querySelector('.buttons');

let firstNum = null;
let operator = null;
let secondNum = null;
let waitingForSecondNum = false;

function updateDisplay(value) {
  display.value = value;
}

buttons.addEventListener('click', (e) => {
  const btn = e.target;

  // Number or decimal
  if (btn.hasAttribute('data-num')) {
    const num = btn.getAttribute('data-num');
    
    if (waitingForSecondNum) {
      display.value = num;
      secondNum = num;
      waitingForSecondNum = false;
    } else {
      if (display.value === '0' || display.value === 'ERROR') {
        display.value = num;
      } else {
        // Prevent multiple decimals
        if (num === '.' && display.value.includes('.')) return;
        display.value += num;
      }
      if (operator === null) {
        firstNum = display.value;
      } else {
        secondNum = display.value;
      }
    }
    return;
  }

  // Operator
  if (btn.hasAttribute('data-op')) {
    const op = btn.getAttribute('data-op');

    if (firstNum !== null && !waitingForSecondNum && secondNum !== null) {
      // Chain operations: evaluate first, then set new operator
      const result = operate(operator, firstNum, secondNum);
      firstNum = roundResult(result);
      updateDisplay(firstNum);
    }

    operator = op;
    waitingForSecondNum = true;
    return;
  }

  // Action buttons
  if (btn.hasAttribute('data-action')) {
    const action = btn.getAttribute('data-action');

    if (action === 'clear') {
      firstNum = null;
      operator = null;
      secondNum = null;
      waitingForSecondNum = false;
      updateDisplay('0');
    }

    if (action === 'backspace') {
      if (waitingForSecondNum) return;
      let val = display.value;
      if (val.length > 1) {
        display.value = val.slice(0, -1);
      } else {
        display.value = '0';
      }
      if (operator === null) {
        firstNum = display.value;
      } else {
        secondNum = display.value;
      }
    }

    if (action === 'equals') {
      if (firstNum !== null && operator !== null && secondNum !== null) {
        const result = operate(operator, firstNum, secondNum);
        const rounded = roundResult(result);
        updateDisplay(rounded);
        // Prepare for next operation
        firstNum = rounded;
        operator = null;
        secondNum = null;
        waitingForSecondNum = true;
      }
    }
  }
});

function roundResult(num) {
  if (typeof num !== 'number' || isNaN(num) || num === 'ERROR') return num;
  // Round to max 8 digits, remove trailing zeros
  return Math.round(num * 100000000) / 100000000;
}

document.addEventListener('keydown', (e) => {
  const key = e.key;

  // Numbers and decimal
  if (/[0-9\.]/.test(key)) {
    document.querySelector(`[data-num="${key}"]`)?.click();
  }

  // Operators
  if (['+', '-', '*', '/'].includes(key)) {
    e.preventDefault(); // Prevent zoom
    const op = key === '*' ? '×' : key === '/' ? '÷' : key;
    document.querySelector(`[data-op="${key}"]`)?.click();
  }

  // Equals
  if (key === 'Enter' || key === '=') {
    document.querySelector('[data-action="equals"]')?.click();
  }

  // Clear
  if (key === 'Escape') {
    document.querySelector('[data-action="clear"]')?.click();
  }

  // Backspace
  if (key === 'Backspace') {
    document.querySelector('[data-action="backspace"]')?.click();
  }
});

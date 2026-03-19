const display = document.getElementById('display');
const buttons = document.getElementById('calc-buttons');

let current = '0';
let previous = null;
let operator = null;
let fresh = true;

const OP_MAP = {
  '+': (a, b) => a + b,
  '-': (a, b) => a - b,
  '*': (a, b) => a * b,
  '/': (a, b) => (b === 0 ? NaN : a / b),
};

function formatResult(num) {
  if (!Number.isFinite(num)) return null;
  if (Number.isInteger(num)) return String(num);
  const rounded = Math.round(num * 1e10) / 1e10;
  return String(rounded);
}

function updateDisplay() {
  let text = current;
  if (current !== 'Error' && text.length > 14) {
    const n = parseFloat(current);
    text = Number.isFinite(n) ? n.toExponential(6) : current;
  }
  display.textContent = text;
}

function flash() {
  display.classList.add('flash');
  requestAnimationFrame(() => {
    setTimeout(() => display.classList.remove('flash'), 80);
  });
}

function clearAll() {
  current = '0';
  previous = null;
  operator = null;
  fresh = true;
  document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  updateDisplay();
}

function inputDigit(d) {
  if (current === 'Error') {
    clearAll();
    current = d === '0' ? '0' : d;
    fresh = (current === '0');
    updateDisplay();
    return;
  }
  if (fresh) {
    current = d === '0' ? '0' : d;
    fresh = (current === '0'); // stay fresh only when display is still "0" so next digit appends
  } else {
    if (current.length >= 14) return;
    current += d;
  }
  updateDisplay();
}

function inputDecimal() {
  if (current === 'Error') {
    clearAll();
    current = '0.';
    fresh = false;
    updateDisplay();
    return;
  }
  if (fresh) {
    current = '0.';
    fresh = false;
  } else if (!current.includes('.')) {
    if (current.length >= 14) return;
    current += '.';
  }
  updateDisplay();
}

function toggleSign() {
  if (current === 'Error' || current === '0') return;
  current = current.startsWith('-') ? current.slice(1) : '-' + current;
  updateDisplay();
}

function percent() {
  if (current === 'Error') return;
  const n = parseFloat(current);
  if (Number.isNaN(n)) return;
  current = String(n / 100);
  fresh = true;
  updateDisplay();
}

function setOperator(op) {
  if (current === 'Error') {
    clearAll();
    return;
  }
  if (previous !== null && operator !== null) {
    const a = parseFloat(previous);
    const b = parseFloat(current);
    const fn = OP_MAP[operator];
    if (fn) {
      const result = fn(a, b);
      const str = formatResult(result);
      if (str === null) {
        current = 'Error';
        previous = null;
        operator = null;
        fresh = true;
        document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
        updateDisplay();
        return;
      }
      current = str;
      previous = current;
      fresh = true;
      updateDisplay();
    }
  } else {
    previous = current;
    fresh = true;
  }
  operator = op;
  document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  const active = buttons.querySelector(`[data-action="operator"][data-value="${op}"]`);
  if (active) active.classList.add('active');
}

function equals() {
  if (current === 'Error') {
    clearAll();
    return;
  }
  if (previous === null || operator === null) return;
  const a = parseFloat(previous);
  const b = parseFloat(current);
  const fn = OP_MAP[operator];
  if (!fn) return;
  const result = fn(a, b);
  const str = formatResult(result);
  current = str === null ? 'Error' : str;
  previous = null;
  operator = null;
  fresh = true;
  document.querySelectorAll('.btn.op').forEach(b => b.classList.remove('active'));
  updateDisplay();
  flash();
}

function backspace() {
  if (current === 'Error') {
    clearAll();
    return;
  }
  if (current.length <= 1 || (current.length === 2 && current.startsWith('-'))) {
    current = '0';
    fresh = true;
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

buttons.addEventListener('click', (e) => {
  const btn = e.target.closest('.btn');
  if (!btn) return;
  const action = btn.dataset.action;
  const value = btn.dataset.value;

  if (action === 'digit') inputDigit(value);
  else if (action === 'decimal') inputDecimal();
  else if (action === 'operator') setOperator(value);
  else if (action === 'equals') equals();
  else if (action === 'clear') clearAll();
  else if (action === 'toggle') toggleSign();
  else if (action === 'percent') percent();
});

document.addEventListener('keydown', (e) => {
  if (e.key >= '0' && e.key <= '9') {
    inputDigit(e.key);
    return;
  }
  switch (e.key) {
    case '.':
    case ',':
      inputDecimal();
      break;
    case '+':
      setOperator('+');
      break;
    case '-':
      setOperator('-');
      break;
    case '*':
      setOperator('*');
      break;
    case '/':
      e.preventDefault();
      setOperator('/');
      break;
    case 'Enter':
    case '=':
      e.preventDefault();
      equals();
      break;
    case 'Backspace':
      e.preventDefault();
      backspace();
      break;
    case 'Escape':
    case 'c':
    case 'C':
      clearAll();
      break;
    default:
      return;
  }
});

updateDisplay();

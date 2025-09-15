// Calculator state
let displayEl = document.getElementById("display");
let current = "0";
let operator = null;
let stored = null;
let resetNext = false;

function updateDisplay() {
  displayEl.textContent = current;
}

function inputDigit(d) {
  if (resetNext) {
    current = d === "." ? "0." : d;
    resetNext = false;
  } else if (current === "0" && d !== ".") {
    current = d;
  } else if (d === "." && current.includes(".")) {
    return;
  } else {
    current += d;
  }
  updateDisplay();
}

function applyOperator(op) {
  if (operator && !resetNext) {
    compute();
  }
  stored = parseFloat(current);
  operator = op;
  resetNext = true;
}

function compute() {
  if (operator == null || stored == null) return;
  let a = stored;
  let b = parseFloat(current);
  let result = 0;
  if (isNaN(a) || isNaN(b)) {
    current = "Error";
    updateDisplay();
    return;
  }
  switch (operator) {
    case "+":
      result = a + b;
      break;
    case "-":
      result = a - b;
      break;
    case "*":
      result = a * b;
      break;
    case "/":
      if (b === 0) {
        current = "Error";
        updateDisplay();
        operator = null;
        stored = null;
        return;
      }
      result = a / b;
      break;
  }
  // trim floating point noise
  current = Number.isInteger(result)
    ? String(result)
    : String(parseFloat(result.toFixed(10)));
  operator = null;
  stored = null;
  resetNext = true;
  updateDisplay();
}

function clearAll() {
  current = "0";
  operator = null;
  stored = null;
  resetNext = false;
  updateDisplay();
}

function backspace() {
  if (resetNext) {
    current = "0";
    resetNext = false;
    updateDisplay();
    return;
  }
  if (current.length <= 1) {
    current = "0";
  } else {
    current = current.slice(0, -1);
  }
  updateDisplay();
}

// Button bindings
document.querySelectorAll("[data-key]").forEach((btn) => {
  btn.addEventListener("click", () => inputDigit(btn.dataset.key));
});
document.querySelectorAll("[data-op]").forEach((btn) => {
  btn.addEventListener("click", () => applyOperator(btn.dataset.op));
});
document.getElementById("equals").addEventListener("click", compute);
document.getElementById("clear").addEventListener("click", clearAll);
document.getElementById("back").addEventListener("click", backspace);
document.getElementById("copy").addEventListener("click", async () => {
  try {
    await navigator.clipboard.writeText(displayEl.textContent);
  } catch (e) {
    /* ignore */
  }
});

// Keyboard support
window.addEventListener("keydown", (e) => {
  if ((e.key >= "0" && e.key <= "9") || e.key === ".") {
    e.preventDefault();
    inputDigit(e.key);
    return;
  }
  if (e.key === "+" || e.key === "-" || e.key === "*" || e.key === "/") {
    e.preventDefault();
    applyOperator(e.key);
    return;
  }
  if (e.key === "Enter" || e.key === "=") {
    e.preventDefault();
    compute();
    return;
  }
  if (e.key === "Backspace") {
    e.preventDefault();
    backspace();
    return;
  }
  if (e.key === "Escape" || e.key === "c" || e.key === "C") {
    e.preventDefault();
    clearAll();
    return;
  }
});

// Initialize
updateDisplay();

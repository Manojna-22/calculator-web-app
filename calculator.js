/**
 * =============================================
 * CALCULATOR — Full Logic
 * Features:
 *  - Basic arithmetic: + − × ÷
 *  - Percentage, sign toggle
 *  - Decimal point with guard
 *  - Chained operations
 *  - Keyboard support (full)
 *  - Calculation history (clickable)
 *  - Division by zero & error handling
 *  - Display auto-scaling for long numbers
 *  - AC / CE behavior (like iOS calculator)
 * =============================================
 */

(function () {
  'use strict';

  // ===========================
  // State
  // ===========================
  const state = {
    current:      '0',      // what's shown on screen
    previous:     null,     // operand before operator
    operator:     null,     // pending operator
    waitingForOperand: false, // next digit replaces screen
    justEvaluated: false,   // last action was "="
    expression:   '',       // shown in small line above
    history:      [],       // array of { expr, result }
  };

  // ===========================
  // DOM References
  // ===========================
  const screen       = document.getElementById('screen');
  const expression   = document.getElementById('expression');
  const historyPanel = document.getElementById('historyPanel');
  const historyList  = document.getElementById('historyList');
  const historyToggle= document.getElementById('historyToggle');
  const historyClear = document.getElementById('historyClear');
  const keypad       = document.getElementById('calculator');

  // ===========================
  // Display Helpers
  // ===========================

  function formatNumber(num) {
    if (num === 'Error' || num === 'Infinity' || num === '-Infinity') return num;
    const n = parseFloat(num);
    if (isNaN(n)) return 'Error';

    // If it's an integer and not too large, show as integer
    if (Number.isInteger(n) && Math.abs(n) < 1e15) {
      return n.toLocaleString('en-US', { maximumFractionDigits: 0 });
    }

    // For very large/small numbers use exponential
    if (Math.abs(n) >= 1e15 || (Math.abs(n) < 1e-6 && n !== 0)) {
      return n.toExponential(6);
    }

    // Otherwise show up to 10 significant digits
    const str = parseFloat(n.toPrecision(10)).toString();
    return str;
  }

  function updateScreen(value, isError = false) {
    const formatted = isError ? value : formatNumber(value);
    screen.textContent = formatted;
    screen.className = '';

    // Auto-scale font based on length
    const len = formatted.length;
    if (len > 14)      screen.classList.add('xsmall');
    else if (len > 9)  screen.classList.add('small');

    if (isError) screen.classList.add('error');

    // Pop animation
    screen.classList.add('pop');
    setTimeout(() => screen.classList.remove('pop'), 120);
  }

  function updateExpression(text) {
    expression.textContent = text || '\u00A0';
  }

  // ===========================
  // Core Calculator Logic
  // ===========================

  function calculate(a, op, b) {
    const fa = parseFloat(a);
    const fb = parseFloat(b);
    switch (op) {
      case '+': return fa + fb;
      case '−': return fa - fb;
      case '×': return fa * fb;
      case '÷':
        if (fb === 0) return 'Error';
        return fa / fb;
      default: return fb;
    }
  }

  function inputDigit(digit) {
    if (state.waitingForOperand || state.justEvaluated) {
      state.current = digit;
      state.waitingForOperand = false;
      state.justEvaluated    = false;
    } else {
      // Don't allow more than 12 digits
      const raw = state.current.replace(/[^0-9.]/g, '');
      if (raw.replace('.','').length >= 12) return;
      state.current = state.current === '0' ? digit : state.current + digit;
    }
    updateScreen(state.current);
  }

  function inputDot() {
    if (state.waitingForOperand || state.justEvaluated) {
      state.current = '0.';
      state.waitingForOperand = false;
      state.justEvaluated    = false;
      updateScreen('0.');
      return;
    }
    if (!state.current.includes('.')) {
      state.current += '.';
      screen.textContent = state.current; // raw, no formatting for mid-input
    }
  }

  function inputOperator(op) {
    // If there's a pending operation and new input, evaluate chain first
    if (state.operator && !state.waitingForOperand && !state.justEvaluated) {
      const result = calculate(state.previous, state.operator, state.current);
      if (result === 'Error') {
        showError();
        return;
      }
      state.previous = String(result);
      state.current  = String(result);
      updateScreen(state.current);
    } else {
      state.previous = state.current;
    }

    state.operator           = op;
    state.waitingForOperand  = true;
    state.justEvaluated      = false;

    // Update expression line
    updateExpression(formatNumber(state.previous) + ' ' + op);

    // Highlight active operator button
    document.querySelectorAll('.btn-op').forEach(b => {
      b.classList.toggle('active', b.dataset.value === op);
    });
  }

  function performEquals() {
    if (state.operator === null) return;

    const a  = state.previous;
    const op = state.operator;
    const b  = state.justEvaluated ? state.previous : state.current;

    const expr   = formatNumber(a) + ' ' + op + ' ' + formatNumber(b) + ' =';
    const result = calculate(a, op, b);

    if (result === 'Error') {
      showError();
      addHistory(expr, 'Error');
      return;
    }

    const resultStr = String(result);

    updateExpression(expr);
    updateScreen(resultStr);
    addHistory(expr, formatNumber(resultStr));

    state.previous      = resultStr;
    state.current       = resultStr;
    state.justEvaluated = true;
    state.waitingForOperand = false;

    // Clear operator highlight
    document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  }

  function clear() {
    state.current      = '0';
    state.previous     = null;
    state.operator     = null;
    state.waitingForOperand = false;
    state.justEvaluated    = false;
    state.expression   = '';
    updateScreen('0');
    updateExpression('');
    document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  }

  function toggleSign() {
    if (state.current === '0' || state.current === 'Error') return;
    state.current = state.current.startsWith('-')
      ? state.current.slice(1)
      : '-' + state.current;
    updateScreen(state.current);
  }

  function inputPercent() {
    if (state.current === 'Error') return;
    const val = parseFloat(state.current);
    const result = state.previous && state.operator
      ? (parseFloat(state.previous) * val) / 100
      : val / 100;
    state.current = String(result);
    updateScreen(state.current);
  }

  function showError() {
    state.current           = 'Error';
    state.previous          = null;
    state.operator          = null;
    state.waitingForOperand = false;
    state.justEvaluated     = false;
    updateScreen('Error', true);
    updateExpression('Cannot divide by zero');
    document.querySelectorAll('.btn-op').forEach(b => b.classList.remove('active'));
  }

  // ===========================
  // History
  // ===========================

  function addHistory(expr, result) {
    state.history.unshift({ expr, result });
    if (state.history.length > 20) state.history.pop();
    renderHistory();
  }

  function renderHistory() {
    if (state.history.length === 0) {
      historyList.innerHTML = '<div class="history-empty">No calculations yet</div>';
      return;
    }
    historyList.innerHTML = state.history.map((item, i) => `
      <div class="history-item" data-index="${i}">
        <span class="h-expr">${item.expr}</span>
        <span class="h-result">${item.result}</span>
      </div>
    `).join('');

    // Click to restore
    historyList.querySelectorAll('.history-item').forEach(el => {
      el.addEventListener('click', () => {
        const idx = parseInt(el.dataset.index);
        const item = state.history[idx];
        state.current = item.result.replace(/,/g, '');
        state.operator = null;
        state.previous = null;
        state.justEvaluated = true;
        state.waitingForOperand = false;
        updateScreen(state.current);
        updateExpression(item.expr);
      });
    });
  }

  // ===========================
  // Button Click Handler
  // ===========================

  keypad.addEventListener('click', function (e) {
    const btn = e.target.closest('.btn');
    if (!btn) return;

    const action = btn.dataset.action;
    const value  = btn.dataset.value;

    // Button press visual
    btn.style.transform = 'scale(0.92)';
    setTimeout(() => { btn.style.transform = ''; }, 100);

    switch (action) {
      case 'digit':    inputDigit(value);    break;
      case 'dot':      inputDot();           break;
      case 'operator': inputOperator(value); break;
      case 'equals':   performEquals();      break;
      case 'clear':    clear();              break;
      case 'sign':     toggleSign();         break;
      case 'percent':  inputPercent();       break;
    }
  });

  // ===========================
  // History Toggle
  // ===========================

  historyToggle.addEventListener('click', () => {
    historyPanel.classList.toggle('open');
    historyToggle.style.color = historyPanel.classList.contains('open')
      ? 'var(--accent)' : '';
  });

  historyClear.addEventListener('click', () => {
    state.history = [];
    renderHistory();
  });

  // ===========================
  // Keyboard Support
  // ===========================

  document.addEventListener('keydown', function (e) {
    if (e.ctrlKey || e.metaKey || e.altKey) return;

    const key = e.key;

    if (key >= '0' && key <= '9') {
      e.preventDefault();
      inputDigit(key);
      flashBtn(`[data-value="${key}"]`);
    } else if (key === '.') {
      e.preventDefault();
      inputDot();
      flashBtn('[data-action="dot"]');
    } else if (key === '+') {
      e.preventDefault();
      inputOperator('+');
      flashBtn('[data-value="+"]');
    } else if (key === '-') {
      e.preventDefault();
      inputOperator('−');
      flashBtn('[data-value="−"]');
    } else if (key === '*') {
      e.preventDefault();
      inputOperator('×');
      flashBtn('[data-value="×"]');
    } else if (key === '/') {
      e.preventDefault();
      inputOperator('÷');
      flashBtn('[data-value="÷"]');
    } else if (key === 'Enter' || key === '=') {
      e.preventDefault();
      performEquals();
      flashBtn('[data-action="equals"]');
    } else if (key === 'Escape') {
      e.preventDefault();
      clear();
      flashBtn('[data-action="clear"]');
    } else if (key === 'Backspace') {
      e.preventDefault();
      handleBackspace();
    } else if (key === '%') {
      e.preventDefault();
      inputPercent();
      flashBtn('[data-action="percent"]');
    }
  });

  function flashBtn(selector) {
    const btn = document.querySelector(selector);
    if (!btn) return;
    btn.style.transform = 'scale(0.92)';
    setTimeout(() => { btn.style.transform = ''; }, 100);
  }

  function handleBackspace() {
    if (state.waitingForOperand || state.justEvaluated || state.current === 'Error') return;
    if (state.current.length <= 1 || (state.current.length === 2 && state.current.startsWith('-'))) {
      state.current = '0';
    } else {
      state.current = state.current.slice(0, -1);
    }
    updateScreen(state.current);
  }

  // ===========================
  // Init
  // ===========================
  updateScreen('0');
  updateExpression('');
  renderHistory();

})();

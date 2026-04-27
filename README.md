# Calculator Web App

A fully functional, production-quality calculator built with pure HTML, CSS, and JavaScript.
No frameworks, no dependencies — just open and run.

## How to Run in VS Code

### Option 1 — Live Server (Recommended)
1. Open VS Code
2. Install the **Live Server** extension (by Ritwick Dey) from the Extensions panel
3. Open the `calculator-app` folder in VS Code
4. Right-click `index.html` → **"Open with Live Server"**
5. Browser opens automatically at `http://127.0.0.1:5500`

### Option 2 — Just open the file
1. Double-click `index.html` — it opens directly in your browser
2. No server needed, everything runs locally

---

## Features

| Feature | Details |
|---|---|
| Basic Arithmetic | +, −, ×, ÷ |
| Chained Operations | 5 + 3 × 2 works correctly |
| Percentage | % key converts to decimal |
| Sign Toggle | +/− flips positive/negative |
| Decimal Input | Single dot guard |
| Backspace | Delete last digit via keyboard |
| Error Handling | Division by zero shows Error |
| Calculation History | Click ⟳ to open history panel |
| Restore from History | Click any history item to restore result |
| Keyboard Support | Full keyboard works (see below) |
| Auto-scaling Display | Font shrinks for long numbers |

## Keyboard Shortcuts

| Key | Action |
|---|---|
| `0–9` | Input digit |
| `.` | Decimal point |
| `+` `-` `*` `/` | Operators |
| `Enter` or `=` | Calculate |
| `Escape` | Clear (AC) |
| `Backspace` | Delete last digit |
| `%` | Percentage |

---

## File Structure

```
calculator-app/
├── index.html      — Structure & layout
├── style.css       — Dark luxury glassmorphism theme
├── calculator.js   — All calculator logic
└── README.md       — This file
```

No `node_modules`, no `package.json`, no build step needed.

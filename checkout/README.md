# Maison Checkout

A professional, multi-step payment flow built with plain HTML, CSS, and JavaScript — zero dependencies, zero build step.

## Running Locally

```bash
open index.html   
start index.html  
```

> **Note:** Google Fonts are loaded from a CDN — an internet connection is needed for the correct typography. 
---

## Demo Credentials

To simulate **payment success**, use card number:
```
4111 1111 1111 1111
```
Any other valid card number will trigger the **failure state**.

**Test promo codes:** `MAISON10`, `WELCOME20`, `SAVE15`

---

## Project Structure

```
checkout/
├── index.html          # Single-page app — all 6 steps/states in one file
├── css/
│   └── styles.css      # All styles — CSS custom properties, responsive grid
├── js/
│   └── checkout.js     # All logic — validation, formatting, state, simulation
└── README.md
```

---

## Design Decisions

### Aesthetic Direction
**Refined luxury / editorial.** The palette is deep navy (`#0e1620`) with cream (`#f5f0e8`) and gold (`#c9a96e`) accents. Typography pairs **Cormorant Garamond** (a high-contrast serif for headings — distinctive and elegant) with **DM Sans** (a geometric, neutral body font). Together they convey a high-end retail feel without cliché.

### Flow Structure
The 4-step linear flow (Contact → Address → Payment → Review) was chosen over a single long scroll for several reasons:
- **Cognitive load** — each screen has a clear, singular purpose
- **Progress visibility** — the numbered step nav lets users orient themselves
- **Error isolation** — validation is scoped to one section at a time, reducing confusion
- **Review before commit** — a dedicated confirmation step catches mistakes before the irreversible action

### Validation Strategy
- **On submit:** Full validation of all fields in the current step. Errors are shown inline, with a shake animation and `aria-invalid` for accessibility.
- **On blur:** Fields validate individually after the user leaves them (but only once they've had input — "empty on blur" is not an error).
- **On input:** Once a field is in error state, it clears the error as soon as the value becomes valid — providing immediate positive feedback.
- Luhn algorithm is used for card number validation.
- Expiry date checks both format and future validity.

### Card Preview
The live card preview updates in real time as the user types — reinforcing confidence that their input is correct. It's `aria-hidden` so screen readers aren't distracted by decorative content.

### Accessibility
- Semantic HTML: `<nav>` for step progress, `role="list"` on item lists, `role="alert"` + `aria-live="polite"` on error messages, `aria-current="step"` on the active step.
- All interactive elements are keyboard-navigable with clear `:focus-visible` rings using the brand gold color.
- `<abbr title="required">` labels required fields without visual clutter.
- CVV tooltip is keyboard-dismissible with Escape.

### Responsive Design
- Desktop: two-column layout (checkout form left, sticky order summary right).
- Tablet (≤960px): single column, summary collapses above the form.
- Mobile (≤640px): two-column form rows collapse to single column; step labels hide (only numbers show); card preview hides on very narrow screens.

### State Management
Plain JavaScript object (`state`) holds all collected data. No framework needed — the form is linear and data only flows forward (with the ability to edit past steps). Data is written to `state.data` only after a step passes validation.

### Payment Simulation
A `simulatePayment()` function returns a Promise that resolves or rejects after a random 2–3 second delay. This mirrors real async behavior and allows the loading state to be meaningful. In production, this would be replaced with a call to a payment processor SDK (Stripe, Adyen, etc.).

---

## Technical Notes

- **No build step.** Plain ES6 IIFE module — works in any modern browser without transpilation.
- **No frameworks.** DOM manipulation is minimal and explicit.
- **CSS custom properties** throughout — theming changes in one place.
- Promo logic is client-side only (for demo). In production, validation should happen server-side.
- Card number, CVV, and expiry are never stored beyond the in-memory `state` object and would be transmitted only to a PCI-compliant payment processor — never to your own server.

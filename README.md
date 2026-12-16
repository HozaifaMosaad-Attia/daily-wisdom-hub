# Daily Wisdom Hub

A responsive quote and wisdom web application built with **HTML**, **CSS3**, **Tailwind CSS**, and **JavaScript**. It fetches quotes dynamically, prevents repeats using `localStorage`, supports one-click copying, provides English-to-Arabic translation with a revert toggle, and lets users customize card and text colors live.

## Live Demo
- **GitHub Pages:** [https://hozaifamosaad-attia.github.io/daily-wisdom-hub/](https://hozaifamosaad-attia.github.io/daily-wisdom-hub/)

## Features
- **Non-Repeating Quotes:** Tracks seen quote IDs and current quote state in `localStorage`.
- **Copy to Clipboard:** Instant copy feedback for the displayed quote.
- **Arabic Translation Toggle:** Translates quotes via MyMemory API (`en|ar`), resets automatically when fetching a new quote, and allows reverting back.
- **Live Theme Customization:** Separate color swatches for card background and text color with `localStorage` persistence and same-color guard.
- **Responsive Layout:** Adapts across desktop, tablet, and mobile viewports.

## Screenshots

### Desktop View
![Desktop Screenshot](./images/desktop.png)

### Tablet View
![Tablet Screenshot](./images/tablet.png)

### Mobile View
![Mobile Screenshot](./images/mobile.png)

## Built With
- HTML5
- CSS3 & Tailwind CSS
- Vanilla JavaScript (`Fetch API`, `Clipboard API`, `localStorage`)
- [DummyJSON Quotes API](https://dummyjson.com/)
- [MyMemory Translation API](https://mymemory.translated.net/)

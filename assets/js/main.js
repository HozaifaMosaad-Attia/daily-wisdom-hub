const card = document.querySelector("#card");
const said = document.querySelector("#said");
const title = document.querySelector("#title");
const numberText = document.getElementById("advice-id");
const textText = document.getElementById("advice-text");
const getAdviceBtn = document.getElementById("get-advice-btn");
const copyAdviceBtn = document.getElementById("copy-advice-btn");
const translateBtn = document.getElementById("translate-advice-btn");
const translatedText = document.getElementById("translated-text"); // was: translateSelect

const textElements = [title, numberText, textText, getAdviceBtn, copyAdviceBtn, translateBtn, translatedText];

let bgColor = localStorage.getItem("cardBgColor");
let textColor = localStorage.getItem("mainTextColor");

/* ---------- Colors ---------- */

// Relative luminance of a hex color (WCAG formula)
function luminance(hex) {
  const [r, g, b] = [1, 3, 5].map((i) => {
    const c = parseInt(hex.slice(i, i + 2), 16) / 255;
    return c <= 0.03928 ? c / 12.92 : Math.pow((c + 0.055) / 1.055, 2.4);
  });
  return 0.2126 * r + 0.7152 * g + 0.0722 * b;
}

// Contrast ratio between two hex colors (1 = identical, 21 = black on white)
function contrast(a, b) {
  const l1 = luminance(a);
  const l2 = luminance(b);
  return (Math.max(l1, l2) + 0.05) / (Math.min(l1, l2) + 0.05);
}

// Text must stay readable against the card background
const MIN_CONTRAST = 2;
function isReadable(a, b) {
  if (!a || !b) return true;
  return contrast(a, b) >= MIN_CONTRAST;
}

// Only the main card changes color, the palette panel stays white
function applyBgColor(color) {
  card.style.backgroundColor = color;
}

function applyTextColor(color) {
  textElements.forEach((el) => {
    el.style.color = color;
  });
}

if (bgColor) applyBgColor(bgColor);
if (textColor) applyTextColor(textColor);

document.querySelectorAll(".background li").forEach((li) => {
  const color = li.dataset.color;
  li.style.backgroundColor = color;

  li.addEventListener("click", () => {
    if (!isReadable(color, textColor)) return;

    bgColor = color;
    applyBgColor(color);
    localStorage.setItem("cardBgColor", color);
  });
});

document.querySelectorAll(".colors li").forEach((li) => {
  const color = li.dataset.color;
  li.style.backgroundColor = color;

  li.addEventListener("click", () => {
    if (!isReadable(color, bgColor || "#ffffff")) return;

    textColor = color;
    applyTextColor(color);
    localStorage.setItem("mainTextColor", color);
  });
});

/* ---------- Quotes ---------- */

let quotes = [];
let seenIds = JSON.parse(localStorage.getItem("seenQuotesIds")) || [];
let currentQuote = JSON.parse(localStorage.getItem("currentQuote")) || null;
let isTranslating = false;

function resetTranslation() {
  translatedText.textContent = "";
  translatedText.classList.add("hidden");
  translateBtn.textContent = "Translate Wisdom";
  isTranslating = false;
}

fetch("https://dummyjson.com/quotes?limit=0")
  .then((response) => response.json())
  .then((data) => {
    quotes = data.quotes;
    if (currentQuote !== null) {
      numberText.textContent = currentQuote.id;
      textText.textContent = currentQuote.quote;
    } else {
      let randomQuote = quotes[Math.floor(Math.random() * quotes.length)];
      numberText.textContent = randomQuote.id;
      textText.textContent = randomQuote.quote;

      seenIds.push(randomQuote.id);
      localStorage.setItem("seenQuotesIds", JSON.stringify(seenIds));

      currentQuote = randomQuote;
      localStorage.setItem("currentQuote", JSON.stringify(currentQuote));
    }
  })
  .catch((error) => {
    console.error("Error fetching quotes:", error);
  });

getAdviceBtn.addEventListener("click", () => {
  if (quotes.length === 0) return;

  resetTranslation();

  // Pick only quotes that were not shown yet; start over when all were seen
  let availableQuotes = quotes.filter((quote) => !seenIds.includes(quote.id));
  if (availableQuotes.length === 0) {
    seenIds = [];
    localStorage.setItem("seenQuotesIds", JSON.stringify(seenIds));
    availableQuotes = currentQuote
      ? quotes.filter((quote) => quote.id !== currentQuote.id)
      : quotes;
  }

  let newQuote = availableQuotes[Math.floor(Math.random() * availableQuotes.length)];
  numberText.textContent = newQuote.id;
  textText.textContent = newQuote.quote;

  seenIds.push(newQuote.id);
  localStorage.setItem("seenQuotesIds", JSON.stringify(seenIds));

  currentQuote = newQuote;
  localStorage.setItem("currentQuote", JSON.stringify(currentQuote));
});

copyAdviceBtn.addEventListener("click", () => {
  const adviceText = textText.textContent.trim();
  if (!adviceText) return;

  const originalText = copyAdviceBtn.textContent;

  navigator.clipboard.writeText(adviceText)
    .then(() => {
      copyAdviceBtn.textContent = "Copied!";
      setTimeout(() => {
        copyAdviceBtn.textContent = originalText;
      }, 1500);
    })
    .catch((error) => {
      console.error("Error copying advice:", error);
    });
});

/* ---------- Translation ---------- */

// Show an error under the quote, then hide it after 2.5 seconds
function showTranslationError(message) {
  translatedText.textContent = message;
  translatedText.classList.remove("hidden");
  setTimeout(() => {
    if (!isTranslating) resetTranslation();
  }, 2500);
}

translateBtn.addEventListener("click", () => {
  if (isTranslating === true) {
    resetTranslation();
    return;
  }

  const adviceText = textText.textContent.trim();
  if (!adviceText) return;

  translatedText.textContent = "Translating...";
  translatedText.classList.remove("hidden");
  translateBtn.disabled = true;

  fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(adviceText)}&langpair=en|ar`)
    .then((res) => {
      if (!res.ok) throw new Error(`HTTP ${res.status}`);
      return res.json();
    })
    .then((data) => {
      // The user pressed "Get Wisdom" while we were waiting: drop this result
      if (textText.textContent.trim() !== adviceText) return;

      // MyMemory returns errors (e.g. daily limit) inside a normal response,
      // so we must check responseStatus before showing the text
      const translated = data.responseData && data.responseData.translatedText;
      if (Number(data.responseStatus) !== 200 || !translated) {
        throw new Error(data.responseDetails || "Bad response");
      }

      translatedText.textContent = translated;
      translateBtn.textContent = "Revert";
      isTranslating = true;
    })
    .catch((error) => {
      console.error("Error translating advice:", error);
      if (textText.textContent.trim() !== adviceText) return;
      showTranslationError("Translation failed. Try again in a moment.");
    })
    .finally(() => {
      translateBtn.disabled = false;
    });
});
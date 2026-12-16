const card = document.querySelector("#card");
const said = document.querySelector("#said");
const title = document.querySelector("#title");
const numberText = document.getElementById("advice-id");
const textText = document.getElementById("advice-text");
const getAdviceBtn = document.getElementById("get-advice-btn");
const copyAdviceBtn = document.getElementById("copy-advice-btn");
const translateBtn = document.getElementById("translate-advice-btn");
const translateSelect = document.getElementById("translated-text");

const textElements = [title, numberText, textText, getAdviceBtn, copyAdviceBtn, translateBtn, translateSelect];

let bgColor = localStorage.getItem("cardBgColor");
let textColor = localStorage.getItem("mainTextColor");

function applyBgColor(color) {
  card.style.backgroundColor = color;
  said.style.backgroundColor = color;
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
    if (color === textColor) return;

    bgColor = color;
    applyBgColor(color);
    localStorage.setItem("cardBgColor", color);
  });
});

document.querySelectorAll(".colors li").forEach((li) => {
  const color = li.dataset.color;
  li.style.backgroundColor = color;

  li.addEventListener("click", () => {
    if (color === bgColor) return;

    textColor = color;
    applyTextColor(color);
    localStorage.setItem("mainTextColor", color);
  });
});

let quotes = [];
let seenIds = JSON.parse(localStorage.getItem("seenQuotesIds")) || [];
let currentQuote = JSON.parse(localStorage.getItem("currentQuote")) || null;
let isTranslating = false;

function resetTranslation() {
  translateSelect.textContent = "";
  translateSelect.classList.add("hidden");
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

translateBtn.addEventListener("click", () => {
  if (isTranslating === true) {
    resetTranslation();
  } else {
    const adviceText = textText.textContent.trim();
    if (!adviceText) return;

    translateSelect.textContent = "Translating...";
    translateSelect.classList.remove("hidden");
    translateBtn.disabled = true;

    fetch(`https://api.mymemory.translated.net/get?q=${encodeURIComponent(adviceText)}&langpair=en|ar`)
      .then((res) => res.json())
      .then((data) => {
        translateSelect.textContent = data.responseData.translatedText;
        translateBtn.textContent = "Revert";
        isTranslating = true;
      })
      .catch((error) => {
        console.error("Error translating advice:", error);
        translateSelect.textContent = "Failed to translate.";
      })
      .finally(() => {
        translateBtn.disabled = false;
      });
  }
});
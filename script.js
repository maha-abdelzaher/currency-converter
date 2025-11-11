// ===== DOM Elements =====
const fromSelect = document.getElementById("from");
const toSelect = document.getElementById("to");
const convertBtn = document.getElementById("convert");
const amountInput = document.getElementById("amount");
const resultElement = document.getElementById("result");
const swapBtn = document.querySelector(".swap");

// ===== Formatter =====
function formatNumber(num) {
  return new Intl.NumberFormat("en-US", {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(num);
}

// ===== Load Currencies =====
async function loadCurrencies() {
  try {
    const cached = localStorage.getItem("currencies");
    let data;

    if (cached) {
      data = JSON.parse(cached);
    } else {
      const res = await fetch("https://api.frankfurter.app/currencies");
      data = await res.json();
      localStorage.setItem("currencies", JSON.stringify(data));
    }

    populateDropdowns(data);
  } catch (error) {
    console.error("⚠️ Error loading currencies:", error);
    resultElement.innerText = "⚠️ Could not load currency list.";
  }
}

// ===== Populate Dropdowns =====
function populateDropdowns(data) {
  fromSelect.innerHTML = "";
  toSelect.innerHTML = "";

  for (const [code, name] of Object.entries(data)) {
    const opt1 = new Option(`${code} — ${name}`, code);
    const opt2 = new Option(`${code} — ${name}`, code);
    fromSelect.add(opt1);
    toSelect.add(opt2);
  }

  fromSelect.value = "USD";
  toSelect.value = "EUR";
}

// ===== Convert Currency =====
async function convertCurrency() {
  const amount = parseFloat(amountInput.value);
  const fromCurrency = fromSelect.value;
  const toCurrency = toSelect.value;

  resultElement.classList.remove("show");
  resultElement.innerText = "";

  if (isNaN(amount) || amount <= 0) {
    resultElement.innerText = "❌ Please enter a valid amount.";
    resultElement.classList.add("show");
    return;
  }

  if (fromCurrency === toCurrency) {
    resultElement.innerText = "⚠️ Please select different currencies.";
    resultElement.classList.add("show");
    return;
  }

  convertBtn.disabled = true;
  convertBtn.textContent = "Loading...";

  try {
    await new Promise((resolve) => setTimeout(resolve, 500));

    const url = `https://api.frankfurter.app/latest?amount=${amount}&from=${fromCurrency}&to=${toCurrency}`;
    const res = await fetch(url);
    if (!res.ok) throw new Error("Network error");

    const data = await res.json();
    const rate = data.rates[toCurrency];

    resultElement.innerText = `${formatNumber(amount)} ${fromCurrency} = ${formatNumber(rate)} ${toCurrency}`;
    resultElement.classList.add("show");
  } catch (error) {
    resultElement.innerText = "❌ Error fetching exchange rates.";
    resultElement.classList.add("show");
    console.error(error);
  } finally {
    // spinner.style.display = "none";
    convertBtn.textContent = "Convert"; 
    convertBtn.disabled = false;
  }
}

// ===== Event Listeners =====
convertBtn.addEventListener("click", convertCurrency);
amountInput.addEventListener("keypress", (e) => {
  if (e.key === "Enter") convertCurrency();
});

// ===== Swap Button =====
swapBtn.addEventListener("click", () => {
  const temp = fromSelect.value;
  fromSelect.value = toSelect.value;
  toSelect.value = temp;
  convertCurrency();
});

// ===== Initialize =====
loadCurrencies();

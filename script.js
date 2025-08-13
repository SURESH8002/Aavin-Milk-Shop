
// === Prices ===
const prices = {
  delight200: 10,
  delight500: 23, // special 2-pocket deal handled separately
  premium500: 30,
  premium1L: 60,
  curd200: 10,
  curd500: 35
};

// === Initial shop data ===
const shopData = Array.from({ length: 15 }, (_, i) => ({
  shopName: `Shop ${i + 1}`,
  delight200: 0,
  delight500: 0,
  premium500: 0,
  premium1L: 0,
  curd200: 0,
  curd500: 0,
  collected: 0
}));

// === DOM elements ===
const shopTbody = document.querySelector("#shopTable tbody");
const dateInput = document.getElementById("summaryDate");

// === Set today's date by default ===
const today = new Date();
dateInput.value = today.toISOString().split("T")[0];

// === Calculate total for a shop ===
function calculateTotal(shop) {
  let total = 0;

  // Delight 200ml
  total += shop.delight200 * prices.delight200;

  // Delight 500ml special deal
  const fullDeals = Math.floor(shop.delight500 / 2);
  const remaining = shop.delight500 % 2;
  total += fullDeals * 45 + remaining * prices.delight500;

  // Other items
  total += shop.premium500 * prices.premium500;
  total += shop.premium1L * prices.premium1L;
  total += shop.curd200 * prices.curd200;
  total += shop.curd500 * prices.curd500;

  return total;
}

// === Render shop table ===
function renderShopTable() {
  shopTbody.innerHTML = "";

  shopData.forEach((shop, index) => {
    const tr = document.createElement("tr");
    tr.innerHTML = `
      <td><input type="date" value="${dateInput.value}" class="row-date" /></td>
      <td><input type="text" value="${shop.shopName}" class="shop-name-input" data-index="${index}" /></td>

      <td><input type="number" min="0" value="${shop.delight200}" class="qty-input" data-index="${index}" data-field="delight200" /></td>
      <td><input type="number" min="0" value="${shop.delight500}" class="qty-input" data-index="${index}" data-field="delight500" /></td>
      <td><input type="number" min="0" value="${shop.premium500}" class="qty-input" data-index="${index}" data-field="premium500" /></td>
      <td><input type="number" min="0" value="${shop.premium1L}" class="qty-input" data-index="${index}" data-field="premium1L" /></td>
      <td><input type="number" min="0" value="${shop.curd200}" class="qty-input" data-index="${index}" data-field="curd200" /></td>
      <td><input type="number" min="0" value="${shop.curd500}" class="qty-input" data-index="${index}" data-field="curd500" /></td>

      <td class="total-cell">₹${calculateTotal(shop).toFixed(2)}</td>
      <td><input type="number" min="0" step="0.01" value="${shop.collected}" class="collected-input" data-index="${index}" /></td>
      <td class="remaining-cell">₹${(calculateTotal(shop) - shop.collected).toFixed(2)}</td>
    `;
    shopTbody.appendChild(tr);
  });

  // Add summary row
  const totalRow = document.createElement("tr");
  totalRow.innerHTML = `
    <td colspan="2"><strong>Overall Total</strong></td>
    <td id="overallDelight200">0</td>
    <td id="overallDelight500">0</td>
    <td id="overallPremium500">0</td>
    <td id="overallPremium1L">0</td>
    <td id="overallCurd200">0</td>
    <td id="overallCurd500">0</td>
    <td id="overallTotal">₹0.00</td>
    <td id="overallCollected">₹0.00</td>
    <td id="overallRemaining">₹0.00</td>
  `;
  shopTbody.appendChild(totalRow);

  updateTotals();
}

// === Update overall totals ===
function updateTotals() {
  let sumD200 = 0, sumD500 = 0, sumP500 = 0, sumP1L = 0, sumC200 = 0, sumC500 = 0;
  let overallTotal = 0, overallCollected = 0;

  shopData.forEach(shop => {
    sumD200 += shop.delight200;
    sumD500 += shop.delight500;
    sumP500 += shop.premium500;
    sumP1L += shop.premium1L;
    sumC200 += shop.curd200;
    sumC500 += shop.curd500;

    const total = calculateTotal(shop);
    overallTotal += total;
    overallCollected += shop.collected;
  });

  document.getElementById("overallDelight200").textContent = sumD200;
  document.getElementById("overallDelight500").textContent = sumD500;
  document.getElementById("overallPremium500").textContent = sumP500;
  document.getElementById("overallPremium1L").textContent = sumP1L;
  document.getElementById("overallCurd200").textContent = sumC200;
  document.getElementById("overallCurd500").textContent = sumC500;

  document.getElementById("overallTotal").textContent = `₹${overallTotal.toFixed(2)}`;
  document.getElementById("overallCollected").textContent = `₹${overallCollected.toFixed(2)}`;
  document.getElementById("overallRemaining").textContent = `₹${(overallTotal - overallCollected).toFixed(2)}`;
}
function saveDailyData() {
  const dateKey = dateInput.value; // YYYY-MM-DD
  const allData = JSON.parse(localStorage.getItem("milkSales") || "{}");

  allData[dateKey] = {
    shops: shopData,
    totals: {
      delight200: document.getElementById("overallDelight200").textContent,
      delight500: document.getElementById("overallDelight500").textContent,
      premium500: document.getElementById("overallPremium500").textContent,
      premium1L: document.getElementById("overallPremium1L").textContent,
      curd200: document.getElementById("overallCurd200").textContent,
      curd500: document.getElementById("overallCurd500").textContent,
      total: document.getElementById("overallTotal").textContent,
      collected: document.getElementById("overallCollected").textContent,
      remaining: document.getElementById("overallRemaining").textContent
    }
  };

  localStorage.setItem("milkSales", JSON.stringify(allData));
  alert(`Data saved for ${dateKey}`);
}
function loadDailyData(date) {
  const allData = JSON.parse(localStorage.getItem("milkSales") || "{}");
  if (allData[date]) {
    shopData.splice(0, shopData.length, ...allData[date].shops);
    renderShopTable();
  } else {
    // Clear for a fresh entry
    shopData.forEach(shop => {
      shop.delight200 = 0;
      shop.delight500 = 0;
      shop.premium500 = 0;
      shop.premium1L = 0;
      shop.curd200 = 0;
      shop.curd500 = 0;
      shop.collected = 0;
    });
    renderShopTable();
  }
}

dateInput.addEventListener("change", () => {
  loadDailyData(dateInput.value);
});

// === Handle table edits ===
shopTbody.addEventListener("input", (e) => {
  const target = e.target;
  const index = target.dataset.index;

  // Update quantities
  if (target.classList.contains("qty-input")) {
    const field = target.dataset.field;
    shopData[index][field] = parseInt(target.value) || 0;
  }

  // Update collected amount
  if (target.classList.contains("collected-input")) {
    shopData[index].collected = parseFloat(target.value) || 0;
  }

  // Update shop name
  if (target.classList.contains("shop-name-input")) {
    shopData[index].shopName = target.value;
  }

  // Update row totals
  const row = target.closest("tr");
  const total = calculateTotal(shopData[index]);
  row.querySelector(".total-cell").textContent = `₹${total.toFixed(2)}`;
  row.querySelector(".remaining-cell").textContent = `₹${(total - shopData[index].collected).toFixed(2)}`;

  updateTotals();
});

// === Change date in all rows ===
dateInput.addEventListener("change", () => {
  document.querySelectorAll(".row-date").forEach(input => {
    input.value = dateInput.value;
  });
});

// === Initial render ===
renderShopTable();

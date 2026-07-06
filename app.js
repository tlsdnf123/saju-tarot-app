const tripKey = "truck-settlement-trips";
const expenseKey = "truck-settlement-expenses";
const expenseTypes = ["주유비", "톨비", "식비", "정비비", "세차비", "보험료", "차량 할부", "기타"];

const state = {
  trips: load(tripKey),
  expenses: load(expenseKey),
  month: new Date().toISOString().slice(0, 7),
  tripSearch: "",
  paymentFilter: "all",
  expenseFilter: "all",
};

const won = new Intl.NumberFormat("ko-KR", {
  style: "currency",
  currency: "KRW",
  maximumFractionDigits: 0,
});

const $ = (selector) => document.querySelector(selector);

function load(key) {
  try {
    return JSON.parse(localStorage.getItem(key)) || [];
  } catch {
    return [];
  }
}

function save() {
  localStorage.setItem(tripKey, JSON.stringify(state.trips));
  localStorage.setItem(expenseKey, JSON.stringify(state.expenses));
}

function uid() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function selectedTrips() {
  return state.trips.filter((trip) => trip.date.startsWith(state.month));
}

function selectedExpenses() {
  return state.expenses.filter((expense) => expense.date.startsWith(state.month));
}

function sum(items, field) {
  return items.reduce((total, item) => total + Number(item[field] || 0), 0);
}

function render() {
  renderSummary();
  renderTrips();
  renderExpenses();
  renderSettlement();
  renderRecent();
}

function renderSummary() {
  const trips = selectedTrips();
  const expenses = selectedExpenses();
  const totalFare = sum(trips, "fare");
  const totalFee = sum(trips, "fee");
  const totalExpense = sum(expenses, "amount");
  const unpaidFare = sum(trips.filter((trip) => !trip.paid), "fare");

  $("#totalFare").textContent = won.format(totalFare);
  $("#totalExpense").textContent = won.format(totalExpense);
  $("#netProfit").textContent = won.format(totalFare - totalFee - totalExpense);
  $("#unpaidFare").textContent = won.format(unpaidFare);
}

function renderTrips() {
  const query = state.tripSearch.trim().toLowerCase();
  const trips = selectedTrips()
    .filter((trip) => {
      const matchesPayment =
        state.paymentFilter === "all" ||
        (state.paymentFilter === "paid" && trip.paid) ||
        (state.paymentFilter === "unpaid" && !trip.paid);
      const haystack = `${trip.client} ${trip.origin} ${trip.destination} ${trip.cargo}`.toLowerCase();
      return matchesPayment && haystack.includes(query);
    })
    .sort((a, b) => b.date.localeCompare(a.date));

  $("#tripList").innerHTML = trips.length
    ? trips.map(tripCard).join("")
    : `<div class="empty">이번 달 운행 기록이 없습니다.</div>`;
}

function renderExpenses() {
  const expenses = selectedExpenses()
    .filter((expense) => state.expenseFilter === "all" || expense.type === state.expenseFilter)
    .sort((a, b) => b.date.localeCompare(a.date));

  $("#expenseList").innerHTML = expenses.length
    ? expenses.map(expenseCard).join("")
    : `<div class="empty">이번 달 지출 기록이 없습니다.</div>`;
}

function renderRecent() {
  const records = [
    ...state.trips.map((item) => ({ ...item, kind: "trip" })),
    ...state.expenses.map((item) => ({ ...item, kind: "expense" })),
  ]
    .filter((item) => item.date.startsWith(state.month))
    .sort((a, b) => b.date.localeCompare(a.date))
    .slice(0, 6);

  $("#recentList").innerHTML = records.length
    ? records.map((record) => (record.kind === "trip" ? tripCard(record) : expenseCard(record))).join("")
    : `<div class="empty">아직 기록이 없습니다. 운행 또는 지출을 추가해보세요.</div>`;
}

function renderSettlement() {
  const trips = selectedTrips();
  const expenses = selectedExpenses();
  const totalFare = sum(trips, "fare");
  const totalFee = sum(trips, "fee");
  const totalExpense = sum(expenses, "amount");
  const unpaidFare = sum(trips.filter((trip) => !trip.paid), "fare");
  const byClient = trips.reduce((map, trip) => {
    const client = trip.client || "거래처 미입력";
    map[client] = (map[client] || 0) + Number(trip.fare || 0);
    return map;
  }, {});

  const rows = [
    ["총 운임", totalFare],
    ["총 수수료", totalFee],
    ["총 지출", totalExpense],
    ["순수익", totalFare - totalFee - totalExpense],
    ["미수금", unpaidFare],
  ];

  const clientRows = Object.entries(byClient)
    .sort((a, b) => b[1] - a[1])
    .map(([client, amount]) => row(`거래처: ${client}`, amount))
    .join("");

  $("#settlementTable").innerHTML = rows.map(([label, amount]) => row(label, amount)).join("") + clientRows;
}

function row(label, amount) {
  return `<div class="settlement-row"><span>${escapeHtml(label)}</span><strong>${won.format(amount)}</strong></div>`;
}

function tripCard(trip) {
  return `
    <article class="record">
      <div>
        <div class="record-title">
          <span>${escapeHtml(trip.origin)} → ${escapeHtml(trip.destination)}</span>
          <span class="badge ${trip.paid ? "paid" : "unpaid"}">${trip.paid ? "입금 완료" : "미입금"}</span>
        </div>
        <div class="record-meta">${trip.date} · ${escapeHtml(trip.client || "거래처 미입력")} · ${escapeHtml(trip.cargo || "품목 없음")}</div>
        ${trip.memo ? `<div class="record-note">${escapeHtml(trip.memo)}</div>` : ""}
        <div class="record-actions">
          <button type="button" data-edit-trip="${trip.id}">수정</button>
          <button type="button" data-delete-trip="${trip.id}">삭제</button>
        </div>
      </div>
      <div class="record-amount">${won.format(trip.fare || 0)}</div>
    </article>
  `;
}

function expenseCard(expense) {
  return `
    <article class="record">
      <div>
        <div class="record-title">
          <span>${escapeHtml(expense.type)}</span>
          <span class="badge expense">지출</span>
        </div>
        <div class="record-meta">${expense.date} · ${escapeHtml(expense.paymentMethod || "결제 수단 미입력")}</div>
        ${expense.memo ? `<div class="record-note">${escapeHtml(expense.memo)}</div>` : ""}
        <div class="record-actions">
          <button type="button" data-edit-expense="${expense.id}">수정</button>
          <button type="button" data-delete-expense="${expense.id}">삭제</button>
        </div>
      </div>
      <div class="record-amount">${won.format(expense.amount || 0)}</div>
    </article>
  `;
}

function escapeHtml(value) {
  return String(value)
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function openTripDialog(trip = null) {
  $("#tripDialogTitle").textContent = trip ? "운행 수정" : "운행 추가";
  $("#tripId").value = trip?.id || "";
  $("#tripDate").value = trip?.date || today();
  $("#origin").value = trip?.origin || "";
  $("#destination").value = trip?.destination || "";
  $("#client").value = trip?.client || "";
  $("#cargo").value = trip?.cargo || "";
  $("#fare").value = trip?.fare || "";
  $("#fee").value = trip?.fee || "";
  $("#paid").checked = Boolean(trip?.paid);
  $("#tripMemo").value = trip?.memo || "";
  $("#tripDialog").showModal();
}

function openExpenseDialog(expense = null) {
  $("#expenseDialogTitle").textContent = expense ? "지출 수정" : "지출 추가";
  $("#expenseId").value = expense?.id || "";
  $("#expenseDate").value = expense?.date || today();
  $("#expenseType").value = expense?.type || expenseTypes[0];
  $("#expenseAmount").value = expense?.amount || "";
  $("#paymentMethod").value = expense?.paymentMethod || "";
  $("#expenseMemo").value = expense?.memo || "";
  $("#expenseDialog").showModal();
}

function today() {
  return new Date().toISOString().slice(0, 10);
}

function bindEvents() {
  $("#monthInput").value = state.month;
  $("#monthInput").addEventListener("change", (event) => {
    state.month = event.target.value || state.month;
    render();
  });

  document.querySelectorAll(".tab").forEach((button) => {
    button.addEventListener("click", () => {
      document.querySelectorAll(".tab, .panel").forEach((item) => item.classList.remove("is-active"));
      button.classList.add("is-active");
      $(`#${button.dataset.tab}`).classList.add("is-active");
    });
  });

  document.querySelectorAll("[data-open='trip']").forEach((button) => {
    button.addEventListener("click", () => openTripDialog());
  });
  document.querySelectorAll("[data-open='expense']").forEach((button) => {
    button.addEventListener("click", () => openExpenseDialog());
  });

  $("[data-close='trip']").addEventListener("click", () => $("#tripDialog").close());
  $("[data-close='expense']").addEventListener("click", () => $("#expenseDialog").close());

  $("#tripSearch").addEventListener("input", (event) => {
    state.tripSearch = event.target.value;
    renderTrips();
  });
  $("#paymentFilter").addEventListener("change", (event) => {
    state.paymentFilter = event.target.value;
    renderTrips();
  });
  $("#expenseFilter").addEventListener("change", (event) => {
    state.expenseFilter = event.target.value;
    renderExpenses();
  });

  $("#tripForm").addEventListener("submit", saveTrip);
  $("#expenseForm").addEventListener("submit", saveExpense);
  $("#exportCsv").addEventListener("click", exportCsv);

  document.body.addEventListener("click", handleRecordAction);
}

function saveTrip(event) {
  event.preventDefault();
  const id = $("#tripId").value || uid();
  const trip = {
    id,
    date: $("#tripDate").value,
    origin: $("#origin").value.trim(),
    destination: $("#destination").value.trim(),
    client: $("#client").value.trim(),
    cargo: $("#cargo").value.trim(),
    fare: Number($("#fare").value || 0),
    fee: Number($("#fee").value || 0),
    paid: $("#paid").checked,
    memo: $("#tripMemo").value.trim(),
  };

  state.trips = state.trips.some((item) => item.id === id)
    ? state.trips.map((item) => (item.id === id ? trip : item))
    : [...state.trips, trip];
  save();
  $("#tripDialog").close();
  render();
}

function saveExpense(event) {
  event.preventDefault();
  const id = $("#expenseId").value || uid();
  const expense = {
    id,
    date: $("#expenseDate").value,
    type: $("#expenseType").value,
    amount: Number($("#expenseAmount").value || 0),
    paymentMethod: $("#paymentMethod").value.trim(),
    memo: $("#expenseMemo").value.trim(),
  };

  state.expenses = state.expenses.some((item) => item.id === id)
    ? state.expenses.map((item) => (item.id === id ? expense : item))
    : [...state.expenses, expense];
  save();
  $("#expenseDialog").close();
  render();
}

function handleRecordAction(event) {
  const editTripId = event.target.dataset.editTrip;
  const deleteTripId = event.target.dataset.deleteTrip;
  const editExpenseId = event.target.dataset.editExpense;
  const deleteExpenseId = event.target.dataset.deleteExpense;

  if (editTripId) {
    openTripDialog(state.trips.find((trip) => trip.id === editTripId));
  }
  if (deleteTripId && confirm("이 운행 기록을 삭제할까요?")) {
    state.trips = state.trips.filter((trip) => trip.id !== deleteTripId);
    save();
    render();
  }
  if (editExpenseId) {
    openExpenseDialog(state.expenses.find((expense) => expense.id === editExpenseId));
  }
  if (deleteExpenseId && confirm("이 지출 기록을 삭제할까요?")) {
    state.expenses = state.expenses.filter((expense) => expense.id !== deleteExpenseId);
    save();
    render();
  }
}

function exportCsv() {
  const lines = [
    ["구분", "날짜", "거래처/종류", "출발지", "도착지", "운임/금액", "수수료", "입금", "메모"],
    ...selectedTrips().map((trip) => [
      "운행",
      trip.date,
      trip.client,
      trip.origin,
      trip.destination,
      trip.fare,
      trip.fee,
      trip.paid ? "완료" : "미입금",
      trip.memo,
    ]),
    ...selectedExpenses().map((expense) => [
      "지출",
      expense.date,
      expense.type,
      "",
      "",
      expense.amount,
      "",
      "",
      expense.memo,
    ]),
  ];
  const csv = lines.map((line) => line.map(csvCell).join(",")).join("\n");
  const blob = new Blob([`\uFEFF${csv}`], { type: "text/csv;charset=utf-8" });
  const url = URL.createObjectURL(blob);
  const link = document.createElement("a");
  link.href = url;
  link.download = `화물정산-${state.month}.csv`;
  link.click();
  URL.revokeObjectURL(url);
}

function csvCell(value) {
  return `"${String(value ?? "").replaceAll('"', '""')}"`;
}

function seedOptions() {
  const options = expenseTypes.map((type) => `<option value="${type}">${type}</option>`).join("");
  $("#expenseType").innerHTML = options;
  $("#expenseFilter").innerHTML += expenseTypes.map((type) => `<option value="${type}">${type}</option>`).join("");
}

if ("serviceWorker" in navigator && location.protocol !== "file:") {
  navigator.serviceWorker.register("service-worker.js");
}

seedOptions();
bindEvents();
render();

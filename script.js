// ===== MoneyMate JS =====

// Get stored transactions or empty array
let transactions = JSON.parse(localStorage.getItem('moneymate_txns') || '[]');
let chart;

// Shortcut to select elements
const $ = s => document.querySelector(s);

// Grab elements from HTML
const tableBody = $('#tableBody');
const totalIncomeEl = $('#totalIncome');
const totalExpenseEl = $('#totalExpense');
const balanceEl = $('#balance');
const pieCanvas = $('#pie');

const addBtn = $('#addBtn');
const clearAllBtn = $('#clearAll');
const themeToggle = $('#themeToggle');

const descEl = $('#desc');
const amtEl = $('#amt');
const dateEl = $('#date');
const catEl = $('#category');
const typeEl = $('#type');

const filterTypeEl = $('#filterType');
const filterTextEl = $('#filterText');

// ===== Initialize App =====
function init() {
  dateEl.valueAsDate = new Date(); // default to today
  if(localStorage.getItem('moneymate_theme') === 'dark') {
    document.documentElement.classList.add('dark');
  }

  render();

  addBtn.addEventListener('click', addTransaction);
  clearAllBtn.addEventListener('click', clearAll);
  filterTypeEl.addEventListener('change', render);
  filterTextEl.addEventListener('input', render);
  themeToggle.addEventListener('click', toggleTheme);
}

// ===== Add Transaction =====
function addTransaction() {
  const desc = descEl.value.trim();
  const amount = parseFloat(amtEl.value);
  const date = dateEl.value;
  const category = catEl.value;
  const type = typeEl.value;

  if(!desc){ alert('Please enter description'); return; }
  if(!amount || amount <= 0){ alert('Please enter a valid amount'); return; }
  if(!date){ alert('Please select a date'); return; }

  const txn = { id: Date.now(), desc, amount, date, category, type };
  transactions.push(txn);
  saveData();
  clearForm();
  render();
}

// ===== Delete Transaction =====
function deleteTransaction(id) {
  transactions = transactions.filter(t => t.id !== id);
  saveData();
  render();
}

// ===== Clear All Transactions =====
function clearAll() {
  if(!transactions.length) { alert('Nothing to clear'); return; }
  if(confirm('Delete all transactions?')) {
    transactions = [];
    saveData();
    render();
  }
}

// ===== Toggle Theme =====
function toggleTheme() {
  document.documentElement.classList.toggle('dark');
  const isDark = document.documentElement.classList.contains('dark');
  localStorage.setItem('moneymate_theme', isDark ? 'dark' : 'light');
}

// ===== Render =====
function render() {
  const filtered = transactions.filter(t => {
    const typeOk = filterTypeEl.value === 'all' || t.type === filterTypeEl.value;
    const textOk = !filterTextEl.value || t.desc.toLowerCase().includes(filterTextEl.value.toLowerCase());
    return typeOk && textOk;
  });

  renderTable(filtered);
  renderTotals(filtered);
  renderChart(filtered);
}

// ===== Render Table =====
function renderTable(list) {
  tableBody.innerHTML = '';
  if(list.length === 0) {
    tableBody.innerHTML = `<tr><td colspan="6" style="text-align:center;color:gray">No transactions</td></tr>`;
    return;
  }

  list.forEach(t => {
    const tr = document.createElement('tr');
    tr.innerHTML = `
      <td>${t.desc}</td>
      <td>${t.category}</td>
      <td>${t.date.split('-').reverse().join('/')}</td>
      <td class="${t.type === 'income' ? 'good' : 'bad'}">${t.type}</td>
      <td>${t.amount.toFixed(2)}</td>
      <td><button class="action" data-id="${t.id}">🗑️ Delete</button></td>
    `;
    tableBody.appendChild(tr);
  });

  // Add delete event
  tableBody.querySelectorAll('.action').forEach(btn => {
    btn.addEventListener('click', e => deleteTransaction(Number(e.dataset.id)));
  });
}

// ===== Render Totals =====
function renderTotals(list) {
  const income = list.filter(t => t.type === 'income').reduce((sum, t) => sum + t.amount, 0);
  const expense = list.filter(t => t.type === 'expense').reduce((sum, t) => sum + t.amount, 0);
  const balance = income - expense;

  totalIncomeEl.textContent = '₹' + income.toFixed(2);
  totalExpenseEl.textContent = '₹' + expense.toFixed(2);
  balanceEl.textContent = '₹' + balance.toFixed(2);
}

// ===== Render Pie Chart =====
function renderChart(list) {
  const income = list.filter(t => t.type === 'income').reduce((sum,t)=>sum+t.amount,0);
  const expense = list.filter(t => t.type === 'expense').reduce((sum,t)=>sum+t.amount,0);

  if(chart) chart.destroy();

  chart = new Chart(pieCanvas, {
    type: 'pie',
    data: { labels:['Income','Expense'], datasets:[{ data:[income,expense] }] }
  });
}

// ===== Save Data =====
function saveData() {
  localStorage.setItem('moneymate_txns', JSON.stringify(transactions));
}

// ===== Clear Form =====
function clearForm() {
  descEl.value = '';
  amtEl.value = '';
}

// ===== Start App =====
init();

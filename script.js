const toRegister = document.querySelector(".to-register");
const toLogin = document.querySelector(".to-login");
const login = document.querySelector(".login");
const register = document.querySelector(".register");
const userAuth = document.querySelector(".user-auth");

// Login and Register page elements
let loginForm = document.querySelector("#login-form");
let registerForm = document.querySelector("#register-form");

// Tracker and Logout page elements

let tracker = document.querySelector(".tracker");
let logoutBtn = document.querySelector("#logout-btn");
const usernameDisplay = document.querySelector("#username-display");
let transactionForm = document.querySelector(".transaction-form");
const addTransactionBtn = document.getElementById("add-transaction-btn");

// Transaction form elements
let transactionFormData = document.getElementById("transaction-form-data");
const currentBalance = document.getElementById("current-balance");
const totalIncome = document.getElementById("total-income");
const totalExpense = document.getElementById("total-expense");
const totalTransactions = document.getElementById("total-transactions");

// Get users data from local storage
const usersData = JSON.parse(localStorage.getItem("users")) || [];
const userLoggedIn = JSON.parse(localStorage.getItem("loggedInUser")) || [];
const transactionsData = JSON.parse(localStorage.getItem("transactions")) || [];

toRegister.addEventListener("click", () => {
  login.style.display = "none";
  register.style.display = "flex";
});

toLogin.addEventListener("click", () => {
  register.style.display = "none";

  login.style.display = "flex";
});

// Check if user is logged in
if (userLoggedIn.username) {
  userAuth.style.display = "none";
  tracker.style.display = "flex";
  usernameDisplay.textContent = userLoggedIn.username;
}

// Logout button click event
logoutBtn.addEventListener("click", () => {
  localStorage.removeItem("loggedInUser");
  tracker.style.display = "none";
  userAuth.style.display = "flex";
});

const updateDashboard = () => {
  const userTransactions = transactionsData.filter(
    (transaction) => transaction.username === userLoggedIn.username,
  );

  const incomeTransactions = userTransactions.filter(
    (transaction) => transaction.type === "income",
  );
  const expenseTransactions = userTransactions.filter(
    (transaction) => transaction.type === "expense",
  );

  // Calculate totals
  const totalIncomeValue = incomeTransactions.reduce(
    (sum, transaction) => sum + transaction.amount,
    0,
  );
  const totalExpenseValue = expenseTransactions.reduce(
    (sum, transaction) => sum + transaction.amount,
    0,
  );
  const currentBalanceValue = totalIncomeValue - totalExpenseValue;
  const totalTransactionsValue = userTransactions.length;

  // Update the dashboard
  currentBalance.textContent = `$${currentBalanceValue.toFixed(2)}`;
  totalIncome.textContent = `$${totalIncomeValue.toFixed(2)}`;
  totalExpense.textContent = `$${totalExpenseValue.toFixed(2)}`;
  totalTransactions.textContent = totalTransactionsValue;
};

// Graph chart for cash flow analysis
let cashChart = null;

const updateChart = () => {
  const userTransactions = transactionsData.filter(
    (transaction) => transaction.username === userLoggedIn.username,
  );

  const income = userTransactions
    .filter((transaction) => transaction.type === "income")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const expenses = userTransactions
    .filter((transaction) => transaction.type === "expense")
    .reduce((sum, transaction) => sum + transaction.amount, 0);

  const ctx = document.getElementById("cashChart");

  if (cashChart) {
    cashChart.destroy();
  }

  cashChart = new Chart(ctx, {
    type: "bar",

    data: {
      labels: ["Income vs Expense"],

      datasets: [
        {
          label: "Income",
          data: [income],
          backgroundColor: "#166534",
        },
        {
          label: "Expense",
          data: [expenses],
          backgroundColor: "#991b1b",
        },
      ],
    },

    options: {
      responsive: true,
      maintainAspectRatio: false,
    },
  });
};

updateChart();
updateDashboard();

// Login form submission
loginForm.addEventListener("submit", (e) => {
  e.preventDefault();

  let username = e.target[0].value;
  let password = e.target[1].value;

  if (username.trim() === "" || password.trim() === "") {
    alert("Please fill in all fields");
    return;
  }

  const user = usersData.find(
    (user) => user.username === username && user.password === password,
  );

  if (user) {
    alert("Login successful");
  } else {
    alert("Invalid username or password");
  }

  if (user) {
    localStorage.setItem("loggedInUser", JSON.stringify(user));
  }

  loginForm.reset();

  userAuth.style.display = "none";
  tracker.style.display = "flex";
  usernameDisplay.textContent = user.username;
});

// Register form submission
registerForm.addEventListener("submit", (e) => {
  e.preventDefault();
  let username = e.target[0].value;
  let password = e.target[1].value;

  if (username.trim() === "" || password.trim() === "") {
    alert("Please fill in all fields");
    return;
  }

  let user = {
    username: username,
    password: password,
  };

  usersData.push(user);
  localStorage.setItem("users", JSON.stringify(usersData));

  alert("Registration successful");

  register.style.display = "none";
  login.style.display = "flex";
});

addTransactionBtn.addEventListener("click", () => {
  transactionForm.style.display = "flex";
});

// Add transaction form submission

transactionFormData.addEventListener("submit", (e) => {
  e.preventDefault();

  let transactionType = e.target[0].value;
  let transactionDescription = e.target[1].value;
  let transactionAmount = parseFloat(e.target[2].value);
  let transactionDate = e.target[3].value;
  let transactionCategory = e.target[4].value;

  if (
    transactionType.trim() === "" ||
    transactionDescription.trim() === "" ||
    isNaN(transactionAmount) ||
    transactionDate.trim() === "" ||
    transactionCategory.trim() === ""
  ) {
    alert("Please fill in all fields");
    return;
  }

  let transaction = {
    type: transactionType,
    description: transactionDescription,
    amount: transactionAmount,
    date: transactionDate,
    category: transactionCategory,
    username: userLoggedIn.username,
  };

  transactionsData.push(transaction);
  localStorage.setItem("transactions", JSON.stringify(transactionsData));

  transactionFormData.reset();

  transactionForm.style.display = "none";

  updateDashboard();
  updateChart();
  alert("Transaction added successfully");
});

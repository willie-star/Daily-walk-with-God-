
// ======================================
// DAILY WALK WITH GOD
// SECURE ADMIN LOGIN
// ======================================

// SUPABASE SETTINGS
const SUPABASE_URL =
  "https://wjwapidkmwjzcttkhzwc.supabase.co";

const SUPABASE_KEY =
  "sb_publishable_T-lqC_gD33ZGqk0aLzAxrA_Iy4v7low";

// YOUR DAD'S AUTH USER ID
const DAD_USER_ID =
  "5a280746-f624-47cd-95ca-6946facb27b8";

// ======================================
// CHECK SUPABASE LIBRARY
// ======================================

const statusText = document.getElementById("status");

if (!window.supabase) {
  statusText.textContent =
    "Supabase failed to load. Check your internet connection.";
  throw new Error("Supabase library not found.");
}

// CREATE CONNECTION
const db = window.supabase.createClient(
  SUPABASE_URL,
  SUPABASE_KEY
);

// ======================================
// GET HTML ELEMENTS
// ======================================

const loginSection = document.getElementById("login");
const dashboardSection = document.getElementById("dashboard");

const loginForm = document.getElementById("loginForm");
const emailInput = document.getElementById("email");
const passwordInput = document.getElementById("password");

const loginButton = document.getElementById("loginButton");
const logoutButton = document.getElementById("logoutButton");

// ======================================
// DISPLAY LOGIN
// ======================================

function showLogin() {
  loginSection.style.display = "block";
  dashboardSection.style.display = "none";
}

// ======================================
// DISPLAY DASHBOARD
// ======================================

function showDashboard() {
  loginSection.style.display = "none";
  dashboardSection.style.display = "block";
}

// ======================================
// VERIFY ADMIN USER
// ======================================

async function verifyAdmin(user) {

  if (!user || user.id !== DAD_USER_ID) {

    await db.auth.signOut();

    showLogin();

    statusText.textContent =
      "Access denied. Only the administrator can enter.";

    return false;
  }

  return true;
}

// ======================================
// CHECK EXISTING SESSION
// ======================================

async function checkAdmin() {

  statusText.textContent = "Checking administrator session...";

  try {

    const { data, error } = await db.auth.getSession();

    if (error) {
      throw error;
    }

    if (!data.session) {
      showLogin();
      statusText.textContent = "Please log in.";
      return;
    }

    const allowed = await verifyAdmin(data.session.user);

    if (allowed) {
      showDashboard();
      statusText.textContent = "Administrator connected.";
    }

  } catch (error) {

    showLogin();

    statusText.textContent =
      "Session error: " + error.message;

  }
}

// ======================================
// LOGIN
// ======================================

loginForm.addEventListener("submit", async function(event) {

  event.preventDefault();

  const email = emailInput.value.trim();
  const password = passwordInput.value;

  if (!email || !password) {
    statusText.textContent =
      "Enter your email and password.";
    return;
  }

  loginButton.disabled = true;
  loginButton.textContent = "Please wait...";

  statusText.textContent = "Connecting to Supabase...";

  try {

    const { data, error } = await db.auth.signInWithPassword({
      email: email,
      password: password
    });

    if (error) {
      throw error;
    }

    if (!data.user) {
      throw new Error("No user account was returned.");
    }

    const allowed = await verifyAdmin(data.user);

    if (!allowed) {
      return;
    }

    passwordInput.value = "";

    statusText.textContent = "Login successful!";

    showDashboard();

  } catch (error) {

    statusText.textContent =
      "Login failed: " + error.message;

    showLogin();

  } finally {

    loginButton.disabled = false;
    loginButton.textContent = "Login to Dashboard";

  }

});

// ======================================
// LOGOUT
// ======================================

logoutButton.addEventListener("click", async function() {

  logoutButton.disabled = true;

  try {

    const { error } = await db.auth.signOut();

    if (error) {
      throw error;
    }

    passwordInput.value = "";

    showLogin();

    statusText.textContent =
      "You have logged out successfully.";

  } catch (error) {

    statusText.textContent =
      "Logout error: " + error.message;

  } finally {

    logoutButton.disabled = false;

  }

});

// ======================================
// START ADMIN SYSTEM
// ======================================

checkAdmin();

console.log("Daily Walk With God Admin Ready");

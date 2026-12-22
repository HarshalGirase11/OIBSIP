
const registerSection = document.getElementById("registerSection");
const loginSection = document.getElementById("loginSection");
const dashboardSection = document.getElementById("dashboardSection");

const registerForm = document.getElementById("registerForm");
const loginForm = document.getElementById("loginForm");

const registerMessage = document.getElementById("registerMessage");
const loginMessage = document.getElementById("loginMessage");

const welcomeMessage = document.getElementById("welcomeMessage");

const showLogin = document.getElementById("showLogin");
const showRegister = document.getElementById("showRegister");
const logoutBtn = document.getElementById("logoutBtn");

const STORAGE_KEY = "oibsipUsers";
const SESSION_KEY = "oibsipCurrentUser";

// Get registered users
function getUsers() {
    try {
        const users = JSON.parse(localStorage.getItem(STORAGE_KEY));
        return Array.isArray(users) ? users : [];
    } catch {
        return [];
    }
}

// Save users
function saveUsers(users) {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(users));
}

// SHA-256 password hashing
async function hashPassword(password) {
    const encoder = new TextEncoder();
    const data = encoder.encode(password);

    const hashBuffer = await crypto.subtle.digest("SHA-256", data);

    const hashArray = Array.from(new Uint8Array(hashBuffer));

    return hashArray
        .map(byte => byte.toString(16).padStart(2, "0"))
        .join("");
}

// Display message
function showMessage(element, message, color) {
    element.textContent = message;
    element.style.color = color;
}

// Switch to Login
showLogin.addEventListener("click", function(event) {
    event.preventDefault();

    registerSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    showMessage(registerMessage, "", "green");
});

// Switch to Register
showRegister.addEventListener("click", function(event) {
    event.preventDefault();

    loginSection.classList.add("hidden");
    registerSection.classList.remove("hidden");

    showMessage(loginMessage, "", "red");
});

// Registration
registerForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const name = document.getElementById("registerName").value.trim();
    const email = document.getElementById("registerEmail").value.trim().toLowerCase();
    const password = document.getElementById("registerPassword").value;

    if (!name || !email || !password) {
        showMessage(registerMessage, "Please fill all fields.", "red");
        return;
    }

    if (password.length < 8 || !/\d/.test(password)) {
        showMessage(
            registerMessage,
            "Password must contain at least 8 characters and one number.",
            "red"
        );
        return;
    }

    const users = getUsers();

    const existingUser = users.find(user => user.email === email);

    if (existingUser) {
        showMessage(registerMessage, "Email already registered!", "red");
        return;
    }

    try {
        const hashedPassword = await hashPassword(password);

        users.push({
            name: name,
            email: email,
            password: hashedPassword
        });

        saveUsers(users);

        showMessage(
            registerMessage,
            "Registration successful! Please login.",
            "green"
        );

        registerForm.reset();

        setTimeout(() => {
            registerSection.classList.add("hidden");
            loginSection.classList.remove("hidden");
        }, 1200);

    } catch (error) {
        showMessage(
            registerMessage,
            "Password hashing failed. Use a modern browser.",
            "red"
        );
    }
});

// Login
loginForm.addEventListener("submit", async function(event) {
    event.preventDefault();

    const email = document.getElementById("loginEmail").value.trim().toLowerCase();
    const password = document.getElementById("loginPassword").value;

    const users = getUsers();

    const user = users.find(item => item.email === email);

    if (!user) {
        showMessage(loginMessage, "User not found. Please register.", "red");
        return;
    }

    try {
        const hashedPassword = await hashPassword(password);

        if (hashedPassword !== user.password) {
            showMessage(loginMessage, "Incorrect password!", "red");
            return;
        }

        sessionStorage.setItem(SESSION_KEY, user.email);

        loginForm.reset();

        showDashboard(user);

    } catch (error) {
        showMessage(loginMessage, "Login failed. Please try again.", "red");
    }
});

// Show Dashboard
function showDashboard(user) {
    registerSection.classList.add("hidden");
    loginSection.classList.add("hidden");
    dashboardSection.classList.remove("hidden");

    welcomeMessage.textContent = "Welcome, " + user.name + "!";
}

// Logout
logoutBtn.addEventListener("click", function() {
    sessionStorage.removeItem(SESSION_KEY);

    dashboardSection.classList.add("hidden");
    loginSection.classList.remove("hidden");

    showMessage(loginMessage, "You have logged out successfully.", "green");
});

// Restore session after page refresh
function restoreSession() {
    const currentEmail = sessionStorage.getItem(SESSION_KEY);

    if (!currentEmail) return;

    const user = getUsers().find(item => item.email === currentEmail);

    if (user) {
        showDashboard(user);
    } else {
        sessionStorage.removeItem(SESSION_KEY);
    }
}

restoreSession();

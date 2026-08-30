const usersStorageKey = "cgpaUsers";

function getUsers() {
    try {
        return JSON.parse(localStorage.getItem(usersStorageKey) || "[]");
    } catch (error) {
        return [];
    }
}

function showMessage(messageElement, message, isError) {
    if (!messageElement) return;
    messageElement.textContent = message;
    messageElement.style.display = "block";
    messageElement.style.color = isError ? "red" : "green";
}

const welcomeMessage = document.getElementById("welcomeMessage");
const currentStudent = localStorage.getItem("cgpaCurrentStudent");

if (welcomeMessage && currentStudent) {
    welcomeMessage.textContent = `Welcome, ${currentStudent}!`;
    welcomeMessage.hidden = false;
}

const logoutButton = document.getElementById("logoutButton");

if (logoutButton) {
    logoutButton.hidden = false;
    logoutButton.addEventListener("click", function () {
        if (!currentStudent) {
            window.alert("No account is currently logged in. Please log in before trying to log out.");
            return;
        }

        const confirmLogout = window.confirm("Are you sure you want to log out?");

        if (!confirmLogout) {
            return;
        }

        localStorage.removeItem("cgpaCurrentStudent");
        window.location.href = "login.html";
    });
}

const registrationForm = document.getElementById("registerForm");

if (registrationForm) {
    registrationForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("name").value.trim();
        const email = document.getElementById("email").value.trim();
        const password = document.getElementById("password").value;
        const errorMessages = document.getElementById("errorMessages");

        if (!name || !email || !password) {
            showMessage(errorMessages, "Please fill in all fields.", true);
            return;
        }

        try {
            const response = await fetch("/api/register", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, email, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Registration failed.");
            }

            showMessage(errorMessages, data.message || "Registration successful. You can now log in.", false);
            registrationForm.reset();
            localStorage.setItem(usersStorageKey, JSON.stringify(getUsers().concat({ name, email, password })));
        } catch (error) {
            showMessage(errorMessages, error.message || "Registration failed.", true);
        }
    });
}

const loginForm = document.getElementById("loginForm");

if (loginForm) {
    loginForm.addEventListener("submit", async function (event) {
        event.preventDefault();

        const name = document.getElementById("collegeId").value.trim();
        const password = document.getElementById("password").value;
        const errorMessages = document.getElementById("errorMessages");

        try {
            const response = await fetch("/api/login", {
                method: "POST",
                headers: {
                    "Content-Type": "application/json"
                },
                body: JSON.stringify({ name, password })
            });

            const data = await response.json();

            if (!response.ok) {
                throw new Error(data.message || "Invalid name or password.");
            }

            localStorage.setItem("cgpaCurrentStudent", data.user.name);
            window.location.href = "home.html";
        } catch (error) {
            showMessage(errorMessages, error.message || "Login failed.", true);
        }
    });
}

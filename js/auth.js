const passwordToggles = document.querySelectorAll(".toggle-password");

passwordToggles.forEach(function(button) {

    button.addEventListener("click", function() {

        const inputId = button.dataset.target;
        const passwordInput = document.getElementById(inputId);

        if (passwordInput.type === "password") {
            passwordInput.type = "text";
            button.textContent = "Hide";
        } else {
            passwordInput.type = "password";
            button.textContent = "Show";
        }

    });

});

const signupForm = document.getElementById("signup-form");

if (signupForm) {

    signupForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const fullname = document.getElementById("fullname").value.trim();
        const email = document.getElementById("signup-email").value.trim();
        const password = document.getElementById("signup-password").value;
        const confirmPassword = document.getElementById("confirm-password").value;

        const message = document.getElementById("signup-message");

        // Check full name
        if (fullname === "") {
            message.textContent = "Please enter your full name.";
            message.className = "form-message error";
            return;
        }

        // Check email
        if (!email.includes("@") || !email.includes(".")) {
            message.textContent = "Please enter a valid email address.";
            message.className = "form-message error";
            return;
        }

        // Check password length
        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            message.className = "form-message error";
            return;
        }

        // Check password match
        if (password !== confirmPassword) {
            message.textContent = "Passwords do not match.";
            message.className = "form-message error";
            return;
        }

        // Send signup data to backend
        fetch("http://127.0.0.1:3000/api/signup", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                fullname: fullname,
                email: email,
                password: password,
                confirmPassword: confirmPassword
            })
        })
        .then(response => response.json())
        .then(data => {

            message.textContent = data.message;

            if (data.message === "Registration successful!") {
                message.className = "form-message success";
                signupForm.reset();
            } else {
                message.className = "form-message error";
            }

        })
        .catch(error => {
            console.error("Signup error:", error);

            message.textContent = "Something went wrong. Please try again.";
            message.className = "form-message error";
        });
    });
}

// Login Form Validation
const loginForm = document.getElementById("login-form");

if (loginForm) {

    loginForm.addEventListener("submit", function(event) {

        event.preventDefault();

        const email = document.getElementById("login-email").value.trim();
        const password = document.getElementById("login-password").value;

        const message = document.getElementById("login-message");

        // Check email
        if (email === "") {
            message.textContent = "Please enter your email.";
            message.className = "form-message error";
            return;
        }

        // Validate email format
        if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(email)) {
            message.textContent = "Please enter a valid email address.";
            message.className = "form-message error";
            return;
        }

        // Check password
        if (password === "") {
            message.textContent = "Please enter your password.";
            message.className = "form-message error";
            return;
        }

        if (password.length < 8) {
            message.textContent = "Password must contain at least 8 characters.";
            message.className = "form-message error";
            return;
        }

        // Send login data to backend
        fetch("http://127.0.0.1:3000/api/login", {
            method: "POST",
            headers: {
                "Content-Type": "application/json"
            },
            body: JSON.stringify({
                email: email,
                password: password
            })
        })
        .then(response => response.json())
        .then(data => {

            message.textContent = data.message;

            if (data.message === "Login successful!") {
                message.className = "form-message success";
                loginForm.reset();
            } else {
                message.className = "form-message error";
            }

        })
        .catch(error => {
            console.error("Login error:", error);

            message.textContent = "Something went wrong. Please try again.";
            message.className = "form-message error";
        });
    });

}                    
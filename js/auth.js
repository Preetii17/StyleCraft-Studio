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
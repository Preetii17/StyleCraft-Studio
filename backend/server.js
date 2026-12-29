const express = require("express");
const db = require("./db");

const app = express();

const PORT = 3000;

app.use(express.json());

// Sign Up API
app.post("/api/signup", (req, res) => {

    console.log("Signup API was called!");

    const { fullname, email, password, confirmPassword } = req.body;

    res.json({
        message: "Sign Up API received your request!",
        fullname: fullname,
        email: email
    });

});

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to StyleCraft Studio Backend!");
});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
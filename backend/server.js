const express = require("express");
const cors = require("cors");
const db = require("./db");
const bcrypt = require("bcrypt");
const jwt = require("jsonwebtoken");

const app = express();

app.use(cors({
    origin: "http://127.0.0.1:5500",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

const PORT = 3000;
// JWT Authentication Middleware
function authenticateToken(req, res, next) {

    const authHeader = req.headers["authorization"];

    const token = authHeader && authHeader.split(" ")[1];

    if (!token) {
        return res.status(401).json({
            message: "Access denied. No token provided!"
        });
    }

    jwt.verify(token, process.env.JWT_SECRET, (err, user) => {

        if (err) {
            return res.status(403).json({
                message: "Invalid or expired token!"
            });
        }

        req.user = user;

        next();
    });
}

// Sign Up API
app.post("/api/signup", (req, res) => {

    console.log("Signup API was called!");

    const { fullname, email, password, confirmPassword } = req.body;

    if (!fullname || !email || !password || !confirmPassword) {
    return res.status(400).json({
        message: "All fields are required!"
    });
    }

    const emailPattern = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

    if (!emailPattern.test(email)) {
        return res.status(400).json({
            message: "Please enter a valid email address!"
        });
    }

    // Password length validation
    if (password.length < 8) {
        return res.status(400).json({
            message: "Password must be at least 8 characters long!"
        });
    }

    // Confirm password validation
    if (password !== confirmPassword) {
        return res.status(400).json({
            message: "Passwords do not match!"
        });
    }

   // Check if email already exists
    db.query(
        "SELECT id FROM users WHERE email = ?",
        [email],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error!"
                });
            }

            if (results.length > 0) {
                return res.status(409).json({
                    message: "Email already registered!"
                });
            }

           // Hash the password
            bcrypt.hash(password, 10, (err, hashedPassword) => {

                if (err) {
                    return res.status(500).json({
                        message: "Password hashing failed!"
                    });
                }

                // Insert user into database
                db.query(
                    "INSERT INTO users (fullname, email, password) VALUES (?, ?, ?)",
                    [fullname, email, hashedPassword],
                    (err, result) => {

                        if (err) {
                            return res.status(500).json({
                                message: "User registration failed!"
                            });
                        }

                        return res.status(201).json({
                            message: "Registration successful!"
                        });
                    }
                );

            });
        }
    );

});

// Login API
app.post("/api/login", (req, res) => {

    const { email, password } = req.body;
    if (!email || !password) {
        return res.status(400).json({
            message: "Email and password are required!"
        });
    }

    db.query(
        "SELECT * FROM users WHERE email = ?",
        [email],
        (err, results) => {

            if (err) {
                return res.status(500).json({
                    message: "Database error!"
                });
            }
            if (results.length === 0) {
                return res.status(404).json({
                    message: "User not found!"
                });
            }
            //Get user details
            const user = results[0];
            const storedHashedPassword = user.password;
            
            bcrypt.compare(password, storedHashedPassword, (err, isMatch) => {
                if (err) {
                    return res.status(500).json({
                        message: "Password comparison failed!"
                    });
                }

                if (!isMatch) {
                    return res.status(401).json({
                        message: "Invalid password!"
                    });
                }

                // Generate JWT token
                const token = jwt.sign(
                    {
                        id: user.id,
                        email: user.email
                    },
                    process.env.JWT_SECRET,
                    {
                        expiresIn: "1h"
                    }
                );

                return res.status(200).json({
                    message: "Login successful!",
                    token: token,
                    user: {
                        id: user.id,
                        fullname: user.fullname,
                        email: user.email
                    }
                });
                
            });

        }
    );
});

// Home route
app.get("/", (req, res) => {
    res.send("Welcome to StyleCraft Studio Backend!");
});
// Protected User Profile API
app.get("/api/profile", authenticateToken, (req, res) => {

    res.status(200).json({
        message: "Welcome! You are authenticated.",
        user: req.user
    });

});

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
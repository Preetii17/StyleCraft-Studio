const express = require("express");
const cors = require("cors");
const db = require("./db");
const bcrypt = require("bcrypt");

const app = express();

app.use(cors({
    origin: "http://127.0.0.1:5500",
    methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS"],
    allowedHeaders: ["Content-Type"]
}));

app.use(express.json());

const PORT = 3000;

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

                return res.status(200).json({
                    message: "Login successful!",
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

// Start server
app.listen(PORT, () => {
    console.log(`Server is running on port ${PORT}`);
});
const express = require('express');
const jwt = require('jsonwebtoken');
let books = require("./booksdb.js");
const regd_users = express.Router();

let users = [];

const isValid = (username) => {
  // Check if username exists in users array
  return users.some(user => user.username === username);
}

const authenticatedUser = (username, password) => {
  // Check if username and password match the records
  return users.some(user => user.username === username && user.password === password);
}

// Task 7: Only registered users can login
regd_users.post("/login", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  // Check if username and password are provided
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }

  console.log("Login attempt:", username); // Debug log
  console.log("Current users:", users); // Debug log

  // Authenticate user
  if (authenticatedUser(username, password)) {
    // Generate JWT access token
    let accessToken = jwt.sign({
      data: {username: username}
    }, 'access', {expiresIn: 60 * 60}); // expires in 1 hour

    // Store access token and username in session
    req.session.authorization = {
      accessToken: accessToken,
      username: username
    };
    
    console.log("Login successful for:", username); // Debug log
    return res.status(200).json({message: "User successfully logged in"});
  } else {
    console.log("Login failed for:", username); // Debug log
    return res.status(401).json({message: "Invalid login credentials"});
  }
});

// Task 8: Add a book review
regd_users.put("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const review = req.query.review;
  const username = req.session.authorization?.username;

  // Check if user is logged in
  if (!username) {
    return res.status(401).json({message: "User not logged in"});
  }

  // Check if review is provided
  if (!review) {
    return res.status(400).json({message: "Review is required"});
  }

  // Check if book exists
  if (!books[isbn]) {
    return res.status(404).json({message: "Book not found"});
  }

  // Add or modify the review
  if (!books[isbn].reviews) {
    books[isbn].reviews = {};
  }
  
  books[isbn].reviews[username] = review;
  
  return res.status(200).json({
    message: `Review for book with ISBN ${isbn} added/updated successfully`
  });
});

// Task 9: Delete a book review
regd_users.delete("/auth/review/:isbn", (req, res) => {
  const isbn = req.params.isbn;
  const username = req.session.authorization?.username;

  // Check if user is logged in
  if (!username) {
    return res.status(401).json({message: "User not logged in"});
  }

  // Check if book exists
  if (!books[isbn]) {
    return res.status(404).json({message: "Book not found"});
  }

  // Check if reviews exist for this book
  if (!books[isbn].reviews) {
    return res.status(404).json({message: "No reviews found for this book"});
  }

  // Check if user has a review for this book
  if (!books[isbn].reviews[username]) {
    return res.status(404).json({message: "No review found for this user"});
  }

  // Delete the user's review
  delete books[isbn].reviews[username];

  return res.status(200).json({
    message: `Review for book with ISBN ${isbn} deleted successfully`
  });
});

module.exports.authenticated = regd_users;
module.exports.isValid = isValid;
module.exports.users = users;
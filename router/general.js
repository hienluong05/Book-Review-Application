const express = require('express');
const axios = require('axios'); // Add axios for async operations
let books = require("./booksdb.js");
let isValid = require("./auth_users.js").isValid;
let users = require("./auth_users.js").users;
const public_users = express.Router();

// Task 6: Register a new user
public_users.post("/register", (req, res) => {
  const username = req.body.username;
  const password = req.body.password;

  // Check if username and password are provided
  if (!username || !password) {
    return res.status(400).json({message: "Username and password are required"});
  }

  // Check if the user already exists
  if (users.find(user => user.username === username)) {
    return res.status(409).json({message: "User already exists"});
  }

  // Add the new user to the users array
  users.push({username: username, password: password});
  
  console.log("User registered:", username); // Debug log
  console.log("Current users:", users); // Debug log
  
  return res.status(200).json({message: "User successfully registered. Now you can login"});
});

// Task 1: Get the book list available in the shop (Synchronous version)
public_users.get('/', function (req, res) {
  return res.status(200).json(JSON.stringify(books, null, 2));
});

// Task 10: Get all books using async-await
public_users.get('/async', async function (req, res) {
  try {
    // Simulating async operation with Promise
    const getBooks = () => {
      return new Promise((resolve, reject) => {
        // Simulate async operation
        setTimeout(() => {
          resolve(books);
        }, 100);
      });
    };
    
    const allBooks = await getBooks();
    return res.status(200).json({
      message: "Books retrieved successfully using async-await",
      books: allBooks
    });
  } catch (error) {
    return res.status(500).json({message: "Error retrieving books", error: error.message});
  }
});

// Task 2: Get book details based on ISBN (Synchronous version)
public_users.get('/isbn/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  if (books[isbn]) {
    return res.status(200).json(books[isbn]);
  } else {
    return res.status(404).json({message: "Book not found"});
  }
});

// Task 11: Get book details based on ISBN using Promise callbacks
public_users.get('/isbn-async/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  // Create a Promise for getting book by ISBN
  const getBookByISBN = (isbn) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        if (books[isbn]) {
          resolve(books[isbn]);
        } else {
          reject(new Error("Book not found"));
        }
      }, 100);
    });
  };
  
  // Using Promise callbacks
  getBookByISBN(isbn)
    .then(book => {
      return res.status(200).json({
        message: "Book retrieved successfully using Promise callbacks",
        book: book
      });
    })
    .catch(error => {
      return res.status(404).json({message: error.message});
    });
});

// Task 3: Get book details based on author (Synchronous version)
public_users.get('/author/:author', function (req, res) {
  const author = req.params.author;
  let booksByAuthor = [];
  
  // Get all keys for the books object
  const bookKeys = Object.keys(books);
  
  // Iterate through the books array and check if author matches
  bookKeys.forEach(key => {
    if (books[key].author === author) {
      booksByAuthor.push(books[key]);
    }
  });
  
  if (booksByAuthor.length > 0) {
    return res.status(200).json(booksByAuthor);
  } else {
    return res.status(404).json({message: "No books found by this author"});
  }
});

// Task 12: Get book details based on Author using async-await
public_users.get('/author-async/:author', async function (req, res) {
  const author = req.params.author;
  
  try {
    // Simulate async operation using Promise
    const getBooksByAuthor = (author) => {
      return new Promise((resolve, reject) => {
        setTimeout(() => {
          let booksByAuthor = [];
          const bookKeys = Object.keys(books);
          
          bookKeys.forEach(key => {
            if (books[key].author === author) {
              booksByAuthor.push({
                isbn: key,
                ...books[key]
              });
            }
          });
          
          if (booksByAuthor.length > 0) {
            resolve(booksByAuthor);
          } else {
            reject(new Error("No books found by this author"));
          }
        }, 100);
      });
    };
    
    const booksByAuthor = await getBooksByAuthor(author);
    return res.status(200).json({
      message: "Books by author retrieved successfully using async-await",
      author: author,
      books: booksByAuthor
    });
  } catch (error) {
    return res.status(404).json({message: error.message});
  }
});

// Task 4: Get all books based on title (Synchronous version)
public_users.get('/title/:title', function (req, res) {
  const title = req.params.title;
  let booksByTitle = [];
  
  // Get all keys for the books object
  const bookKeys = Object.keys(books);
  
  // Iterate through the books array and check if title matches
  bookKeys.forEach(key => {
    if (books[key].title === title) {
      booksByTitle.push(books[key]);
    }
  });
  
  if (booksByTitle.length > 0) {
    return res.status(200).json(booksByTitle);
  } else {
    return res.status(404).json({message: "No books found with this title"});
  }
});

// Task 13: Get book details based on Title using Promise callbacks
public_users.get('/title-async/:title', function (req, res) {
  const title = req.params.title;
  
  // Create Promise for getting books by title
  const getBooksByTitle = (title) => {
    return new Promise((resolve, reject) => {
      setTimeout(() => {
        let booksByTitle = [];
        const bookKeys = Object.keys(books);
        
        bookKeys.forEach(key => {
          if (books[key].title.toLowerCase().includes(title.toLowerCase())) {
            booksByTitle.push({
              isbn: key,
              ...books[key]
            });
          }
        });
        
        if (booksByTitle.length > 0) {
          resolve(booksByTitle);
        } else {
          reject(new Error("No books found with this title"));
        }
      }, 100);
    });
  };
  
  // Using Promise with .then() and .catch()
  getBooksByTitle(title)
    .then(books => {
      return res.status(200).json({
        message: "Books by title retrieved successfully using Promise callbacks",
        title: title,
        books: books
      });
    })
    .catch(error => {
      return res.status(404).json({message: error.message});
    });
});

// Task 5: Get book review (keeping original)
public_users.get('/review/:isbn', function (req, res) {
  const isbn = req.params.isbn;
  
  if (books[isbn]) {
    const reviews = books[isbn].reviews;
    return res.status(200).json(reviews);
  } else {
    return res.status(404).json({message: "Book not found"});
  }
});

module.exports.general = public_users;
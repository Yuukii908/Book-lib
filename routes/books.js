
import express from "express";
import db from "../config/db.js";

import axios from "axios";

const router = express.Router();

// Menampilkan halaman Add Book
router.get("/new", (req, res) => {
    res.render("add-book", {
        title: "Add Book"
    });
});

router.get("/search/:isbn", async (req, res) => {
    try {
        const { isbn } = req.params;

        console.log("Searching ISBN:", isbn);

        const response = await axios.get(
            `https://openlibrary.org/isbn/${isbn}.json`,
            {
                timeout: 15000,
                headers: {
                    "User-Agent": "BOOKNOTES/1.0 (booknotes-app)"
                }
            }
        );

        const bookData = response.data;

        let authorName = "Unknown Author";

        if (bookData.authors?.length > 0) {
            const authorKey = bookData.authors[0].key;

            const authorResponse = await axios.get(
                `https://openlibrary.org${authorKey}.json`,
                {
                    timeout: 15000,
                    headers: {
                        "User-Agent": "BOOKNOTES/1.0 (booknotes-app)"
                    }
                }
            );

            authorName = authorResponse.data.name;
        }

        res.json({
            title: bookData.title || "",
            author: authorName,
            isbn,
            coverId: bookData.covers?.[0] || null
        });

    } catch (error) {
        console.error("OPEN LIBRARY ERROR:");
        console.error(error.response?.status);
        console.error(error.message);

        res.status(500).json({
            message: "Unable to retrieve book information."
        });
    }
});

// Menyimpan buku ke database
router.post("/", async (req, res) => {
    try {
        const {
            title,
            author,
            isbn,
            rating,
            review,
            date_read
        } = req.body;

        await db.query(
            `INSERT INTO books
      (title, author, isbn, rating, review, date_read)
      VALUES ($1, $2, $3, $4, $5, $6)`,
            [
                title,
                author || null,
                isbn || null,
                rating || null,
                review || null,
                date_read || null
            ]
        );

        res.redirect("/");
    } catch (error) {
        console.error("Error adding book:", error.message);
        res.status(500).send("Unable to save book.");
    }
});

router.get("/search", async (req, res) => {
    try {
        const { isbn } = req.params;

        const response = await axios.get(
            'https://openlibrary.org/isbn/${isbn}.json'
        );

        const bookData = response.data;

        let authorName = "Unknown Author";

        if (bookData.authors && bookData.authors.length > 0) {
            const authorKey = bookData.authors[0].key;

            const authorResponse = await axios.get(
                'https://openlibrary.org${authorKey}.json'
            );

            authorName = authorResponse.data.name
        }

        res.json({
            title: bookData.title || "",
            author: authorName,
            isbn: isbn,
            coverId: bookData.covers?.[0] || null
        });
    } catch (error) {
        console.error("Open librarry API Error:", error.message);

        res.status(404).json({
            message: "Book not found, please check the ISBN."
        });
    }

});

//Book Details 

router.get("/:id", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM books WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0){
            return res.status(404).send("Book not found.");
        }

        res.render("book-details", {
            title: result.rows[0].title,
            book: result.rows[0]
        });

    } catch (error) {
        console.error("BOOK DETAILS ERROR:", error);
        res.status(500).send("Unable to load book details.");
    }
});

//Edit Page
router.get("/:id/edit", async (req, res) => {
    try {
        const result = await db.query(
            "SELECT * FROM books WHERE id = $1",
            [req.params.id]
        );

        if (result.rows.length === 0) {
            return res.status(404).send("Book not found.");
        }

        res.render ("edit-book", {
            title: "Edit Book",
            book: result.rows[0]
        });

    } catch (error) {
        console.error("EDIT BOOK ERROR:", error);
        res.status(500).send("Unable to load edit page.");
    }
});

//Update Book
router.post("/:id/edit", async (req, res) => {
  const { title, author, isbn, rating, review, date_read } = req.body;

  try {
    await db.query(
      `UPDATE books
       SET title = $1,
           author = $2,
           isbn = $3,
           rating = $4,
           review = $5,
           date_read = $6
       WHERE id = $7`,
      [
        title,
        author,
        isbn,
        rating || null,
        review,
        date_read || null,
        req.params.id,
      ]
    );

    res.redirect(`/books/${req.params.id}`);
  } catch (error) {
    console.error("EDIT BOOK ERROR:", error);
    res.status(500).send("Unable to update book");
  }
});
//Delete Book
router.post("/:id/delete", async (req, res) => {
    try {
        await db.query(
            "DELETE FROM books WHERE id = $1",
            [req.params.id]
        );

        res.redirect("/");

    } catch (error) {
        console.error("DELETE BOOK ERROR:", error);
        res.status(500).send("Unable to delete Book.");
    }
});

export default router;

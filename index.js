
import express from "express";
import dotenv from "dotenv";
import db from "./config/db.js";
import booksRouter from "./routes/books.js";

dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// EJS Configuration
app.set("view engine", "ejs");
app.set("views", "./views");

// Middleware
app.use(express.urlencoded({ extended: true }));
app.use(express.json());

// Static Files
app.use(express.static("public"));

// Homepage


app.get("/", async (req, res) => {
  try {
    const sort = req.query.sort || "recent";
    const search = req.query.search || "";
    const rating = req.query.rating || "";

    const sortOptions = {
      recent: "date_read DESC NULLS LAST, created_at DESC",
      oldest: "date_read ASC NULLS LAST, created_at ASC",
      highest: "rating DESC NULLS LAST",
      lowest: "rating ASC NULLS LAST",
      title: "title ASC"
    };

    const orderBy = sortOptions[sort] || sortOptions.recent;

    let query = `
      SELECT * FROM books
      WHERE (
        title ILIKE $1
        OR author ILIKE $1
        OR isbn ILIKE $1
      )
    `;

    const values = [`%${search}%`];

    if (rating) {
      values.push(Number(rating));
      query += ` AND rating = $${values.length}`;
    }

    query += ` ORDER BY ${orderBy}`;

    const result = await db.query(query, values);
    const books = result.rows;

    const statsResult = await db.query(`
    SELECT
        COUNT(*)::int AS total_books,
        COUNT(*) FILTER (WHERE rating = 5)::int AS five_star_books,
        COALESCE(ROUND(AVG(rating)::numeric, 1), 0) AS average_rating
    FROM books
`);

const stats = statsResult.rows[0];

    const averageRating =
      books.length > 0
        ? (
            books.reduce((total, book) => total + (book.rating || 0), 0) /
            books.length
          ).toFixed(1)
        : "0.0";

    const fiveStarBooks = books.filter(
      (book) => book.rating === 5
    ).length;

   res.render("index", {
    title: "My Library | BOOKLIB",

    books,

    // Statistics seluruh koleksi
    totalLibraryBooks: stats.total_books,
    fiveStarBooks: stats.five_star_books,
    averageRating: stats.average_rating,

    // Hasil pencarian dan filter
    totalBooks: books.length,
    currentSort: sort,
    search,
    currentRating: rating
});

  } catch (error) {
    console.error("HOME PAGE ERROR:", error);
    res.status(500).send("Unable to load library");
  }
});



app.use("/books", booksRouter);

// Start Server
app.listen(PORT, () => {
    console.log(`Server is running on http://localhost:${PORT}`);
});

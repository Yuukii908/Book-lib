import pg from "pg";
import dotenv from "dotenv";

dotenv.config();

const { Pool } = pg;

const db = new Pool({
    host: process.env.DB_HOST,
    port: process.env.DB_PORT,
    database: process.env.DB_NAME,
    user: process.env.DB_USER,
    password: process.env.DB_PASSWORD,
});

db.connect()
    .then((client) => {
        console.log("Connected to PostgreSQL");
        client.release();
    })
    .catch((err) => {
        console.error("Database connection error:", err.message);
    });

export default db;
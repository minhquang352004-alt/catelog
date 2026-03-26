const express = require("express");
const morgan = require("morgan");
const config = require("./config");
const errorHandler = require("./middleware/error-handler");
const booksRoute = require("./routes/books");
const authorsRoute = require("./routes/authors");
const subjectsRoute = require("./routes/subjects");
const searchRoute = require("./routes/search");

const app = express();

app.use(express.json());
app.use(morgan(config.logFormat));

app.get("/health", (req, res) => {
    res.json({ status: "ok" });
});

app.use("/books", booksRoute);
app.use("/authors", authorsRoute);
app.use("/subjects", subjectsRoute);
app.use("/search", searchRoute);

app.use(errorHandler);

module.exports = app;
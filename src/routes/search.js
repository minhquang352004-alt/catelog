const express = require("express");
const queries = require("../db/queries");

const router = express.Router();

router.get("/", async(req, res, next) => {
    try {
        const q = req.query.q || "";
        const limit = parseInt(req.query.limit || "20", 10);
        const offset = parseInt(req.query.offset || "0", 10);
        if (!q) {
            return res.json([]);
        }
        const data = await queries.searchBooks(q, limit, offset);
        res.json(data);
    } catch (error) {
        next(error);
    }
});

module.exports = router;
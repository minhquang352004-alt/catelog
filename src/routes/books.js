const express = require("express");
const { z } = require("zod");
const queries = require("../db/queries");
const { publishEvent } = require("../messaging/rabbit");

const router = express.Router();

const bookSchema = z.object({
    title: z.string().min(1),
    isbn: z.string().optional().nullable(),
    description: z.string().optional().nullable(),
    publishYear: z.number().int().optional().nullable(),
    subjectId: z.number().int().optional().nullable(),
    authorIds: z.array(z.number().int()).optional()
});

router.get("/", async(req, res, next) => {
    try {
        const limit = parseInt(req.query.limit || "20", 10);
        const offset = parseInt(req.query.offset || "0", 10);
        const data = await queries.listBooks(limit, offset);
        res.json(data);
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async(req, res, next) => {
    try {
        const book = await queries.getBookById(parseInt(req.params.id, 10));
        if (!book) {
            return res.status(404).json({ error: "Book not found" });
        }
        res.json(book);
    } catch (error) {
        next(error);
    }
});

router.post("/", async(req, res, next) => {
    try {
        const payload = bookSchema.parse(req.body);
        const created = await queries.createBook(payload);
        await publishEvent("book.created", created);
        res.status(201).json(created);
    } catch (error) {
        next(error);
    }
});

router.put("/:id", async(req, res, next) => {
    try {
        const payload = bookSchema.parse(req.body);
        const updated = await queries.updateBook(parseInt(req.params.id, 10), payload);
        if (!updated) {
            return res.status(404).json({ error: "Book not found" });
        }
        await publishEvent("book.updated", updated);
        res.json(updated);
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", async(req, res, next) => {
    try {
        const ok = await queries.deleteBook(parseInt(req.params.id, 10));
        if (!ok) {
            return res.status(404).json({ error: "Book not found" });
        }
        await publishEvent("book.deleted", { id: parseInt(req.params.id, 10) });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

module.exports = router;
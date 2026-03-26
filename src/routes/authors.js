const express = require("express");
const { z } = require("zod");
const queries = require("../db/queries");
const { publishEvent } = require("../messaging/rabbit");

const router = express.Router();

const authorSchema = z.object({
    name: z.string().min(1),
    bio: z.string().optional().nullable()
});

router.get("/", async(req, res, next) => {
    try {
        const limit = parseInt(req.query.limit || "50", 10);
        const offset = parseInt(req.query.offset || "0", 10);
        const data = await queries.listAuthors(limit, offset);
        res.json(data);
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async(req, res, next) => {
    try {
        const author = await queries.getAuthorById(parseInt(req.params.id, 10));
        if (!author) {
            return res.status(404).json({ error: "Author not found" });
        }
        res.json(author);
    } catch (error) {
        next(error);
    }
});

router.post("/", async(req, res, next) => {
    try {
        const payload = authorSchema.parse(req.body);
        const created = await queries.createAuthor(payload);
        await publishEvent("author.created", created);
        res.status(201).json(created);
    } catch (error) {
        next(error);
    }
});

router.put("/:id", async(req, res, next) => {
    try {
        const payload = authorSchema.parse(req.body);
        const updated = await queries.updateAuthor(parseInt(req.params.id, 10), payload);
        if (!updated) {
            return res.status(404).json({ error: "Author not found" });
        }
        await publishEvent("author.updated", updated);
        res.json(updated);
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", async(req, res, next) => {
    try {
        const ok = await queries.deleteAuthor(parseInt(req.params.id, 10));
        if (!ok) {
            return res.status(404).json({ error: "Author not found" });
        }
        await publishEvent("author.deleted", { id: parseInt(req.params.id, 10) });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

module.exports = router;
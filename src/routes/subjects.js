const express = require("express");
const { z } = require("zod");
const queries = require("../db/queries");
const { publishEvent } = require("../messaging/rabbit");

const router = express.Router();

const subjectSchema = z.object({
    name: z.string().min(1)
});

router.get("/", async(req, res, next) => {
    try {
        const limit = parseInt(req.query.limit || "50", 10);
        const offset = parseInt(req.query.offset || "0", 10);
        const data = await queries.listSubjects(limit, offset);
        res.json(data);
    } catch (error) {
        next(error);
    }
});

router.get("/:id", async(req, res, next) => {
    try {
        const subject = await queries.getSubjectById(parseInt(req.params.id, 10));
        if (!subject) {
            return res.status(404).json({ error: "Subject not found" });
        }
        res.json(subject);
    } catch (error) {
        next(error);
    }
});

router.post("/", async(req, res, next) => {
    try {
        const payload = subjectSchema.parse(req.body);
        const created = await queries.createSubject(payload);
        await publishEvent("subject.created", created);
        res.status(201).json(created);
    } catch (error) {
        next(error);
    }
});

router.put("/:id", async(req, res, next) => {
    try {
        const payload = subjectSchema.parse(req.body);
        const updated = await queries.updateSubject(parseInt(req.params.id, 10), payload);
        if (!updated) {
            return res.status(404).json({ error: "Subject not found" });
        }
        await publishEvent("subject.updated", updated);
        res.json(updated);
    } catch (error) {
        next(error);
    }
});

router.delete("/:id", async(req, res, next) => {
    try {
        const ok = await queries.deleteSubject(parseInt(req.params.id, 10));
        if (!ok) {
            return res.status(404).json({ error: "Subject not found" });
        }
        await publishEvent("subject.deleted", { id: parseInt(req.params.id, 10) });
        res.status(204).send();
    } catch (error) {
        next(error);
    }
});

module.exports = router;
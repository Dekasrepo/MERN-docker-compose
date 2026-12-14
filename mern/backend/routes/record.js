import express from "express";
import { ObjectId } from "mongodb";
import db from "../db/connection.js";

const router = express.Router();
const collection = () => db.collection("records");

function validateId(id) {
  return ObjectId.isValid(id);
}

function validateRecord(body, partial = false) {
  const fields = ["name", "position", "level"];
  const value = {};

  if (!body || typeof body !== "object" || Array.isArray(body)) {
    return { error: "Request body must be a JSON object." };
  }

  for (const field of fields) {
    if (body[field] !== undefined) {
      if (typeof body[field] !== "string" || !body[field].trim()) {
        return { error: `${field} must be a non-empty string.` };
      }
      value[field] = body[field].trim();
    } else if (!partial) {
      return { error: `${field} is required.` };
    }
  }

  if (partial && Object.keys(value).length === 0) {
    return { error: "Provide at least one field to update." };
  }

  return { value };
}

router.get("/", async (_req, res, next) => {
  try {
    const records = await collection().find({}).toArray();
    res.status(200).json(records);
  } catch (error) {
    next(error);
  }
});

router.get("/:id", async (req, res, next) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: "Invalid record ID." });
  }

  try {
    const record = await collection().findOne({ _id: new ObjectId(req.params.id) });
    if (!record) {
      return res.status(404).json({ error: "Record not found." });
    }
    return res.status(200).json(record);
  } catch (error) {
    return next(error);
  }
});

router.post("/", async (req, res, next) => {
  const validation = validateRecord(req.body);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const result = await collection().insertOne(validation.value);
    const record = await collection().findOne({ _id: result.insertedId });
    return res.status(201).json(record);
  } catch (error) {
    return next(error);
  }
});

router.patch("/:id", async (req, res, next) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: "Invalid record ID." });
  }

  const validation = validateRecord(req.body, true);
  if (validation.error) {
    return res.status(400).json({ error: validation.error });
  }

  try {
    const id = new ObjectId(req.params.id);
    const result = await collection().updateOne({ _id: id }, { $set: validation.value });
    if (result.matchedCount === 0) {
      return res.status(404).json({ error: "Record not found." });
    }
    const record = await collection().findOne({ _id: id });
    return res.status(200).json(record);
  } catch (error) {
    return next(error);
  }
});

router.delete("/:id", async (req, res, next) => {
  if (!validateId(req.params.id)) {
    return res.status(400).json({ error: "Invalid record ID." });
  }

  try {
    const result = await collection().deleteOne({ _id: new ObjectId(req.params.id) });
    if (result.deletedCount === 0) {
      return res.status(404).json({ error: "Record not found." });
    }
    return res.status(204).send();
  } catch (error) {
    return next(error);
  }
});

export default router;

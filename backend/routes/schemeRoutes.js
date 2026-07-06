import express from "express";
import { getAllSchemes, matchSchemes } from "../controllers/schemeController.js";

const router = express.Router();

router.get("/test", (req, res) => {
  res.json({ message: "Route working" });
});

router.get("/schemes", getAllSchemes);
router.post("/match", matchSchemes);

export default router;
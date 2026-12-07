import { Router } from "express";
import { getHealth, predictMentalHealth } from "../controllers/predictionController.js";

const router = Router();

router.get("/health", getHealth);
router.post("/predict", predictMentalHealth);

export default router;

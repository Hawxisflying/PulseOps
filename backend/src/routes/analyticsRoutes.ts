import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import {
  getDashboard,
  getEndpointHistory,
  getIncidents
} from "../controllers/analyticsController";

const router = Router();

router.use(authenticate);

router.get("/dashboard", getDashboard);
router.get("/endpoints/:id/history", getEndpointHistory);
router.get("/incidents", getIncidents);

export default router;
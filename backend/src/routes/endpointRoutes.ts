import { Router } from "express";
import { authenticate } from "../middleware/authMiddleware";
import {
  createEndpoint,
  getEndpoints,
  updateEndpoint,
  deleteEndpoint
} from "../controllers/endpointController";

const router = Router();

router.use(authenticate);

router.post("/", createEndpoint);
router.get("/", getEndpoints);
router.patch("/:id", updateEndpoint);
router.delete("/:id", deleteEndpoint);

export default router;
import { Router } from "express";
import {
  getEquipment,
  addEquipment,
  updateEquipment,
  deleteEquipment
} from "../controllers/equipment.controller";

const router = Router();

router.get("/", getEquipment);
router.post("/", addEquipment);
router.patch("/:id", updateEquipment);
router.delete("/:id", deleteEquipment);

export default router;
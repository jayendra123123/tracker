import { Request, Response, NextFunction } from "express";
import mongoose from "mongoose";
import Equipment from "../models/equipment.model";

export async function getEquipment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const equipment = await Equipment.find().sort({
      updatedAt: -1
    });

    res.status(200).json(equipment);
  } catch (error) {
    next(error);
  }
}

export async function addEquipment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { name, type, status } = req.body;

    const equipment = await Equipment.create({
      name,
      type,
      status
    });

    req.app.get("io").emit("equipment:created", equipment);
    res.status(201).json(equipment);
  } catch (error) {
    next(error);
  }
}

export async function updateEquipment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      res.status(400).json({ message: "Invalid equipment ID" });
      return;
    }

    const { name, type, status } = req.body;

    const changes: Record<string, unknown> = {};

    if (name !== undefined) changes.name = name;
    if (type !== undefined) changes.type = type;
    if (status !== undefined) changes.status = status;

    if (Object.keys(changes).length === 0) {
      res.status(400).json({ message: "No changes provided" });
      return;
    }

    const equipment = await Equipment.findByIdAndUpdate(
      id,
      { $set: changes },
      { new: true, runValidators: true }
    );

    if (!equipment) {
      res.status(404).json({ message: "Equipment not found" });
      return;
    }

    req.app.get("io").emit("equipment:updated", equipment);
    res.status(200).json(equipment);
  } catch (error) {
    next(error);
  }
}

export async function deleteEquipment(
  req: Request,
  res: Response,
  next: NextFunction
) {
  try {
    const { id } = req.params;

    if (!mongoose.isObjectIdOrHexString(id)) {
      res.status(400).json({ message: "Invalid equipment ID" });
      return;
    }

    const equipment = await Equipment.findByIdAndDelete(id);

    if (!equipment) {
      res.status(404).json({ message: "Equipment not found" });
      return;
    }

    req.app.get("io").emit("equipment:deleted", { id });
    res.status(204).send();
  } catch (error) {
    next(error);
  }
}
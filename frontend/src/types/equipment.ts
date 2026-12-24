export type EquipmentStatus =
  | "operational"
  | "maintenance"
  | "offline";

export interface Equipment {
  _id: string;
  name: string;
  type: string;
  status: EquipmentStatus;
  createdAt: string;
  updatedAt: string;
}

export interface EquipmentInput {
  name: string;
  type: string;
  status: EquipmentStatus;
}
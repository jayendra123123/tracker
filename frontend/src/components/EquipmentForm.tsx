import { useState } from "react";
import type { FormEvent } from "react";

import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

import type {
  Equipment,
  EquipmentInput,
  EquipmentStatus
} from "@/types/equipment";

interface Props {
  equipment?: Equipment | null;
  onSave: (data: EquipmentInput) => Promise<void>;
  onCancel: () => void;
}

export default function EquipmentForm({
  equipment,
  onSave,
  onCancel
}: Props) {
  const [name, setName] = useState(equipment?.name || "");
  const [type, setType] = useState(equipment?.type || "");

  const [status, setStatus] = useState<EquipmentStatus>(
    equipment?.status || "operational"
  );

  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");

  async function handleSubmit(event: FormEvent) {
    event.preventDefault();
    setError("");

    if (!name.trim() || !type.trim()) {
      setError("Name and type are required");
      return;
    }

    setSaving(true);

    try {
      await onSave({
        name: name.trim(),
        type: type.trim(),
        status
      });
    } catch (error) {
      setError(
        error instanceof Error
          ? error.message
          : "Unable to save equipment"
      );
    } finally {
      setSaving(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="space-y-4">
      <div className="space-y-2">
        <Label htmlFor="name">Equipment name</Label>

        <Input
          id="name"
          value={name}
          onChange={(e) => setName(e.target.value)}
          placeholder="Underwater Camera"
          maxLength={100}
          required
          disabled={saving}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="type">Equipment type</Label>

        <Input
          id="type"
          value={type}
          onChange={(e) => setType(e.target.value)}
          placeholder="Camera"
          maxLength={60}
          required
          disabled={saving}
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="status">Status</Label>

        <select
          id="status"
          value={status}
          disabled={saving}
          onChange={(e) =>
            setStatus(e.target.value as EquipmentStatus)
          }
          className="h-10 w-full rounded-md border bg-white px-3"
        >
          <option value="operational">Operational</option>
          <option value="maintenance">Maintenance</option>
          <option value="offline">Offline</option>
        </select>
      </div>

      {error && (
        <p role="alert" className="text-sm text-red-600">
          {error}
        </p>
      )}

      <div className="flex justify-end gap-2">
        <Button
          type="button"
          variant="outline"
          onClick={onCancel}
          disabled={saving}
        >
          Cancel
        </Button>

        <Button
          type="submit"
          disabled={saving}
          className="bg-sky-700 hover:bg-sky-800"
        >
          {saving ? "Saving..." : "Save equipment"}
        </Button>
      </div>
    </form>
  );
}
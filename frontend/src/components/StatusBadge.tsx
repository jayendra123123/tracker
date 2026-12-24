import { Badge } from "@/components/ui/badge";
import type { EquipmentStatus } from "@/types/equipment";

const styles = {
  operational: "bg-emerald-100 text-emerald-700",
  maintenance: "bg-amber-100 text-amber-700",
  offline: "bg-slate-200 text-slate-700"
};

export default function StatusBadge({
  status
}: {
  status: EquipmentStatus;
}) {
  return (
    <Badge
      variant="outline"
      className={`capitalize ${styles[status]}`}
    >
      {status}
    </Badge>
  );
}
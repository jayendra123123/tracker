  import { useState } from "react";
  import {  
    Package,
    CheckCircle,
    Wrench,
    Power,
    Plus,
    Pencil,
    Trash2,
    Search,
    LogOut
  } from "lucide-react";

  import {
    useQuery,
    useQueryClient
  } from "@tanstack/react-query";

  import { Button } from "@/components/ui/button";
  import { Input } from "@/components/ui/input";
  import { Card, CardContent } from "@/components/ui/card";

  import {
    Dialog,
    DialogContent,
    DialogHeader,
    DialogTitle,
    DialogDescription
  } from "@/components/ui/dialog";

  import {
    Table,
    TableBody,
    TableCell,
    TableHead,
    TableHeader,
    TableRow
  } from "@/components/ui/table";

  import {
    getEquipment,
    addEquipment,
    updateEquipment,
    deleteEquipment
  } from "@/lib/api";

  import EquipmentForm from "@/components/EquipmentForm";
  import StatusBadge from "@/components/StatusBadge";
  import { useEquipmentSocket } from "@/hooks/useEquipmentSocket";

  import type {
    Equipment,
    EquipmentInput
  } from "@/types/equipment";

  interface DashboardProps {
    userName: string;
    onLogout: () => Promise<void>;
  }

  export default function Dashboard({
    userName,
    onLogout
  }: DashboardProps) {
    const queryClient = useQueryClient();
    const connected = useEquipmentSocket();

    const [search, setSearch] = useState("");
    const [statusFilter, setStatusFilter] = useState("all");
    const [dialogOpen, setDialogOpen] = useState(false);

    const [selected, setSelected] =
      useState<Equipment | null>(null);

    const [deleting, setDeleting] =
      useState<string | null>(null);

    const [actionError, setActionError] = useState("");
    const [loggingOut, setLoggingOut] = useState(false);

    const {
      data: equipment = [],
      isLoading,
      isError,
      error,
      refetch
    } = useQuery({
      queryKey: ["equipment"],
      queryFn: ({ signal }) => getEquipment(signal)
    });

    const filteredEquipment = equipment.filter((item) => {
      const keyword = search.trim().toLowerCase();

      const matchesSearch =
        item.name.toLowerCase().includes(keyword) ||
        item.type.toLowerCase().includes(keyword);

      const matchesStatus =
        statusFilter === "all" ||
        item.status === statusFilter;

      return matchesSearch && matchesStatus;
    });

    const stats = [
      {
        label: "Total equipment",
        count: equipment.length,
        icon: Package,
        color: "text-slate-600"
      },
      {
        label: "Operational",
        count: equipment.filter(
          (item) => item.status === "operational"
        ).length,
        icon: CheckCircle,
        color: "text-emerald-600"
      },
      {
        label: "Maintenance",
        count: equipment.filter(
          (item) => item.status === "maintenance"
        ).length,
        icon: Wrench,
        color: "text-amber-600"
      },
      {
        label: "Offline",
        count: equipment.filter(
          (item) => item.status === "offline"
        ).length,
        icon: Power,
        color: "text-slate-500"
      }
    ];

    function openAddDialog() {
      setSelected(null);
      setDialogOpen(true);
    }

    function openEditDialog(item: Equipment) {
      setSelected(item);
      setDialogOpen(true);
    }

    async function handleSave(data: EquipmentInput) {
      if (selected) {
        await updateEquipment(selected._id, data);
      } else {
        await addEquipment(data);
      }

      await queryClient.invalidateQueries({
        queryKey: ["equipment"]
      });

      setDialogOpen(false);
    }

    async function handleDelete(item: Equipment) {
      if (!window.confirm(`Delete ${item.name}?`)) {
        return;
      }

      setDeleting(item._id);
      setActionError("");

      try {
        await deleteEquipment(item._id);

        await queryClient.invalidateQueries({
          queryKey: ["equipment"]
        });
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Unable to delete equipment"
        );
      } finally {
        setDeleting(null);
      }
    }

    async function handleLogout() {
      setLoggingOut(true);
      setActionError("");

      try {
        await onLogout();
      } catch (error) {
        setActionError(
          error instanceof Error
            ? error.message
            : "Logout failed"
        );
      } finally {
        setLoggingOut(false);
      }
    }

    return (
      <div className="min-h-screen bg-slate-100 text-slate-900">

        <header className="border-b bg-white">
          <div className="mx-auto flex max-w-7xl flex-wrap items-center justify-between gap-4 px-6 py-4">

            <div className="flex items-center gap-3">
              <img
                src="/istockphoto.jpg"
                alt="Equipment Tracker logo"
                className="h-10 w-10 shrink-0 rounded-lg object-contain"
              />

              <h1 className="text-lg font-semibold">
                Equipment Tracker
              </h1>
            </div>

            <div className="flex flex-wrap items-center gap-4">

              <div
                className={`flex items-center gap-2 text-sm ${
                  connected
                    ? "text-emerald-600"
                    : "text-slate-500"
                }`}
              >
                <span
                  className={`h-2 w-2 rounded-full ${
                    connected
                      ? "bg-emerald-500"
                      : "bg-slate-400"
                  }`}
                />

                {connected
                  ? "Live connected"
                  : "Disconnected"}
              </div>

              <span className="text-sm text-slate-600">
                {userName}
              </span>

              <Button
                variant="outline"
                size="sm"
                disabled={loggingOut}
                onClick={handleLogout}
              >
                <LogOut size={16} />

                {loggingOut ? "Logging out..." : "Logout"}
              </Button>

            </div>
          </div>
        </header>

        <main className="mx-auto max-w-7xl space-y-6 px-6 py-8">

          <div className="flex flex-wrap items-center justify-between gap-4">
            <h2 className="text-2xl font-semibold">
              Equipment inventory
            </h2>

            <Button
              onClick={openAddDialog}
              className="bg-sky-700 hover:bg-sky-800"
            >
              <Plus size={18} />
              Add equipment
            </Button>
          </div>

          {!connected && (
            <div className="rounded-md border border-amber-200 bg-amber-50 p-3 text-sm text-amber-800">
              Live connection unavailable. Data will refresh
              automatically after reconnecting.
            </div>
          )}

          {actionError && (
            <div
              role="alert"
              className="rounded-md border border-red-200 bg-red-50 p-3 text-sm text-red-700"
            >
              {actionError}
            </div>
          )}

          <div className="grid grid-cols-2 gap-4 lg:grid-cols-4">
            {stats.map((stat) => (
              <Card key={stat.label}>
                <CardContent>
                  <div className="flex items-center justify-between">
                    <p className="text-sm text-slate-500">
                      {stat.label}
                    </p>

                    <stat.icon
                      size={20}
                      className={stat.color}
                    />
                  </div>

                  <p className="mt-3 text-3xl font-semibold">
                    {isLoading ? "—" : stat.count}
                  </p>
                </CardContent>
              </Card>
            ))}
          </div>

          <Card>
            <CardContent className="space-y-4">

              <div className="flex flex-wrap items-center gap-3">

                <div className="relative w-full sm:max-w-sm">
                  <Search
                    size={18}
                    className="absolute left-3 top-2.5 text-slate-400"
                  />

                  <Input
                    aria-label="Search equipment"
                    className="pl-10"
                    placeholder="Search equipment..."
                    value={search}
                    onChange={(e) => setSearch(e.target.value)}
                  />
                </div>

                <select
                  aria-label="Filter by status"
                  value={statusFilter}
                  onChange={(e) =>
                    setStatusFilter(e.target.value)
                  }
                  className="h-9 rounded-md border bg-white px-3 text-sm"
                >
                  <option value="all">All statuses</option>
                  <option value="operational">
                    Operational
                  </option>
                  <option value="maintenance">
                    Maintenance
                  </option>
                  <option value="offline">Offline</option>
                </select>

              </div>

              {isLoading ? (
                <p className="py-10 text-center text-slate-500">
                  Loading equipment...
                </p>
              ) : isError ? (
                <div className="space-y-3 py-10 text-center">

                  <p className="text-red-600">
                    {error.message}
                  </p>

                  <Button
                    variant="outline"
                    onClick={() => refetch()}
                  >
                    Retry
                  </Button>

                </div>
              ) : (
                <div className="overflow-x-auto">
                  <Table>

                    <TableHeader>
                      <TableRow>
                        <TableHead>Name</TableHead>
                        <TableHead>Type</TableHead>
                        <TableHead>Status</TableHead>
                        <TableHead>Updated</TableHead>
                        <TableHead>Actions</TableHead>
                      </TableRow>
                    </TableHeader>

                    <TableBody>
                      {filteredEquipment.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-12 text-center text-slate-500"
                          >
                            No equipment found.
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredEquipment.map((item) => (
                          <TableRow key={item._id}>

                            <TableCell className="font-medium">
                              {item.name}
                            </TableCell>

                            <TableCell>
                              {item.type}
                            </TableCell>

                            <TableCell>
                              <StatusBadge status={item.status} />
                            </TableCell>

                            <TableCell className="whitespace-nowrap">
                              {new Date(
                                item.updatedAt
                              ).toLocaleString()}
                            </TableCell>

                            <TableCell>
                              <div className="flex items-center gap-2">

                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Edit ${item.name}`}
                                  onClick={() =>
                                    openEditDialog(item)
                                  }
                                >
                                  <Pencil size={16} />
                                </Button>

                                <Button
                                  variant="ghost"
                                  size="icon"
                                  aria-label={`Delete ${item.name}`}
                                  disabled={deleting !== null}
                                  onClick={() =>
                                    handleDelete(item)
                                  }
                                  className="text-red-600 hover:text-red-700"
                                >
                                  <Trash2 size={16} />
                                </Button>

                              </div>
                            </TableCell>

                          </TableRow>
                        ))
                      )}
                    </TableBody>

                  </Table>
                </div>
              )}

            </CardContent>
          </Card>

        </main>

        <Dialog
          open={dialogOpen}
          onOpenChange={setDialogOpen}
        >
          <DialogContent>

            <DialogHeader>
              <DialogTitle>
                {selected ? "Edit equipment" : "Add equipment"}
              </DialogTitle>

              <DialogDescription>
                Enter the equipment details below.
              </DialogDescription>
            </DialogHeader>

            {dialogOpen && (
              <EquipmentForm
                key={selected?._id || "new"}
                equipment={selected}
                onSave={handleSave}
                onCancel={() => setDialogOpen(false)}
              />
            )}

          </DialogContent>
        </Dialog>

      </div>
    );
  }
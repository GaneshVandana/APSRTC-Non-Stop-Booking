"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DesktopWindowsRoundedIcon from "@mui/icons-material/DesktopWindowsRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import RouteRoundedIcon from "@mui/icons-material/RouteRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import SensorsRoundedIcon from "@mui/icons-material/SensorsRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

interface Kiosk {
  id: number;
  terminal_name: string;
  kiosk_code?: string;
  source: string;
  location_name?: string;
  status: string;
  last_heartbeat_at: string | null;
  route_id?: number | null;
  route_name?: string | null;
}

interface RouteOption {
  id: number;
  route_code: string;
  source: string;
  destination: string;
  is_active: boolean;
}

export default function KiosksPage() {
  const { toast } = useToast();
  const [kiosks, setKiosks] = useState<Kiosk[]>([]);
  const [routes, setRoutes] = useState<RouteOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingKiosk, setEditingKiosk] = useState<Kiosk | null>(null);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    id: number | null;
    type: "deactivate" | "activate";
    terminalName?: string;
  }>({ isOpen: false, id: null, type: "deactivate" });

  // Form state
  const [formData, setFormData] = useState({
    terminal_name: "",
    source: "",
    status: "active",
    route_id: "",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [kiosksData, routesData] = await Promise.all([
        fetchApi("/kiosks"),
        fetchApi("/routes").catch(() => []),
      ]);
      setKiosks(kiosksData);
      setRoutes(routesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadKiosks = async () => {
    try {
      const data = await fetchApi("/kiosks");
      setKiosks(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModal = (kiosk?: Kiosk) => {
    if (kiosk) {
      setEditingKiosk(kiosk);
      setFormData({
        terminal_name: kiosk.terminal_name || kiosk.kiosk_code || "",
        source: kiosk.source || "",
        status: kiosk.status || "active",
        route_id: kiosk.route_id ? String(kiosk.route_id) : "",
      });
    } else {
      setEditingKiosk(null);
      setFormData({
        terminal_name: "",
        source: "",
        status: "active",
        route_id: "",
      });
    }
    setIsModalOpen(true);
  };

  const handleRouteChange = (routeIdStr: string) => {
    if (!routeIdStr) {
      setFormData({
        ...formData,
        route_id: "",
      });
      return;
    }

    const selected = routes.find((r) => String(r.id) === routeIdStr);
    if (selected) {
      const suggestedTerminal =
        !formData.terminal_name || formData.terminal_name.startsWith("Kiosk-") || formData.terminal_name.startsWith("K-")
          ? `Kiosk-${selected.source.slice(0, 3).toUpperCase()}-01`
          : formData.terminal_name;

      setFormData({
        ...formData,
        route_id: routeIdStr,
        source: selected.source,
        terminal_name: suggestedTerminal,
      });
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      const payload: any = {
        terminal_name: formData.terminal_name,
        source: formData.source,
        status: formData.status,
      };

      if (formData.route_id) {
        payload.route_id = parseInt(formData.route_id);
      }

      if (editingKiosk) {
        await fetchApi(`/kiosks/${editingKiosk.id}`, {
          method: "PUT",
          body: JSON.stringify(payload),
        });
        toast.success(`Kiosk "${formData.terminal_name}" updated successfully!`);
      } else {
        await fetchApi("/kiosks", {
          method: "POST",
          body: JSON.stringify(payload),
        });
        toast.success(`New kiosk "${formData.terminal_name}" created successfully!`);
      }
      setIsModalOpen(false);
      loadKiosks();
    } catch (err: any) {
      toast.error(err.message || "Failed to save kiosk");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (kiosk: Kiosk) => {
    setConfirmState({
      isOpen: true,
      id: kiosk.id,
      type: "deactivate",
      terminalName: kiosk.terminal_name || kiosk.kiosk_code || `Kiosk #${kiosk.id}`,
    });
  };

  const handleActivate = (kiosk: Kiosk) => {
    setConfirmState({
      isOpen: true,
      id: kiosk.id,
      type: "activate",
      terminalName: kiosk.terminal_name || kiosk.kiosk_code || `Kiosk #${kiosk.id}`,
    });
  };

  const executeConfirmAction = async () => {
    const { id, type, terminalName } = confirmState;
    if (!id) return;
    try {
      if (type === "deactivate") {
        await fetchApi(`/kiosks/${id}`, { method: "DELETE" });
        toast.success(`Kiosk "${terminalName}" deactivated successfully`);
      } else {
        await fetchApi(`/kiosks/${id}/activate`, { method: "POST" });
        toast.success(`Kiosk "${terminalName}" activated successfully`);
      }
      loadKiosks();
    } catch (err: any) {
      toast.error(err.message || `Failed to ${type} kiosk`);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-3.5">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Kiosk Terminals</h1>
          <p className="text-text-secondary text-sm mt-1">
            Manage physical booking terminals, heartbeat telemetry, and route assignments.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-accent-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:bg-accent-hover transition-colors flex items-center gap-1.5"
        >
          <AddRoundedIcon fontSize="small" />
          <span>Register Kiosk</span>
        </button>
      </div>

      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle overflow-hidden flex flex-col w-full flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-md z-10 border-b border-border-subtle shadow-sm">
              <tr>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                ID
              </th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Terminal
              </th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Origin / Location
              </th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Assigned Route
              </th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Last Heartbeat
              </th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Status
              </th>
              <th className="p-4 text-right text-text-secondary font-semibold text-xs tracking-wider uppercase">
                Actions
              </th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr>
                <td colSpan={6} className="p-10 text-center text-text-secondary">
                  Loading kiosks...
                </td>
              </tr>
            ) : (
              kiosks.map((kiosk) => (
                <tr
                  key={kiosk.id}
                  className="border-b border-gray-50 transition-colors duration-200 hover:bg-accent-soft/40"
                >
                  <td className="p-4 text-text-secondary font-bold text-sm">#{kiosk.id}</td>
                  {/* Terminal Info */}
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent-primary shrink-0">
                        <DesktopWindowsRoundedIcon fontSize="small" />
                      </div>
                      <div>
                        <div className="font-bold text-text-primary">
                          {kiosk.terminal_name || kiosk.kiosk_code}
                        </div>
                        {kiosk.kiosk_code && kiosk.terminal_name !== kiosk.kiosk_code && (
                          <div className="text-[11px] text-text-secondary font-mono">
                            {kiosk.kiosk_code}
                          </div>
                        )}
                      </div>
                    </div>
                  </td>

                  {/* Origin / Source */}
                  <td className="p-4">
                    <div className="flex items-center gap-1.5 text-text-primary font-medium text-sm">
                      <LocationOnRoundedIcon sx={{ fontSize: 16 }} className="text-gray-400" />
                      <span>{kiosk.source}</span>
                    </div>
                    {kiosk.location_name && kiosk.location_name !== kiosk.source && (
                      <div className="text-xs text-text-secondary ml-5">
                        {kiosk.location_name}
                      </div>
                    )}
                  </td>

                  {/* Assigned Route */}
                  <td className="p-4">
                    {kiosk.route_name ? (
                      <span className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-semibold bg-indigo-50 text-accent-primary border border-indigo-100">
                        <RouteRoundedIcon sx={{ fontSize: 14 }} />
                        <span>{kiosk.route_name}</span>
                      </span>
                    ) : (
                      <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-md text-xs font-medium text-gray-500 bg-gray-100">
                        Serving {kiosk.source} Departures
                      </span>
                    )}
                  </td>

                  {/* Heartbeat */}
                  <td className="p-4 text-text-secondary text-sm">
                    <div className="flex items-center gap-1.5">
                      <SensorsRoundedIcon
                        sx={{ fontSize: 15 }}
                        className={kiosk.last_heartbeat_at ? "text-emerald-500" : "text-gray-300"}
                      />
                      <span>
                        {kiosk.last_heartbeat_at
                          ? new Date(kiosk.last_heartbeat_at.slice(0, 19) + "Z").toLocaleString(
                              "en-IN",
                              {
                                timeZone: "Asia/Kolkata",
                                dateStyle: "medium",
                                timeStyle: "short",
                              }
                            )
                          : "Never"}
                      </span>
                    </div>
                  </td>

                  {/* Status */}
                  <td className="p-4">
                    <span
                      className={`px-3 py-1 rounded-full text-xs font-semibold capitalize ${
                        kiosk.status === "active"
                          ? "bg-emerald-50 text-success border border-emerald-200"
                          : "bg-amber-50 text-warning border border-amber-200"
                      }`}
                    >
                      {kiosk.status}
                    </span>
                  </td>

                  {/* Actions */}
                  <td className="p-4 text-right space-x-2">
                    <button
                      onClick={() => handleOpenModal(kiosk)}
                      className="inline-flex items-center gap-1 text-accent-primary hover:text-accent-hover hover:bg-indigo-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <EditRoundedIcon sx={{ fontSize: 15 }} />
                      <span>Edit</span>
                    </button>
                    {kiosk.status === "active" ? (
                      <button
                        onClick={() => handleDelete(kiosk)}
                        className="inline-flex items-center gap-1 text-danger hover:text-red-700 hover:bg-red-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Deactivate this kiosk"
                      >
                        <BlockRoundedIcon sx={{ fontSize: 15 }} />
                        <span>Deactivate</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleActivate(kiosk)}
                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Activate this kiosk"
                      >
                        <CheckCircleRoundedIcon sx={{ fontSize: 15 }} />
                        <span>Activate</span>
                      </button>
                    )}
                  </td>
                </tr>
              ))
            )}
            {!loading && kiosks.length === 0 && (
              <tr>
                <td colSpan={7} className="p-10 text-center text-text-secondary">
                  No kiosks found. Add one to get started.
                </td>
              </tr>
            )}
            </tbody>
          </table>
        </div>
      </div>

      {/* Register/Edit Kiosk Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingKiosk ? "Edit Kiosk" : "Register Kiosk"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          {/* Route Assignment Dropdown */}
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Assign to Route (Origin Departure)
            </label>
            <select
              className="w-full px-4 py-2.5 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
              value={formData.route_id}
              onChange={(e) => handleRouteChange(e.target.value)}
            >
              <option value="">-- Choose Route to link automatically --</option>
              {routes
                .filter((r) => r.is_active)
                .map((r) => (
                  <option key={r.id} value={r.id}>
                    {r.source} → {r.destination} ({r.route_code})
                  </option>
                ))}
            </select>
            <p className="text-xs text-text-secondary mt-1">
              Selecting a route automatically configures the kiosk origin and allows booking for that network.
            </p>
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Terminal Name / Code
            </label>
            <input
              required
              type="text"
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
              value={formData.terminal_name}
              onChange={(e) => setFormData({ ...formData, terminal_name: e.target.value })}
              placeholder="e.g. Kiosk-BLR-01"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Location / Origin City (Source)
            </label>
            <input
              required
              type="text"
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
              value={formData.source}
              onChange={(e) => setFormData({ ...formData, source: e.target.value })}
              placeholder="e.g. Bangalore"
            />
          </div>

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">
              Status
            </label>
            <select
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
              value={formData.status}
              onChange={(e) => setFormData({ ...formData, status: e.target.value })}
            >
              <option value="active">Active</option>
              <option value="inactive">Inactive</option>
              <option value="maintenance">Maintenance</option>
            </select>
          </div>

          <div className="mt-6 flex justify-end gap-3">
            <button
              type="button"
              onClick={() => setIsModalOpen(false)}
              className="px-5 py-2.5 rounded-xl font-semibold text-text-secondary hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={isSubmitting}
              className="bg-accent-primary text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-accent-hover transition-colors disabled:opacity-70"
            >
              {isSubmitting ? "Saving..." : "Save Kiosk"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={executeConfirmAction}
        title={confirmState.type === "deactivate" ? "Deactivate Kiosk" : "Activate Kiosk"}
        message={
          confirmState.type === "deactivate"
            ? `Are you sure you want to deactivate "${confirmState.terminalName || "this kiosk"}"? This will prevent it from fetching live routes and making bookings.`
            : `Are you sure you want to activate "${confirmState.terminalName || "this kiosk"}"? It will resume booking and synchronization.`
        }
        confirmText={confirmState.type === "deactivate" ? "Yes, Deactivate" : "Yes, Activate"}
        variant={confirmState.type === "deactivate" ? "danger" : "success"}
      />
    </div>
  );
}

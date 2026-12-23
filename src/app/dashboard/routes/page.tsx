"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import RouteRoundedIcon from "@mui/icons-material/RouteRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import DesktopWindowsRoundedIcon from "@mui/icons-material/DesktopWindowsRounded";
import DeleteOutlineRoundedIcon from "@mui/icons-material/DeleteOutlineRounded";
import EventAvailableRoundedIcon from "@mui/icons-material/EventAvailableRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

interface AssignedBusItem {
  assignment_id: number;
  bus_id: number;
  bus_number: string;
  bus_type: string;
  total_seats: number;
  departure_time: string;
  is_active: boolean;
  trip_id: number | null;
}

interface AssignedKioskItem {
  kiosk_id: number;
  kiosk_code: string;
  terminal_name: string;
  source: string;
  location_name: string;
  status: string;
}

interface RouteData {
  id: number;
  route_code: string;
  source: string;
  destination: string;
  base_fare: number;
  is_active: boolean;
  assigned_buses?: AssignedBusItem[];
  assigned_kiosks?: AssignedKioskItem[];
}

interface BusOption {
  id: number;
  bus_number: string;
  bus_type: string;
  total_seats: number;
  is_active: boolean;
}

const formatBusType = (type?: string | null) => {
  if (!type) return "";
  const map: Record<string, string> = {
    ac_seater: "AC Seater",
    non_ac_seater: "Non-AC Seater",
    ac_sleeper: "AC Sleeper",
    volvo_multi_axle: "Volvo Multi-Axle",
    seater: "Seater",
    sleeper: "Sleeper",
    ac: "AC",
    non_ac: "Non-AC",
  };
  return map[type.toLowerCase()] || type;
};

export default function RoutesPage() {
  const { toast } = useToast();
  const [routes, setRoutes] = useState<RouteData[]>([]);
  const [buses, setBuses] = useState<BusOption[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingRoute, setEditingRoute] = useState<RouteData | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    route_code: "",
    source: "",
    destination: "",
    base_fare: 500,
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Assign Bus to Route Modal state
  const [isAssignModalOpen, setIsAssignModalOpen] = useState(false);
  const [routeForBusAssign, setRouteForBusAssign] = useState<RouteData | null>(null);
  const [assignFormData, setAssignFormData] = useState({
    bus_id: "",
    departure_time: "08:00",
    trip_duration: "8h",
  });
  const [isAssigningBus, setIsAssigningBus] = useState(false);

  // Confirmation modal state
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    type: "delete" | "activate" | "unassign" | null;
    routeId?: number | null;
    routeCode?: string;
    busId?: number | null;
    busNumber?: string;
  }>({ isOpen: false, type: null });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const [routesData, busesData] = await Promise.all([
        fetchApi("/routes"),
        fetchApi("/buses").catch(() => []),
      ]);
      setRoutes(routesData);
      setBuses(busesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const loadRoutes = async () => {
    try {
      const data = await fetchApi("/routes");
      setRoutes(data);
    } catch (err) {
      console.error(err);
    }
  };

  const handleOpenModal = (route?: RouteData) => {
    if (route) {
      setEditingRoute(route);
      setFormData({
        route_code: route.route_code,
        source: route.source,
        destination: route.destination,
        base_fare: route.base_fare,
      });
    } else {
      setEditingRoute(null);
      setFormData({ route_code: "", source: "", destination: "", base_fare: 100 });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingRoute) {
        await fetchApi(`/routes/${editingRoute.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast.success(`Route ${formData.route_code} updated successfully!`);
      } else {
        await fetchApi("/routes", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast.success(`New route ${formData.route_code} created successfully!`);
      }
      setIsModalOpen(false);
      loadRoutes();
    } catch (err: any) {
      toast.error(err.message || "Failed to save route");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (route: RouteData) => {
    setConfirmState({ isOpen: true, type: "delete", routeId: route.id, routeCode: route.route_code });
  };

  const handleActivate = (route: RouteData) => {
    setConfirmState({ isOpen: true, type: "activate", routeId: route.id, routeCode: route.route_code });
  };

  // Assign Bus to Route handlers
  const handleOpenAssignBus = (route: RouteData) => {
    setRouteForBusAssign(route);
    const assignedIds = new Set((route.assigned_buses || []).map((b) => b.bus_id));
    const availableBus = buses.find((b) => b.is_active && !assignedIds.has(b.id)) || buses[0];
    setAssignFormData({
      bus_id: availableBus ? String(availableBus.id) : "",
      departure_time: "08:00",
      trip_duration: "8h",
    });
    setIsAssignModalOpen(true);
  };

  const handleAssignBusSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!routeForBusAssign || !assignFormData.bus_id) {
      toast.warning("Please select a valid bus to assign");
      return;
    }
    setIsAssigningBus(true);
    try {
      await fetchApi(`/routes/${routeForBusAssign.id}/buses`, {
        method: "POST",
        body: JSON.stringify({
          bus_id: parseInt(assignFormData.bus_id),
          departure_time: assignFormData.departure_time,
          trip_duration: assignFormData.trip_duration,
        }),
      });
      toast.success("Bus assigned to route successfully!");
      setIsAssignModalOpen(false);
      loadRoutes();
    } catch (err: any) {
      toast.error(err.message || "Failed to assign bus to route");
    } finally {
      setIsAssigningBus(false);
    }
  };

  const handleUnassignBus = (routeId: number, busId: number, busNumber: string) => {
    setConfirmState({ isOpen: true, type: "unassign", routeId, busId, busNumber });
  };

  const executeConfirm = async () => {
    const { type, routeId, routeCode, busId, busNumber } = confirmState;
    if (type === "delete" && routeId) {
      try {
        await fetchApi(`/routes/${routeId}`, { method: "DELETE" });
        toast.success(`Route ${routeCode || ""} deactivated successfully`);
        loadRoutes();
      } catch (err: any) {
        toast.error(err.message || "Failed to deactivate route");
      }
    } else if (type === "activate" && routeId) {
      try {
        await fetchApi(`/routes/${routeId}/activate`, { method: "POST" });
        toast.success(`Route ${routeCode || ""} activated successfully`);
        loadRoutes();
      } catch (err: any) {
        toast.error(err.message || "Failed to activate route");
      }
    } else if (type === "unassign" && routeId && busId) {
      try {
        await fetchApi(`/routes/${routeId}/buses/${busId}`, { method: "DELETE" });
        toast.success(`Bus ${busNumber || ""} unassigned from route successfully`);
        loadRoutes();
      } catch (err: any) {
        toast.error(err.message || "Failed to unassign bus");
      }
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-3.5">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Route Network</h1>
          <p className="text-text-secondary text-sm mt-1">
            Configure sources, destinations, assign fleet buses, and monitor active kiosk terminals.
          </p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-accent-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:bg-accent-hover transition-colors flex items-center gap-1.5"
        >
          <AddRoundedIcon fontSize="small" />
          <span>Add Route</span>
        </button>
      </div>

      <div className="flex-1 min-h-0 overflow-y-auto [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full pr-2">
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {loading ? (
          <div className="col-span-full p-6 text-text-secondary text-center">Loading routes...</div>
        ) : (
          routes.map((route) => (
            <div
              key={route.id}
              className="bg-white rounded-2xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle flex flex-col gap-4 relative overflow-hidden group"
            >
              {/* Status Indicator */}
              <div
                className={`absolute top-0 left-0 w-1 h-full ${
                  route.is_active ? "bg-success" : "bg-danger"
                }`}
              ></div>

              {/* Card Header */}
              <div className="flex justify-between items-start">
                <span className="px-3 py-1 bg-accent-soft text-accent-primary border border-accent-border rounded-full text-xs font-bold tracking-wider uppercase">
                  {route.route_code}
                </span>
                <div className="flex items-center gap-1">
                  <button
                    onClick={() => handleOpenAssignBus(route)}
                    className="inline-flex items-center gap-1 text-xs font-semibold px-2.5 py-1 rounded-lg bg-accent-soft text-accent-primary hover:bg-accent-soft/80 border border-accent-border transition-colors"
                    title="Assign Bus to this Route"
                  >
                    <DirectionsBusRoundedIcon sx={{ fontSize: 14 }} />
                    <span>+ Bus</span>
                  </button>
                  <button
                    onClick={() => handleOpenModal(route)}
                    className="text-accent-primary text-xs hover:bg-accent-soft px-2 py-1 rounded-md transition-colors flex items-center gap-1 font-medium"
                    title="Edit Route"
                  >
                    <EditRoundedIcon sx={{ fontSize: 14 }} />
                    <span>Edit</span>
                  </button>
                  {route.is_active ? (
                    <button
                      onClick={() => handleDelete(route)}
                      className="text-danger text-xs hover:bg-red-500/10 px-2 py-1 rounded-md transition-colors flex items-center gap-1 font-medium cursor-pointer"
                      title="Deactivate Route"
                    >
                      <BlockRoundedIcon sx={{ fontSize: 14 }} />
                    </button>
                  ) : (
                    <button
                      onClick={() => handleActivate(route)}
                      className="text-success text-xs hover:bg-emerald-500/10 px-2 py-1 rounded-md transition-colors flex items-center gap-1 font-medium cursor-pointer"
                      title="Activate Route"
                    >
                      <CheckCircleRoundedIcon sx={{ fontSize: 14 }} />
                    </button>
                  )}
                </div>
              </div>

              {/* Source & Destination */}
              <div className="flex items-center justify-between gap-4 py-1">
                <div className="flex-1">
                  <div className="text-xs text-text-secondary mb-0.5 uppercase tracking-wider font-semibold">
                    Origin
                  </div>
                  <div className="font-bold text-text-primary text-base">{route.source}</div>
                </div>
                <div className="w-7 h-7 rounded-full bg-gray-50 flex items-center justify-center text-gray-400 shrink-0 shadow-sm border border-gray-100">
                  <ArrowForwardRoundedIcon sx={{ fontSize: 14 }} />
                </div>
                <div className="flex-1 text-right">
                  <div className="text-xs text-text-secondary mb-0.5 uppercase tracking-wider font-semibold">
                    Destination
                  </div>
                  <div className="font-bold text-text-primary text-base">{route.destination}</div>
                </div>
              </div>

              {/* Base Fare */}
              <div className="flex justify-between items-center bg-gray-50/60 px-3 py-1.5 rounded-lg border border-gray-100">
                <span className="text-text-secondary text-xs font-medium">Standard Fare</span>
                <span className="font-black text-lg text-accent-primary">₹{route.base_fare}</span>
              </div>

              {/* Assigned Buses Section */}
              <div className="border-t border-gray-100 pt-3 flex flex-col gap-2">
                <div className="flex items-center justify-between text-xs font-semibold text-text-secondary">
                  <span className="flex items-center gap-1 text-text-primary">
                    <DirectionsBusRoundedIcon sx={{ fontSize: 15 }} className="text-accent-primary" />
                    <span>Assigned Buses ({route.assigned_buses?.length || 0})</span>
                  </span>
                  <button
                    onClick={() => handleOpenAssignBus(route)}
                    className="text-accent-primary hover:underline flex items-center gap-0.5 font-medium"
                  >
                    <AddRoundedIcon sx={{ fontSize: 13 }} />
                    <span>Assign</span>
                  </button>
                </div>

                {route.assigned_buses && route.assigned_buses.length > 0 ? (
                  <div className="space-y-1.5 max-h-36 overflow-y-auto pr-1">
                    {route.assigned_buses.map((bus) => (
                      <div
                        key={bus.assignment_id}
                        className="bg-gray-50/80 hover:bg-accent-soft/40 p-2 rounded-lg border border-gray-100 flex items-center justify-between transition-colors text-xs"
                      >
                        <div className="flex flex-col gap-0.5 min-w-0">
                          <div className="flex items-center gap-1.5 font-bold text-text-primary">
                            <span className="truncate">{bus.bus_number}</span>
                            <span className="px-1.5 py-0.2 rounded text-[10px] uppercase font-semibold bg-gray-200 text-gray-700">
                              {formatBusType(bus.bus_type)}
                            </span>
                          </div>
                          <div className="flex items-center gap-2 text-text-secondary text-[11px]">
                            <span className="flex items-center gap-0.5 font-medium text-text-primary">
                              <AccessTimeRoundedIcon sx={{ fontSize: 12 }} />
                              {bus.departure_time}
                            </span>
                            <span>•</span>
                            <span>{bus.total_seats} seats</span>
                            {bus.trip_id && (
                              <>
                                <span>•</span>
                                <span className="flex items-center gap-0.5 text-emerald-600 font-semibold">
                                  <EventAvailableRoundedIcon sx={{ fontSize: 11 }} />
                                  Live Today
                                </span>
                              </>
                            )}
                          </div>
                        </div>
                        <button
                          onClick={() => handleUnassignBus(route.id, bus.bus_id, bus.bus_number)}
                          className="text-gray-400 hover:text-danger hover:bg-red-50 p-1 rounded transition-colors ml-2 shrink-0"
                          title="Unassign Bus"
                        >
                          <DeleteOutlineRoundedIcon sx={{ fontSize: 16 }} />
                        </button>
                      </div>
                    ))}
                  </div>
                ) : (
                  <div className="p-2.5 bg-amber-50/50 rounded-lg border border-amber-100/60 text-xs text-amber-700 flex items-center justify-between">
                    <span>No bus scheduled yet</span>
                    <button
                      onClick={() => handleOpenAssignBus(route)}
                      className="text-[11px] font-bold underline hover:text-amber-800"
                    >
                      + Assign
                    </button>
                  </div>
                )}
              </div>

              {/* Assigned Kiosks Section */}
              <div className="border-t border-gray-100 pt-2.5 flex flex-col gap-1.5">
                <div className="flex items-center justify-between text-xs font-semibold text-text-secondary">
                  <span className="flex items-center gap-1 text-text-primary">
                    <DesktopWindowsRoundedIcon sx={{ fontSize: 14 }} className="text-gray-500" />
                    <span>Terminals at Origin ({route.assigned_kiosks?.length || 0})</span>
                  </span>
                </div>

                {route.assigned_kiosks && route.assigned_kiosks.length > 0 ? (
                  <div className="flex flex-wrap gap-1.5">
                    {route.assigned_kiosks.map((kiosk) => (
                      <span
                        key={kiosk.kiosk_id}
                        className="inline-flex items-center gap-1 px-2 py-0.5 rounded-md bg-gray-100 text-gray-700 text-[11px] font-medium"
                      >
                        <span
                          className={`w-1.5 h-1.5 rounded-full ${
                            kiosk.status === "active" ? "bg-success" : "bg-warning"
                          }`}
                        ></span>
                        {kiosk.kiosk_code}
                      </span>
                    ))}
                  </div>
                ) : (
                  <div className="text-[11px] text-text-secondary italic">
                    No kiosks currently deployed in {route.source}.
                  </div>
                )}
              </div>
            </div>
          ))
        )}
        
        {!loading && routes.length === 0 && (
          <div className="col-span-full p-16 text-center bg-white border border-dashed border-border-subtle rounded-3xl flex flex-col items-center">
            <RouteRoundedIcon sx={{ fontSize: 48 }} className="text-gray-300 mb-2" />
            <p className="text-text-secondary mb-4">No routes have been configured yet.</p>
            <button onClick={() => handleOpenModal()} className="text-accent-primary font-semibold hover:underline">
              Create your first route
            </button>
          </div>
        )}
      </div>
      </div>

      {/* Add/Edit Route Modal */}
      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingRoute ? "Edit Route" : "Add New Route"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">Route Code</label>
            <input
              required
              type="text"
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
              value={formData.route_code}
              onChange={(e) => setFormData({ ...formData, route_code: e.target.value.toUpperCase() })}
              placeholder="e.g. BLR-MYS-01"
            />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1">Origin City (Source)</label>
              <input
                required
                type="text"
                className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                value={formData.source}
                onChange={(e) => setFormData({ ...formData, source: e.target.value })}
                placeholder="e.g. Bangalore"
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1">Destination City</label>
              <input
                required
                type="text"
                className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                value={formData.destination}
                onChange={(e) => setFormData({ ...formData, destination: e.target.value })}
                placeholder="e.g. Mysore"
              />
            </div>
          </div>
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">Base Fare (₹)</label>
            <input
              required
              type="number"
              min="0"
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
              value={formData.base_fare}
              onChange={(e) => setFormData({ ...formData, base_fare: parseFloat(e.target.value) || 0 })}
            />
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
              {isSubmitting ? "Saving..." : "Save Route"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Assign Bus to Route Modal */}
      <Modal
        isOpen={isAssignModalOpen}
        onClose={() => setIsAssignModalOpen(false)}
        title="Assign Bus to Route"
      >
        {routeForBusAssign && (
          <form onSubmit={handleAssignBusSubmit} className="flex flex-col gap-4">
            {/* Route Summary Header */}
            <div className="p-3 bg-accent-soft/70 border border-accent-border rounded-xl flex items-center justify-between">
              <div>
                <span className="text-xs font-bold text-accent-primary uppercase tracking-wider">
                  {routeForBusAssign.route_code}
                </span>
                <div className="font-bold text-text-primary text-sm mt-0.5">
                  {routeForBusAssign.source} → {routeForBusAssign.destination}
                </div>
              </div>
              <span className="text-xs font-bold bg-white text-accent-primary px-2.5 py-1 rounded-lg shadow-sm border border-accent-border">
                ₹{routeForBusAssign.base_fare} Fare
              </span>
            </div>

            {/* Select Bus */}
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1">
                Select Fleet Bus
              </label>
              <select
                required
                className="w-full px-4 py-2.5 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
                value={assignFormData.bus_id}
                onChange={(e) => setAssignFormData({ ...assignFormData, bus_id: e.target.value })}
              >
                <option value="">-- Choose an active bus --</option>
                {buses
                  .filter((b) => b.is_active)
                  .map((b) => (
                    <option key={b.id} value={b.id}>
                      {b.bus_number} — {formatBusType(b.bus_type)} ({b.total_seats} Seats)
                    </option>
                  ))}
              </select>
            </div>

            {/* Departure Time & Trip Duration */}
            <div className="grid grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">
                  Departure Time
                </label>
                <input
                  required
                  type="time"
                  className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
                  value={assignFormData.departure_time}
                  onChange={(e) =>
                    setAssignFormData({ ...assignFormData, departure_time: e.target.value })
                  }
                />
              </div>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">
                  Estimated Trip Duration
                </label>
                <input
                  required
                  type="text"
                  className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary text-sm"
                  value={assignFormData.trip_duration}
                  onChange={(e) =>
                    setAssignFormData({ ...assignFormData, trip_duration: e.target.value })
                  }
                  placeholder="e.g. 6h 30m"
                />
              </div>
            </div>

            {/* Inventory sync note */}
            <div className="p-3 bg-emerald-50 rounded-xl border border-emerald-100 text-xs text-emerald-800 flex items-start gap-2">
              <EventAvailableRoundedIcon sx={{ fontSize: 16 }} className="text-emerald-600 mt-0.5 shrink-0" />
              <span>
                Assigning this bus will automatically create and schedule today&apos;s trip so that kiosks at{" "}
                <strong>{routeForBusAssign.source}</strong> immediately receive live ticket booking inventory.
              </span>
            </div>

            {/* Actions */}
            <div className="mt-4 flex justify-end gap-3">
              <button
                type="button"
                onClick={() => setIsAssignModalOpen(false)}
                className="px-5 py-2.5 rounded-xl font-semibold text-text-secondary hover:bg-gray-100 transition-colors"
              >
                Cancel
              </button>
              <button
                type="submit"
                disabled={isAssigningBus}
                className="bg-accent-primary text-white px-6 py-2.5 rounded-xl font-semibold hover:bg-accent-hover transition-colors disabled:opacity-70 flex items-center gap-1.5"
              >
                <DirectionsBusRoundedIcon sx={{ fontSize: 18 }} />
                <span>{isAssigningBus ? "Assigning..." : "Assign Bus & Schedule"}</span>
              </button>
            </div>
          </form>
        )}
      </Modal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, type: null })}
        onConfirm={executeConfirm}
        title={
          confirmState.type === "delete"
            ? "Deactivate Route"
            : confirmState.type === "activate"
            ? "Activate Route"
            : "Unassign Bus"
        }
        message={
          confirmState.type === "delete"
            ? `Are you sure you want to deactivate route ${confirmState.routeCode || ""}? This will stop future automatic trip generation.`
            : confirmState.type === "activate"
            ? `Are you sure you want to activate route ${confirmState.routeCode || ""}? It will become active for scheduling and assignments.`
            : `Are you sure you want to unassign bus ${confirmState.busNumber || ""} from this route?`
        }
        confirmText={
          confirmState.type === "delete"
            ? "Yes, Deactivate"
            : confirmState.type === "activate"
            ? "Yes, Activate"
            : "Yes, Unassign"
        }
        variant={
          confirmState.type === "delete"
            ? "danger"
            : confirmState.type === "activate"
            ? "success"
            : "warning"
        }
      />
    </div>
  );
}

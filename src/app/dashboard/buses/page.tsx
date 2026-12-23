"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import VisibilityRoundedIcon from "@mui/icons-material/VisibilityRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import RestartAltRoundedIcon from "@mui/icons-material/RestartAltRounded";
import EventSeatRoundedIcon from "@mui/icons-material/EventSeatRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import CheckCircleRoundedIcon from "@mui/icons-material/CheckCircleRounded";

interface Bus {
  id: number;
  bus_number: string;
  total_seats: number;
  bus_type: string;
  is_active: boolean;
  available_seats?: number;
  booked_seats?: number;
  held_seats?: number;
  has_trip_today?: boolean;
  trip_id?: number | null;
  route_name?: string | null;
}

const BUS_TYPE_OPTIONS = [
  { value: "ac_seater", label: "AC Seater" },
  { value: "non_ac_seater", label: "Non-AC Seater" },
  { value: "ac_sleeper", label: "AC Sleeper" },
  { value: "volvo_multi_axle", label: "Volvo Multi-Axle" },
];

const formatBusType = (type?: string | null) => {
  if (!type) return "N/A";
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

export default function BusesPage() {
  const { toast } = useToast();
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingBus, setEditingBus] = useState<Bus | null>(null);

  // Form state
  const [formData, setFormData] = useState({
    bus_number: "",
    total_seats: 40,
    bus_type: "ac_seater",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  // Layout Modal state
  const [isLayoutOpen, setIsLayoutOpen] = useState(false);
  const [layoutData, setLayoutData] = useState<any>(null);
  const [layoutLoading, setLayoutLoading] = useState(false);

  // Release Seats Modal state
  const [releaseModalBus, setReleaseModalBus] = useState<Bus | null>(null);
  const [isReleasing, setIsReleasing] = useState(false);

  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    id: number | null;
    type: "deactivate" | "activate";
    busNumber?: string;
  }>({ isOpen: false, id: null, type: "deactivate" });

  useEffect(() => {
    loadBuses();
  }, []);

  const loadBuses = async () => {
    try {
      const data = await fetchApi("/buses");
      setBuses(data);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (bus?: Bus) => {
    if (bus) {
      setEditingBus(bus);
      setFormData({
        bus_number: bus.bus_number,
        total_seats: bus.total_seats,
        bus_type: bus.bus_type,
      });
    } else {
      setEditingBus(null);
      setFormData({ bus_number: "", total_seats: 40, bus_type: "ac_seater" });
    }
    setIsModalOpen(true);
  };

  const handleViewLayout = async (bus: Bus) => {
    setIsLayoutOpen(true);
    setLayoutLoading(true);
    setLayoutData(null);
    try {
      const data = await fetchApi(`/buses/${bus.id}/layout`);
      setLayoutData(data);
    } catch (err: any) {
      toast.error(err.message || "Failed to load layout");
      setIsLayoutOpen(false);
    } finally {
      setLayoutLoading(false);
    }
  };

  const handleConfirmRelease = async () => {
    if (!releaseModalBus) return;
    setIsReleasing(true);
    try {
      const res = await fetchApi(`/buses/${releaseModalBus.id}/release-seats`, {
        method: "POST",
      });
      toast.success(res.message || `All seats for bus ${releaseModalBus.bus_number} have been released!`);
      const targetBus = releaseModalBus;
      setReleaseModalBus(null);

      // Refresh layout if open for this bus
      if (isLayoutOpen && layoutData && layoutData.bus_number === targetBus.bus_number) {
        handleViewLayout(targetBus);
      }

      await loadBuses();
    } catch (err: any) {
      toast.error(err.message || "Failed to release seats");
    } finally {
      setIsReleasing(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingBus) {
        await fetchApi(`/buses/${editingBus.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast.success(`Bus ${formData.bus_number} updated successfully!`);
      } else {
        await fetchApi("/buses", {
          method: "POST",
          body: JSON.stringify(formData),
        });
        toast.success(`New bus ${formData.bus_number} created successfully!`);
      }
      setIsModalOpen(false);
      loadBuses();
    } catch (err: any) {
      toast.error(err.message || "Failed to save bus");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleDelete = (bus: Bus) => {
    setConfirmState({ isOpen: true, id: bus.id, type: "deactivate", busNumber: bus.bus_number });
  };

  const handleActivate = (bus: Bus) => {
    setConfirmState({ isOpen: true, id: bus.id, type: "activate", busNumber: bus.bus_number });
  };

  const executeConfirmAction = async () => {
    const { id, type, busNumber } = confirmState;
    if (!id) return;
    try {
      if (type === "deactivate") {
        await fetchApi(`/buses/${id}`, { method: "DELETE" });
        toast.success(`Bus ${busNumber || ""} deactivated successfully`);
      } else {
        await fetchApi(`/buses/${id}/activate`, { method: "POST" });
        toast.success(`Bus ${busNumber || ""} activated successfully`);
      }
      loadBuses();
    } catch (err: any) {
      toast.error(err.message || `Failed to ${type} bus`);
    }
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-3.5">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Fleet Management</h1>
          <p className="text-text-secondary text-sm mt-1">Manage buses, check live leftover seats, and release seats upon destination arrival.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-accent-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:bg-accent-hover transition-colors flex items-center gap-1.5"
        >
          <AddRoundedIcon fontSize="small" />
          <span>Add Bus</span>
        </button>
      </div>


      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle overflow-hidden flex flex-col w-full flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-md z-10 border-b border-border-subtle shadow-sm">
              <tr>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">ID</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Bus Number</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Capacity</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Leftover Seats</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Type</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Status</th>
              <th className="p-4 text-right text-text-secondary font-semibold text-xs tracking-wider uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={6} className="p-10 text-center text-text-secondary">Loading buses...</td></tr>
            ) : buses.map((bus) => {
              const avail = bus.available_seats ?? bus.total_seats;
              const hasTrip = bus.has_trip_today;
              const isFull = avail === 0;
              const isLow = avail > 0 && avail < 10;

              return (
                <tr key={bus.id} className="border-b border-gray-50 transition-colors duration-200 hover:bg-accent-soft/30">
                  <td className="p-4 text-text-secondary font-bold text-sm">#{bus.id}</td>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent-primary">
                        <DirectionsBusRoundedIcon fontSize="small" />
                      </div>
                      <div>
                        <span className="font-bold text-text-primary block">{bus.bus_number}</span>
                        {bus.route_name && (
                          <span className="text-[11px] text-text-secondary font-medium block">
                            {bus.route_name}
                          </span>
                        )}
                      </div>
                    </div>
                  </td>
                  <td className="p-4 text-text-secondary font-medium">{bus.total_seats} seats</td>

                  {/* Leftover Seats Column */}
                  <td className="p-4">
                    {hasTrip ? (
                      <div className="flex flex-col gap-1 items-start">
                        <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${isFull
                            ? "bg-red-50 text-danger border border-red-200"
                            : isLow
                              ? "bg-amber-50 text-amber-700 border border-amber-200"
                              : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                          }`}>
                          <EventSeatRoundedIcon sx={{ fontSize: 14 }} />
                          <span>{avail} / {bus.total_seats} Left</span>
                        </span>
                        <div className="w-24 bg-gray-100 rounded-full h-1.5 overflow-hidden">
                          <div
                            className={`h-full rounded-full ${isFull ? 'bg-danger' : isLow ? 'bg-amber-500' : 'bg-emerald-500'}`}
                            style={{ width: `${Math.min(100, (avail / bus.total_seats) * 100)}%` }}
                          />
                        </div>
                      </div>
                    ) : (
                      <div className="flex flex-col items-start">
                        <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-gray-100 text-text-secondary">
                          <EventSeatRoundedIcon sx={{ fontSize: 13 }} />
                          <span>{bus.total_seats} Available</span>
                        </span>
                        <span className="text-[10px] text-text-secondary mt-0.5">No trip today</span>
                      </div>
                    )}
                  </td>

                  <td className="p-4">
                    <span className="px-3 py-1 bg-gray-100 rounded-full text-xs font-semibold text-text-primary">
                      {formatBusType(bus.bus_type)}
                    </span>
                  </td>
                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold ${bus.is_active ? "bg-emerald-50 text-success border border-emerald-200" : "bg-red-50 text-danger border border-red-200"
                      }`}>
                      {bus.is_active ? "Active" : "Inactive"}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => handleViewLayout(bus)}
                      className="inline-flex items-center gap-1 text-accent-primary hover:text-accent-hover hover:bg-accent-soft font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors"
                      title="View seating chart"
                    >
                      <VisibilityRoundedIcon sx={{ fontSize: 15 }} />
                      <span>Layout</span>
                    </button>

                    {/* Release All Seats Button */}
                    <button
                      onClick={() => setReleaseModalBus(bus)}
                      disabled={!bus.has_trip_today}
                      title={bus.has_trip_today ? "Release all seats for new passenger bookings upon arrival" : "No active trip scheduled today"}
                      className={`inline-flex items-center gap-1 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors ${bus.has_trip_today
                          ? "text-amber-700 hover:text-amber-900 bg-amber-50 hover:bg-amber-100 border border-amber-200 shadow-sm cursor-pointer"
                          : "text-gray-400 bg-gray-50 border border-gray-200 opacity-60 cursor-not-allowed"
                        }`}
                    >
                      <RestartAltRoundedIcon sx={{ fontSize: 15 }} />
                      <span>Release Seats</span>
                    </button>

                    <button
                      onClick={() => handleOpenModal(bus)}
                      className="inline-flex items-center gap-1 text-accent-primary hover:text-accent-hover hover:bg-accent-soft font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <EditRoundedIcon sx={{ fontSize: 15 }} />
                      <span>Edit</span>
                    </button>
                    {bus.is_active ? (
                      <button
                        onClick={() => handleDelete(bus)}
                        className="inline-flex items-center gap-1 text-danger hover:text-red-700 hover:bg-red-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <BlockRoundedIcon sx={{ fontSize: 15 }} />
                        <span>Deactivate</span>
                      </button>
                    ) : (
                      <button
                        onClick={() => handleActivate(bus)}
                        className="inline-flex items-center gap-1 text-emerald-600 hover:text-emerald-700 hover:bg-emerald-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                      >
                        <CheckCircleRoundedIcon sx={{ fontSize: 15 }} />
                        <span>Activate</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && buses.length === 0 && (
              <tr><td colSpan={7} className="p-10 text-center text-text-secondary">No buses found. Add one to get started.</td></tr>
            )}
          </tbody>
        </table>
      </div>
    </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingBus ? "Edit Bus" : "Add New Bus"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1">Bus Number (License Plate)</label>
            <input
              required
              type="text"
              className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
              value={formData.bus_number}
              onChange={e => setFormData({ ...formData, bus_number: e.target.value })}
              placeholder="e.g. TH-01-SR-1234"
            />
          </div>
          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1">Capacity (Total Seats)</label>
              <input
                required
                type="number"
                min="10"
                max="100"
                className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                value={formData.total_seats}
                onChange={e => setFormData({ ...formData, total_seats: parseInt(e.target.value) || 0 })}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1">Bus Type</label>
              <select
                className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                value={formData.bus_type}
                onChange={e => setFormData({ ...formData, bus_type: e.target.value })}
              >
                {BUS_TYPE_OPTIONS.map(option => (
                  <option key={option.value} value={option.value}>
                    {option.label}
                  </option>
                ))}
              </select>
            </div>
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
              {isSubmitting ? "Saving..." : "Save Bus"}
            </button>
          </div>
        </form>
      </Modal>

      {/* Release Seats Confirmation Modal */}
      <Modal
        isOpen={!!releaseModalBus}
        onClose={() => !isReleasing && setReleaseModalBus(null)}
        title="Release All Bus Seats"
        maxWidth="max-w-lg"
      >
        <div className="flex flex-col gap-4">
          <div className="p-4 bg-amber-50 rounded-2xl border border-amber-200 flex items-start gap-3 text-amber-900">
            <div className="p-2 rounded-xl bg-amber-100 text-amber-800 shrink-0 mt-0.5">
              <RestartAltRoundedIcon sx={{ fontSize: 24 }} />
            </div>
            <div>
              <h4 className="font-bold text-sm text-amber-950">Release Seats for Bus {releaseModalBus?.bus_number}?</h4>
              <p className="text-xs text-amber-800 mt-1 leading-relaxed">
                Use this when the bus arrives at its destination early or on schedule. It clears all occupied seats so new passengers can book tickets immediately from kiosks.
              </p>
            </div>
          </div>

          <div className="bg-gray-50 rounded-2xl p-4 border border-border-subtle text-xs space-y-2.5 text-text-secondary">
            <div className="flex justify-between">
              <span className="font-medium">Bus Number:</span>
              <span className="font-bold text-text-primary">{releaseModalBus?.bus_number}</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Total Capacity:</span>
              <span className="font-bold text-text-primary">{releaseModalBus?.total_seats} seats</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Currently Available:</span>
              <span className="font-bold text-emerald-600">{releaseModalBus?.available_seats ?? releaseModalBus?.total_seats} seats</span>
            </div>
            <div className="flex justify-between">
              <span className="font-medium">Previously Booked:</span>
              <span className="font-bold text-text-primary">{releaseModalBus?.booked_seats ?? 0} seats</span>
            </div>
            <div className="pt-2.5 border-t border-gray-200 text-emerald-700 font-semibold flex items-center gap-1.5">
              <CheckCircleOutlineRoundedIcon sx={{ fontSize: 16 }} />
              <span>Existing passenger tickets remain confirmed and will NOT be cancelled.</span>
            </div>
          </div>

          <div className="flex justify-end gap-3 mt-2">
            <button
              type="button"
              disabled={isReleasing}
              onClick={() => setReleaseModalBus(null)}
              className="px-5 py-2.5 rounded-xl font-semibold text-text-secondary hover:bg-gray-100 transition-colors"
            >
              Cancel
            </button>
            <button
              type="button"
              disabled={isReleasing}
              onClick={handleConfirmRelease}
              className="bg-amber-600 hover:bg-amber-700 text-white px-5 py-2.5 rounded-xl font-semibold transition-colors flex items-center gap-2 shadow-md shadow-amber-600/20 disabled:opacity-70"
            >
              <RestartAltRoundedIcon sx={{ fontSize: 18 }} />
              <span>{isReleasing ? "Releasing Seats..." : "Yes, Release All Seats"}</span>
            </button>
          </div>
        </div>
      </Modal>

      {/* Layout Viewer Modal */}
      <Modal
        isOpen={isLayoutOpen}
        onClose={() => setIsLayoutOpen(false)}
        title="Bus Seat Layout"
        maxWidth="max-w-4xl"
      >
        <div className="flex flex-col gap-6">
          {layoutLoading ? (
            <p className="text-center py-10 text-text-secondary">Loading layout...</p>
          ) : layoutData ? (
            <>
              <div className="flex flex-wrap justify-between items-center bg-gray-50 p-4 rounded-xl border border-border-subtle gap-4">
                <div>
                  <p className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Bus Number</p>
                  <p className="font-bold text-text-primary text-base">{layoutData.bus_number}</p>
                </div>
                <div>
                  <p className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Leftover Seats</p>
                  <p className="font-bold text-emerald-600 text-base">
                    {layoutData.available_seats_count ?? layoutData.available_seats ?? (layoutData.total_seats - (layoutData.occupied_seats?.length || 0) - (layoutData.held_seats?.length || 0))} / {layoutData.total_seats} Left
                  </p>
                </div>
                <div className="text-right flex items-center gap-3">
                  <div>
                    <p className="text-xs text-text-secondary font-semibold uppercase tracking-wider">Trip Status</p>
                    <p className={`font-bold text-sm ${layoutData.has_trip_today ? 'text-success' : 'text-text-secondary'}`}>
                      {layoutData.has_trip_today ? 'Active Today' : 'No Trip Today'}
                    </p>
                  </div>
                  {layoutData.has_trip_today && (
                    <button
                      onClick={() => {
                        const foundBus = buses.find(b => b.bus_number === layoutData.bus_number);
                        if (foundBus) setReleaseModalBus(foundBus);
                      }}
                      className="bg-amber-500 hover:bg-amber-600 text-white text-xs font-semibold px-3 py-2 rounded-xl flex items-center gap-1.5 transition-colors shadow-sm"
                    >
                      <RestartAltRoundedIcon sx={{ fontSize: 16 }} />
                      <span>Release All Seats</span>
                    </button>
                  )}
                </div>
              </div>

              {/* Legend */}
              <div className="flex flex-col items-center gap-2">
                <div className="flex items-center justify-center gap-6 text-sm">
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-white border border-gray-200 shadow-sm"></div>
                    <span className="text-text-secondary font-medium">Available</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-gray-300 border border-gray-400"></div>
                    <span className="text-text-secondary font-medium">Occupied</span>
                  </div>
                  <div className="flex items-center gap-2">
                    <div className="w-5 h-5 rounded bg-orange-200 border border-orange-300"></div>
                    <span className="text-text-secondary font-medium">Held (Pending)</span>
                  </div>
                </div>

                {/* Seat Numbers Summary Chips */}
                <div className="flex flex-wrap items-center justify-center gap-2 mt-1">
                  {layoutData.occupied_seats && layoutData.occupied_seats.length > 0 ? (
                    <span className="px-2.5 py-1 rounded-lg bg-gray-100 text-gray-700 text-xs font-semibold border border-gray-300">
                      Occupied ({layoutData.occupied_seats_count ?? layoutData.occupied_seats.length}): Seats {layoutData.occupied_seats.join(", ")}
                    </span>
                  ) : (
                    <span className="px-2.5 py-1 rounded-lg bg-gray-50 text-gray-500 text-xs font-medium border border-gray-200">
                      Occupied: None
                    </span>
                  )}

                  {layoutData.held_seats && layoutData.held_seats.length > 0 && (
                    <span className="px-2.5 py-1 rounded-lg bg-orange-50 text-orange-800 text-xs font-semibold border border-orange-200">
                      Held ({layoutData.held_seats_count ?? layoutData.held_seats.length}): Seats {layoutData.held_seats.join(", ")}
                    </span>
                  )}

                  <span className="px-2.5 py-1 rounded-lg bg-emerald-50 text-emerald-800 text-xs font-semibold border border-emerald-200">
                    Free ({layoutData.available_seats_count ?? layoutData.available_seats}): {layoutData.available_seats_count ?? layoutData.available_seats} Available
                  </span>
                </div>
              </div>

              {/* Graphical Bus Layout (2x2) Horizontal */}
              <div className="w-full overflow-x-auto pb-4">
                <div className="flex justify-between items-center text-xs font-semibold text-text-secondary px-4 mb-2">
                  <span className="flex items-center gap-1">◀ Rear of Bus</span>
                  <span className="flex items-center gap-1">Front of Bus (Driver) ▶</span>
                </div>

                <div className="min-w-max mx-auto bg-gray-100 rounded-2xl rounded-r-3xl p-6 pr-28 border-4 border-gray-300 shadow-inner relative flex items-center">
                  {/* Front Cabin Area (Driver on right side of vehicle / bottom-right, Door on left side / top-right) */}
                  <div className="absolute right-4 top-6 bottom-6 w-20 flex flex-col justify-between items-center pointer-events-none border-l-2 border-dashed border-gray-300 pl-3">
                    {/* Passenger Door / Entry (Top Right - Left side of bus) */}
                    <div className="flex flex-col items-center">
                      <div className="px-2 py-1 bg-emerald-100 border border-emerald-300 rounded text-[10px] font-bold text-emerald-800 flex items-center gap-1 shadow-sm">
                        <span>DOOR</span>
                        <span className="text-xs">🚪</span>
                      </div>
                      <span className="text-[9px] text-gray-500 font-medium mt-0.5">Entry</span>
                    </div>

                    {/* Windshield / Direction Indicator */}
                    <div className="text-[10px] font-extrabold tracking-widest text-gray-400 uppercase flex items-center gap-1">
                      <span>FRONT</span>
                      <span className="text-xs">▶</span>
                    </div>

                    {/* Driver & Steering Wheel Area (Bottom Right - Right side of vehicle) */}
                    <div className="flex flex-col items-center">
                      <div className="w-11 h-11 rounded-full bg-slate-800 border-2 border-slate-600 shadow-md flex items-center justify-center relative">
                        {/* 3-Spoke Steering Wheel SVG */}
                        <svg className="w-7 h-7 text-white" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                          <circle cx="12" cy="12" r="9" />
                          <circle cx="12" cy="12" r="2.5" fill="currentColor" fillOpacity="0.4" />
                          <line x1="12" y1="3" x2="12" y2="9.5" strokeWidth="2.5" />
                          <line x1="3.5" y1="14" x2="9.5" y2="12" strokeWidth="2.5" />
                          <line x1="20.5" y1="14" x2="14.5" y2="12" strokeWidth="2.5" />
                        </svg>
                      </div>
                      <span className="text-[10px] font-bold text-slate-700 mt-1 uppercase tracking-tight">Driver</span>
                    </div>
                  </div>

                  {/* Seat Grid: 5 Rows (Row 1-2: Door side, Row 3: Aisle, Row 4-5: Driver side) */}
                  <div className="grid grid-rows-5 grid-flow-col gap-x-3 gap-y-3">
                    {(() => {
                      const totalSeats = layoutData.total_seats;
                      const bottomSeatsCount = Array.from({ length: totalSeats }).filter((_, i) => i % 4 === 0 || i % 4 === 1).length;
                      const topSeatsCount = totalSeats - bottomSeatsCount;
                      const bottomCols = Math.ceil(bottomSeatsCount / 2);
                      const topCols = Math.ceil(topSeatsCount / 2);

                      const occupiedSet = new Set<number>(layoutData.occupied_seats || layoutData.occupied_seat_numbers || []);
                      const heldSet = new Set<number>(layoutData.held_seats || layoutData.held_seat_numbers || []);

                      return Array.from({ length: totalSeats }).map((_, idx) => {
                        const seatNum = idx + 1;
                        const isOccupied = occupiedSet.has(seatNum);
                        const isHeld = heldSet.has(seatNum);

                        // In each column of 4 seats, start numbering from the steering side (driver side = rows 5 & 4):
                        // idx % 4 == 0: Seat 1 -> Row 5 (Driver Window, right next to steering wheel)
                        // idx % 4 == 1: Seat 2 -> Row 4 (Driver Aisle)
                        // idx % 4 == 2: Seat 3 -> Row 2 (Door Aisle)
                        // idx % 4 == 3: Seat 4 -> Row 1 (Door Window)
                        const posInCol = idx % 4;
                        const rowMap = [5, 4, 2, 1];
                        const row = rowMap[posInCol];

                        const isTopRow = row === 1 || row === 2;
                        const pairIdx = Math.floor(idx / 4);

                        // Bottom rows (driver side) start at the front (bottomCols) down to 1 (rear)
                        // Top rows (door side) align to the rear (Column 1), leaving extra space at the front side (near door)
                        const col = isTopRow 
                          ? (topCols - pairIdx) 
                          : (bottomCols - pairIdx);

                        const isWindow = row === 1 || row === 5;
                        const seatType = isWindow ? "Window" : "Aisle";

                        let seatClasses = "w-10 h-10 rounded-l-xl rounded-r flex items-center justify-center text-xs font-bold shadow-sm transition-transform hover:scale-105 cursor-pointer ";

                        if (isOccupied) {
                          seatClasses += "bg-gray-300 text-gray-700 border border-gray-400";
                        } else if (isHeld) {
                          seatClasses += "bg-orange-200 text-orange-800 border border-orange-300";
                        } else {
                          seatClasses += "bg-white text-text-primary border border-gray-200 hover:border-accent-primary";
                        }

                      return (
                        <div key={seatNum} style={{ gridColumn: col, gridRow: row }}>
                          <div
                            className={seatClasses}
                            title={`Seat ${seatNum} • ${seatType} (${isOccupied ? 'Occupied (Booked)' : isHeld ? 'Held (Pending)' : 'Available (Free)'})`}
                          >
                            {seatNum}
                          </div>
                        </div>
                      );
                    });
                  })()}
                  </div>
                </div>
              </div>

              <div className="text-center text-sm text-text-secondary">
                Total Seats: {layoutData.total_seats} | Leftover: {layoutData.available_seats_count ?? layoutData.available_seats} | Occupied: {layoutData.occupied_seats_count ?? layoutData.occupied_seats?.length ?? 0} | Held: {layoutData.held_seats_count ?? layoutData.held_seats?.length ?? 0}
              </div>
            </>
          ) : null}
        </div>
      </Modal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState((prev) => ({ ...prev, isOpen: false }))}
        onConfirm={executeConfirmAction}
        title={confirmState.type === "deactivate" ? "Deactivate Bus" : "Activate Bus"}
        message={
          confirmState.type === "deactivate"
            ? `Are you sure you want to deactivate bus ${confirmState.busNumber || ""}? This bus will no longer be available for route assignments or trips.`
            : `Are you sure you want to activate bus ${confirmState.busNumber || ""}? This bus will become available for route assignments and trips.`
        }
        confirmText={confirmState.type === "deactivate" ? "Yes, Deactivate" : "Yes, Activate"}
        variant={confirmState.type === "deactivate" ? "danger" : "success"}
      />
    </div>
  );
}

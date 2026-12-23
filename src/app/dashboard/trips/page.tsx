"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";
import { useDateFilter } from "@/context/DateFilterContext";
import { useToast } from "@/context/ToastContext";
import Modal from "@/components/Modal";
import ConfirmModal from "@/components/ConfirmModal";
import AddRoundedIcon from "@mui/icons-material/AddRounded";
import EditRoundedIcon from "@mui/icons-material/EditRounded";
import BlockRoundedIcon from "@mui/icons-material/BlockRounded";
import CommuteRoundedIcon from "@mui/icons-material/CommuteRounded";
import CheckCircleOutlineRoundedIcon from "@mui/icons-material/CheckCircleOutlineRounded";
import EventSeatRoundedIcon from "@mui/icons-material/EventSeatRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";

interface Trip {
  id: number;
  route_id: number;
  bus_id: number;
  travel_date: string;
  departure_time: string;
  trip_duration?: string | null;
  bus_type?: string | null;
  total_seats: number;
  booked_seats: number;
  held_seats: number;
  status: string;
}

interface Route {
  id: number;
  route_code: string;
  source: string;
  destination: string;
}

interface Bus {
  id: number;
  bus_number: string;
  bus_type: string;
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

export default function TripsPage() {
  const { toast } = useToast();
  const [trips, setTrips] = useState<Trip[]>([]);
  const [routes, setRoutes] = useState<Route[]>([]);
  const [buses, setBuses] = useState<Bus[]>([]);
  const [loading, setLoading] = useState(true);

  // Modal state
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [editingTrip, setEditingTrip] = useState<Trip | null>(null);
  const [confirmState, setConfirmState] = useState<{
    isOpen: boolean;
    id: number | null;
    details?: string;
  }>({ isOpen: false, id: null });

  // Form state
  const [formData, setFormData] = useState({
    route_id: "",
    bus_id: "",
    travel_date: new Date().toISOString().split("T")[0],
    departure_time: "10:00",
    trip_duration: "8h",
    status: "scheduled",
  });
  const [isSubmitting, setIsSubmitting] = useState(false);

  const { dateRange, dateRangeLabel } = useDateFilter();

  useEffect(() => {
    loadData();
  }, [dateRange]);

  const loadData = async () => {
    try {
      setLoading(true);
      const [tripsData, routesData, busesData] = await Promise.all([
        fetchApi(`/trips?range=${dateRange}`),
        fetchApi("/routes"),
        fetchApi("/buses"),
      ]);
      setTrips(tripsData);
      setRoutes(routesData);
      setBuses(busesData);
    } catch (err) {
      console.error(err);
    } finally {
      setLoading(false);
    }
  };

  const handleOpenModal = (trip?: Trip) => {
    if (trip) {
      setEditingTrip(trip);
      setFormData({
        route_id: trip.route_id.toString(),
        bus_id: trip.bus_id.toString(),
        travel_date: trip.travel_date,
        departure_time: trip.departure_time.substring(0, 5), // Assuming "HH:MM:SS" -> "HH:MM"
        trip_duration: trip.trip_duration || "8h",
        status: trip.status,
      });
    } else {
      setEditingTrip(null);
      setFormData({
        route_id: routes.length > 0 ? routes[0].id.toString() : "",
        bus_id: buses.length > 0 ? buses[0].id.toString() : "",
        travel_date: new Date().toISOString().split("T")[0],
        departure_time: "10:00",
        trip_duration: "8h",
        status: "scheduled",
      });
    }
    setIsModalOpen(true);
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsSubmitting(true);
    try {
      if (editingTrip) {
        await fetchApi(`/trips/${editingTrip.id}`, {
          method: "PUT",
          body: JSON.stringify(formData),
        });
        toast.success("Trip updated successfully!");
      } else {
        await fetchApi("/trips", {
          method: "POST",
          body: JSON.stringify({
            route_id: parseInt(formData.route_id),
            bus_id: parseInt(formData.bus_id),
            travel_date: formData.travel_date,
            departure_time: formData.departure_time,
            trip_duration: formData.trip_duration,
          }),
        });
        toast.success("New trip scheduled successfully!");
      }
      setIsModalOpen(false);
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to save trip");
    } finally {
      setIsSubmitting(false);
    }
  };

  const handleCancel = (trip: Trip) => {
    const route = getRouteName(trip.route_id);
    const bus = getBusNumber(trip.bus_id);
    setConfirmState({
      isOpen: true,
      id: trip.id,
      details: `${route} (${bus}) on ${trip.travel_date} at ${trip.departure_time}`,
    });
  };

  const handleConfirmCancel = async () => {
    const id = confirmState.id;
    if (!id) return;
    try {
      await fetchApi(`/trips/${id}`, { method: "DELETE" });
      toast.success("Trip cancelled successfully!");
      loadData();
    } catch (err: any) {
      toast.error(err.message || "Failed to cancel trip");
    }
  };

  const getRouteName = (routeId: number) => {
    const r = routes.find((x) => x.id === routeId);
    return r ? `${r.source} - ${r.destination}` : `Route #${routeId}`;
  };

  const getBusNumber = (busId: number) => {
    const b = buses.find((x) => x.id === busId);
    return b ? b.bus_number : `Bus #${busId}`;
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-3.5">
      <div className="flex justify-between items-center shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Trip Management ({dateRangeLabel})</h1>
          <p className="text-text-secondary text-sm mt-1">Manage scheduled trips, edit timings, and monitor occupancy.</p>
        </div>
        <button
          onClick={() => handleOpenModal()}
          className="bg-accent-primary text-white px-5 py-2.5 rounded-xl font-semibold shadow-md hover:bg-accent-hover transition-colors flex items-center gap-1.5"
        >
          <AddRoundedIcon fontSize="small" />
          <span>Add Trip</span>
        </button>
      </div>


      <div className="bg-white rounded-2xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle overflow-hidden flex flex-col w-full flex-1 min-h-0">
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-gray-50/95 backdrop-blur-md z-10 border-b border-border-subtle shadow-sm">
              <tr>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Route & Bus</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Schedule</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Occupancy</th>
              <th className="p-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">Status</th>
              <th className="p-4 text-right text-text-secondary font-semibold text-xs tracking-wider uppercase">Actions</th>
            </tr>
          </thead>
          <tbody>
            {loading ? (
              <tr><td colSpan={5} className="p-10 text-center text-text-secondary">Loading trips...</td></tr>
            ) : trips.map((trip) => {
              const available = trip.total_seats - trip.booked_seats - trip.held_seats;
              const isFull = available <= 0;
              const isLow = available > 0 && available < 10;
              const isCancelled = trip.status === "cancelled";

              return (
                <tr key={trip.id} className={`border-b border-gray-50 transition-colors duration-200 hover:bg-accent-soft/30 ${isCancelled ? "opacity-60" : ""}`}>
                  <td className="p-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-xl bg-accent-soft border border-accent-border flex items-center justify-center text-accent-primary">
                        <CommuteRoundedIcon fontSize="small" />
                      </div>
                      <div>
                        <span className="font-bold text-text-primary block">{getRouteName(trip.route_id)}</span>
                        <span className="text-[11px] text-text-secondary font-medium block">
                          Bus: {getBusNumber(trip.bus_id)}{trip.bus_type ? ` (${formatBusType(trip.bus_type)})` : ""}
                        </span>
                      </div>
                    </div>
                  </td>
                  
                  <td className="p-4">
                    <span className="font-bold text-text-primary block">{trip.travel_date}</span>
                    <span className="text-[11px] text-text-secondary font-medium block">Departs: {trip.departure_time}</span>
                  </td>

                  {/* Occupancy Column */}
                  <td className="p-4">
                    <div className="flex flex-col gap-1 items-start">
                      <span className={`inline-flex items-center gap-1.5 px-3 py-1 rounded-full text-xs font-bold ${isFull
                          ? "bg-red-50 text-danger border border-red-200"
                          : isLow
                            ? "bg-amber-50 text-amber-700 border border-amber-200"
                            : "bg-emerald-50 text-emerald-700 border border-emerald-200"
                        }`}>
                        <EventSeatRoundedIcon sx={{ fontSize: 14 }} />
                        <span>{available} / {trip.total_seats} Left</span>
                      </span>
                      <span className="text-[10px] text-text-secondary mt-0.5 ml-1">
                        {trip.booked_seats} booked, {trip.held_seats} held
                      </span>
                    </div>
                  </td>

                  <td className="p-4">
                    <span className={`px-3 py-1 rounded-full text-xs font-semibold uppercase tracking-wider ${
                        trip.status === "scheduled" ? "bg-accent-soft text-accent-primary border border-accent-border" :
                        trip.status === "cancelled" ? "bg-red-50 text-red-600 border border-red-200" :
                        trip.status === "departed" ? "bg-gray-100 dark:bg-card text-gray-500 border border-border-subtle" :
                        "bg-amber-50 text-amber-600 border border-amber-200"
                      }`}>
                      {trip.status}
                    </span>
                  </td>
                  <td className="p-4 text-right space-x-1.5">
                    <button
                      onClick={() => handleOpenModal(trip)}
                      className="inline-flex items-center gap-1 text-accent-primary hover:text-accent-hover hover:bg-accent-soft font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors"
                    >
                      <EditRoundedIcon sx={{ fontSize: 15 }} />
                      <span>Edit</span>
                    </button>
                    {!isCancelled && trip.booked_seats === 0 && (
                      <button
                        onClick={() => handleCancel(trip)}
                        className="inline-flex items-center gap-1 text-danger hover:text-red-700 hover:bg-red-50 font-semibold text-xs px-2.5 py-1.5 rounded-lg transition-colors cursor-pointer"
                        title="Cancel Trip"
                      >
                        <BlockRoundedIcon sx={{ fontSize: 15 }} />
                        <span>Cancel Trip</span>
                      </button>
                    )}
                  </td>
                </tr>
              );
            })}
            {!loading && trips.length === 0 && (
              <tr><td colSpan={5} className="p-10 text-center text-text-secondary">No trips found. Add one to get started.</td></tr>
            )}
            </tbody>
          </table>
        </div>
      </div>

      <Modal
        isOpen={isModalOpen}
        onClose={() => setIsModalOpen(false)}
        title={editingTrip ? "Edit Trip" : "Add New Trip"}
      >
        <form onSubmit={handleSubmit} className="flex flex-col gap-4">
          
          {!editingTrip && (
            <>
              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Select Route</label>
                <select
                  required
                  className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                  value={formData.route_id}
                  onChange={e => setFormData({ ...formData, route_id: e.target.value })}
                >
                  <option value="" disabled>Select a route</option>
                  {routes.map(r => (
                    <option key={r.id} value={r.id}>{r.source} - {r.destination} ({r.route_code})</option>
                  ))}
                </select>
              </div>

              <div>
                <label className="block text-sm font-semibold text-text-primary mb-1">Select Bus</label>
                <select
                  required
                  className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                  value={formData.bus_id}
                  onChange={e => setFormData({ ...formData, bus_id: e.target.value })}
                >
                  <option value="" disabled>Select a bus</option>
                  {buses.map(b => (
                    <option key={b.id} value={b.id}>{b.bus_number} ({formatBusType(b.bus_type)})</option>
                  ))}
                </select>
              </div>

            </>
          )}

          <div>
            <label className="block text-sm font-semibold text-text-primary mb-1.5 flex items-center gap-1.5">
              <CalendarTodayRoundedIcon sx={{ fontSize: 16 }} className="text-accent-primary" />
              <span>Travel Date</span>
            </label>
            <input
              required
              type="date"
              className="w-full px-4 py-2.5 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 bg-bg-surface text-text-primary transition-all font-medium"
              value={formData.travel_date}
              onChange={e => setFormData({ ...formData, travel_date: e.target.value })}
            />
          </div>

          <div className="flex gap-4">
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1.5 flex items-center gap-1.5">
                <AccessTimeRoundedIcon sx={{ fontSize: 16 }} className="text-accent-primary" />
                <span>Departure Time</span>
              </label>
              <input
                required
                type="time"
                className="w-full px-4 py-2.5 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 bg-bg-surface text-text-primary transition-all font-medium"
                value={formData.departure_time}
                onChange={e => setFormData({ ...formData, departure_time: e.target.value })}
              />
            </div>
            <div className="flex-1">
              <label className="block text-sm font-semibold text-text-primary mb-1.5">Trip Duration</label>
              <input
                type="text"
                placeholder="e.g. 8h 30m"
                className="w-full px-4 py-2.5 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-2 focus:ring-accent-primary/20 bg-bg-surface text-text-primary transition-all font-medium"
                value={formData.trip_duration}
                onChange={e => setFormData({ ...formData, trip_duration: e.target.value })}
              />
            </div>
          </div>

          {editingTrip && (
            <div>
              <label className="block text-sm font-semibold text-text-primary mb-1">Status</label>
              <select
                required
                className="w-full px-4 py-2 rounded-xl border border-border-subtle focus:outline-none focus:border-accent-primary focus:ring-1 focus:ring-accent-primary bg-white text-text-primary"
                value={formData.status}
                onChange={e => setFormData({ ...formData, status: e.target.value })}
              >
                <option value="scheduled">Scheduled</option>
                <option value="filling">Filling</option>
                <option value="full">Full</option>
                <option value="departed">Departed</option>
                <option value="cancelled">Cancelled</option>
              </select>
            </div>
          )}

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
              {isSubmitting ? "Saving..." : "Save Trip"}
            </button>
          </div>
        </form>
      </Modal>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, id: null })}
        onConfirm={handleConfirmCancel}
        title="Cancel Trip"
        message={`Are you sure you want to cancel trip ${confirmState.details || ""}? This action will cancel all associated passenger bookings and cannot be undone.`}
        confirmText="Yes, Cancel Trip"
        variant="danger"
      />
    </div>
  );
}

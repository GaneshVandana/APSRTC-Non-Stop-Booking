"use client";

import { useState, useEffect } from "react";
import { fetchApi } from "@/lib/api";
import { useDateFilter } from "@/context/DateFilterContext";
import ConfirmationNumberRoundedIcon from "@mui/icons-material/ConfirmationNumberRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import AccountBalanceWalletRoundedIcon from "@mui/icons-material/AccountBalanceWalletRounded";
import ArrowForwardRoundedIcon from "@mui/icons-material/ArrowForwardRounded";
import DesktopWindowsRoundedIcon from "@mui/icons-material/DesktopWindowsRounded";
import LocationOnRoundedIcon from "@mui/icons-material/LocationOnRounded";
import AccessTimeRoundedIcon from "@mui/icons-material/AccessTimeRounded";
import Link from "next/link";

interface SummaryData {
  total_bookings: number;
  total_revenue: number;
  occupancy_rate_percentage: number;
  total_trips: number;
}

interface TripData {
  id: number;
  route_code: string;
  source: string;
  destination: string;
  departure_time: string;
  status: string;
  total_seats?: number;
  booked_seats?: number;
  held_seats?: number;
  available_seats: number;
  bus_number: string;
}

interface KioskData {
  id: number;
  terminal_name?: string;
  kiosk_code?: string;
  source: string;
  location_name?: string;
  status: string;
  last_heartbeat_at?: string | null;
}

export default function DashboardOverview() {
  const { dateRange, dateRangeLabel } = useDateFilter();
  const [summary, setSummary] = useState<SummaryData | null>(null);
  const [todayTrips, setTodayTrips] = useState<TripData[]>([]);
  const [kiosks, setKiosks] = useState<KioskData[]>([]);
  const [loading, setLoading] = useState(true);
  const [adminName, setAdminName] = useState<string>("Admin");

  useEffect(() => {
    const storedUser = localStorage.getItem("admin_user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.name) setAdminName(parsed.name);
      } catch (e) {}
    }
    fetchApi("/auth/me")
      .then((data) => {
        if (data?.name) setAdminName(data.name);
      })
      .catch(() => {});
  }, []);

  useEffect(() => {
    loadDashboardData(dateRange);
  }, [dateRange]);

  const loadDashboardData = async (range: string = dateRange) => {
    setLoading(true);
    try {
      const summaryData = await fetchApi(`/reports/summary?range=${range}`);
      setSummary(summaryData);

      const tripsData = await fetchApi(`/reports/today-trips?range=${range}`);
      setTodayTrips(tripsData || []);

      const kiosksData = await fetchApi("/kiosks");
      setKiosks(kiosksData || []);
    } catch (err) {
      console.error("Failed to fetch dashboard data:", err);
    } finally {
      setLoading(false);
    }
  };

  // Kiosks Metrics
  const totalKiosks = kiosks.length;
  const activeKiosks = kiosks.filter((k) => k.status === "active").length;
  const inactiveKiosks = totalKiosks - activeKiosks;
  const activeRate = totalKiosks > 0 ? Math.round((activeKiosks / totalKiosks) * 100) : 0;

  // Trips Metrics
  const totalTrips = todayTrips.length;
  const activeTrips = todayTrips.filter((t) => t.status !== "cancelled").length;
  const totalAvailableSeats = todayTrips.reduce((acc, t) => acc + (t.available_seats || 0), 0);
  const totalBookedSeats = todayTrips.reduce((acc, t) => acc + (t.booked_seats || 0), 0);
  const totalSeatsCapacity = todayTrips.reduce(
    (acc, t) => acc + (t.total_seats || t.available_seats + (t.booked_seats || 0) || 0),
    0
  );
  const tripOccupancyRate =
    totalSeatsCapacity > 0 ? Math.round((totalBookedSeats / totalSeatsCapacity) * 100) : 0;

  const formatTime = (timeStr: string) => {
    if (!timeStr) return "";
    const parts = timeStr.split(":");
    if (parts.length >= 2) {
      let hours = parseInt(parts[0], 10);
      const minutes = parts[1];
      const ampm = hours >= 12 ? "PM" : "AM";
      hours = hours % 12;
      hours = hours ? hours : 12;
      return `${hours.toString().padStart(2, "0")}:${minutes} ${ampm}`;
    }
    return timeStr;
  };

  const getTripStatusBadge = (status: string) => {
    const s = status.toLowerCase();
    if (s === "scheduled") {
      return {
        pill: "bg-accent-soft text-accent-primary border border-accent-border",
        dot: "bg-accent-primary animate-pulse",
      };
    } else if (s === "filling") {
      return {
        pill: "bg-accent-soft text-accent-primary border border-accent-border",
        dot: "bg-accent-primary animate-pulse",
      };
    } else if (s === "full") {
      return {
        pill: "bg-amber-500/10 text-warning border border-amber-500/30",
        dot: "bg-amber-500",
      };
    } else if (s === "departed") {
      return {
        pill: "bg-gray-100 dark:bg-card text-text-secondary border border-border-subtle",
        dot: "bg-gray-400",
      };
    } else if (s === "cancelled") {
      return {
        pill: "bg-red-500/10 text-danger border border-red-500/30",
        dot: "bg-red-500",
      };
    }
    return {
      pill: "bg-gray-100 dark:bg-card text-text-secondary border border-border-subtle",
      dot: "bg-gray-400",
    };
  };

  const stats = summary
    ? [
        {
          title: "Total Bookings",
          value: summary.total_bookings.toString(),
          icon: ConfirmationNumberRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
        {
          title: "Total Trips",
          value: summary.total_trips.toString(),
          icon: DirectionsBusRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
        {
          title: `${dateRangeLabel} Revenue`,
          value: `₹${summary.total_revenue.toLocaleString("en-IN")}`,
          icon: AccountBalanceWalletRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
      ]
    : [
        {
          title: "Total Bookings",
          value: "-",
          icon: ConfirmationNumberRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
        {
          title: "Total Trips",
          value: "-",
          icon: DirectionsBusRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
        {
          title: `${dateRangeLabel} Revenue`,
          value: "-",
          icon: AccountBalanceWalletRoundedIcon,
          color: "text-accent-primary bg-accent-soft border border-accent-border",
        },
      ];

  return (
    <div className="flex flex-col gap-6">
      {/* Stats Row */}
      <div className="grid grid-cols-1 sm:grid-cols-3 gap-6">
        {stats.map((stat, i) => {
          const IconComponent = stat.icon;
          return (
            <div
              key={i}
              className="bg-white rounded-3xl p-5 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle flex items-center gap-4 transition-all hover:border-accent-primary/30"
            >
              <div
                className={`w-12 h-12 rounded-2xl flex items-center justify-center shadow-sm ${stat.color}`}
              >
                <IconComponent fontSize="medium" />
              </div>
              <div>
                <p className="text-sm text-text-secondary font-medium">{stat.title}</p>
                <p className="text-2xl font-bold text-text-primary mt-0.5">
                  {loading ? "..." : stat.value}
                </p>
              </div>
            </div>
          );
        })}
      </div>

      {/* Operational Cards Row: Today's Trips, Kiosk Status & Statistic (All 3 aligned symmetrically, equal height) */}
      <div className="grid grid-cols-1 xl:grid-cols-3 gap-6 items-stretch">
        {/* Card 1: Today's Trips Card */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle flex flex-col gap-4 h-[410px] w-full">
          {/* Header */}
          <div className="flex justify-between items-center h-10 shrink-0">
            <div className="flex items-center gap-2.5">
              <div className="w-10 h-10 rounded-2xl bg-accent-soft text-accent-primary flex items-center justify-center shadow-sm shrink-0 border border-accent-border">
                <DirectionsBusRoundedIcon fontSize="small" />
              </div>
              <div>
                <h2 className="text-base font-bold text-text-primary">
                  {dateRange === "today" ? "Today's Trips" : `${dateRangeLabel} Trips`}
                </h2>
                <p className="text-xs text-text-secondary">{dateRangeLabel} Operations</p>
              </div>
            </div>
            <Link
              href="/dashboard/routes"
              className="text-xs font-bold text-accent-primary hover:text-accent-hover flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-accent-soft shrink-0"
            >
              <span>View Routes</span>
              <ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />
            </Link>
          </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50/80 rounded-2xl border border-gray-100 shrink-0 min-h-[96px]">
              <div>
                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">
                  Scheduled Trips
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-extrabold text-accent-primary">
                    {loading ? "..." : totalTrips}
                  </span>
                  <span className="text-xs font-semibold text-text-secondary">trips</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
                  <span className="text-[11px] font-bold text-accent-primary">
                    {activeTrips} On Schedule
                  </span>
                </div>
              </div>

              <div className="border-l border-gray-200 pl-3.5">
                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">
                  Seats Available
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-extrabold text-text-primary">
                    {loading ? "..." : totalAvailableSeats}
                  </span>
                  <span className="text-xs font-medium text-text-secondary">seats</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="text-[11px] font-bold text-accent-primary bg-accent-soft border border-accent-border px-1.5 py-0.5 rounded">
                    {totalTrips > 0 ? `${tripOccupancyRate}% Booked` : "No Trips"}
                  </span>
                </div>
              </div>
            </div>

            {/* Trips List Container with Scrollbar */}
            <div className="flex-1 min-h-0 flex flex-col gap-2.5">
              <div className="flex justify-between items-center shrink-0">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Trips ({todayTrips.length})
                </span>
                <span className="text-[11px] text-text-secondary font-medium">Live Status</span>
              </div>

              {loading ? (
                <p className="text-xs text-text-secondary py-10 text-center">Loading trips...</p>
              ) : todayTrips.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <p className="text-xs text-text-secondary font-medium">
                    No trips scheduled for {dateRange === "today" ? "today" : dateRangeLabel.toLowerCase()}
                  </p>
                  <Link
                    href="/dashboard/routes"
                    className="text-xs font-bold text-accent-primary hover:underline mt-1.5 inline-block"
                  >
                    + Assign Bus in Routes Tab
                  </Link>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-1.5 flex flex-col gap-2 [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
                  {todayTrips.map((trip) => {
                    const badgeStyle = getTripStatusBadge(trip.status);

                    return (
                      <div
                        key={trip.id}
                        className="p-3 rounded-2xl bg-gray-50/70 border border-gray-100 hover:bg-gray-100/60 transition-colors flex items-center justify-between gap-2.5 h-[64px] shrink-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div className="w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm bg-accent-soft text-accent-primary border border-accent-border">
                            <DirectionsBusRoundedIcon sx={{ fontSize: 18 }} />
                          </div>
                          <div className="min-w-0">
                            <div className="flex items-center gap-1.5">
                              <span className="px-1.5 py-0.2 rounded text-[10px] uppercase font-bold bg-accent-soft text-accent-primary border border-accent-border shrink-0">
                                {trip.route_code}
                              </span>
                              <p className="font-bold text-xs text-text-primary truncate">
                                {trip.source} → {trip.destination}
                              </p>
                            </div>
                            <div className="flex items-center gap-2 text-[11px] text-text-secondary truncate mt-0.5">
                              <span className="font-medium text-text-primary truncate">{trip.bus_number}</span>
                              <span>•</span>
                              <span className="flex items-center gap-0.5 shrink-0">
                                <AccessTimeRoundedIcon sx={{ fontSize: 11 }} />
                                {formatTime(trip.departure_time)}
                              </span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0 flex flex-col items-end gap-1">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-[10px] font-bold capitalize flex items-center gap-1.5 shadow-sm ${badgeStyle.pill}`}
                          >
                            <span className={`w-1.5 h-1.5 rounded-full ${badgeStyle.dot}`}></span>
                            <span>{trip.status}</span>
                          </span>
                          <span className="text-[10px] font-bold text-accent-primary bg-accent-soft border border-accent-border px-1.5 py-0.2 rounded">
                            {trip.available_seats} left
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

          {/* Card 2: Kiosk Status Card (Equal & Symmetric to Today's Trips) */}
          <div className="bg-white rounded-3xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle flex flex-col gap-4 h-[410px] w-full">
            {/* Header */}
            <div className="flex justify-between items-center h-10 shrink-0">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-accent-soft text-accent-primary flex items-center justify-center shadow-sm shrink-0 border border-accent-border">
                  <DesktopWindowsRoundedIcon fontSize="small" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-text-primary">Kiosk Status</h2>
                  <p className="text-xs text-text-secondary">Self-Service Terminals</p>
                </div>
              </div>
              <Link
                href="/dashboard/kiosks"
                className="text-xs font-bold text-accent-primary hover:text-accent-hover flex items-center gap-1 transition-colors px-2 py-1 rounded-lg hover:bg-accent-soft shrink-0"
              >
                <span>View Tab</span>
                <ArrowForwardRoundedIcon sx={{ fontSize: 13 }} />
              </Link>
            </div>

            {/* Quick Metrics Bar */}
            <div className="grid grid-cols-2 gap-3 p-3.5 bg-gray-50/80 rounded-2xl border border-gray-100 shrink-0 min-h-[96px]">
              <div>
                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">
                  Active Kiosks
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-extrabold text-accent-primary">
                    {loading ? "..." : activeKiosks}
                  </span>
                  <span className="text-xs font-semibold text-text-secondary">
                    / {loading ? "..." : totalKiosks}
                  </span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  <span className="w-2 h-2 rounded-full bg-accent-primary animate-pulse"></span>
                  <span className="text-[11px] font-bold text-accent-primary">{activeRate}% Active</span>
                </div>
              </div>

              <div className="border-l border-gray-200 pl-3.5">
                <span className="text-[11px] font-semibold text-text-secondary uppercase tracking-wider block">
                  Total Kiosks
                </span>
                <div className="flex items-baseline gap-1 mt-0.5">
                  <span className="text-2xl font-extrabold text-text-primary">
                    {loading ? "..." : totalKiosks}
                  </span>
                  <span className="text-xs font-medium text-text-secondary">units</span>
                </div>
                <div className="flex items-center gap-1.5 mt-1">
                  {inactiveKiosks > 0 ? (
                    <span className="text-[11px] font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">
                      {inactiveKiosks} Inactive
                    </span>
                  ) : (
                    <span className="text-[11px] font-bold text-accent-primary bg-accent-soft border border-accent-border px-1.5 py-0.5 rounded">
                      All Active
                    </span>
                  )}
                </div>
              </div>
            </div>

            {/* Kiosks List Container with Scrollbar */}
            <div className="flex-1 min-h-0 flex flex-col gap-2.5">
              <div className="flex justify-between items-center shrink-0">
                <span className="text-xs font-bold text-text-secondary uppercase tracking-wider">
                  Terminals ({kiosks.length})
                </span>
                <span className="text-[11px] text-text-secondary font-medium">Live Status</span>
              </div>

              {loading ? (
                <p className="text-xs text-text-secondary py-10 text-center">Loading kiosks...</p>
              ) : kiosks.length === 0 ? (
                <div className="flex-1 flex flex-col items-center justify-center text-center p-6 bg-gray-50/50 rounded-2xl border border-dashed border-gray-200">
                  <p className="text-xs text-text-secondary font-medium">No kiosks registered yet</p>
                  <Link
                    href="/dashboard/kiosks"
                    className="text-xs font-bold text-accent-primary hover:underline mt-1.5 inline-block"
                  >
                    + Add in Kiosks Tab
                  </Link>
                </div>
              ) : (
                <div className="flex-1 overflow-y-auto pr-1.5 flex flex-col gap-2 [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-gray-100 [&::-webkit-scrollbar-track]:rounded-full [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
                  {kiosks.map((kiosk) => {
                    const isActive = kiosk.status === "active";
                    const name = kiosk.terminal_name || kiosk.kiosk_code || `Kiosk #${kiosk.id}`;
                    const location = kiosk.source
                      ? `${kiosk.source} ${kiosk.location_name ? `• ${kiosk.location_name}` : ""}`
                      : kiosk.location_name || "Assigned Station";

                    return (
                      <div
                        key={kiosk.id}
                        className="p-3 rounded-2xl bg-gray-50/70 border border-gray-100 hover:bg-gray-100/60 transition-colors flex items-center justify-between gap-2.5 h-[64px] shrink-0"
                      >
                        <div className="flex items-center gap-3 min-w-0">
                          <div
                            className={`w-9 h-9 rounded-xl flex items-center justify-center shrink-0 shadow-sm ${
                              isActive
                                ? "bg-accent-soft text-accent-primary border border-accent-border"
                                : "bg-gray-100 dark:bg-card text-text-secondary border border-border-subtle"
                            }`}
                          >
                            <DesktopWindowsRoundedIcon sx={{ fontSize: 18 }} />
                          </div>
                          <div className="min-w-0">
                            <p className="font-bold text-xs text-text-primary truncate">{name}</p>
                            <div className="flex items-center gap-1 text-[11px] text-text-secondary truncate mt-0.5">
                              <LocationOnRoundedIcon sx={{ fontSize: 12 }} className="text-gray-400 shrink-0" />
                              <span className="truncate">{location}</span>
                            </div>
                          </div>
                        </div>

                        <div className="shrink-0">
                          <span
                            className={`px-2.5 py-1 rounded-full text-[10px] font-bold capitalize flex items-center gap-1.5 shadow-sm ${
                              isActive
                                ? "bg-accent-soft text-accent-primary border border-accent-border"
                                : "bg-amber-50 text-warning border border-amber-200"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isActive ? "bg-accent-primary animate-pulse" : "bg-amber-500"
                              }`}
                            ></span>
                            <span>{kiosk.status}</span>
                          </span>
                        </div>
                      </div>
                    );
                  })}
                </div>
              )}
            </div>
          </div>

        {/* Card 3: Statistic Block (Equal & Symmetric to Today's Trips & Kiosks) */}
        <div className="bg-white rounded-3xl p-6 shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle h-[410px] w-full flex flex-col justify-between">
          <div>
            <div className="flex justify-between items-center h-10 shrink-0 mb-3">
              <div className="flex items-center gap-2.5">
                <div className="w-10 h-10 rounded-2xl bg-accent-soft text-accent-primary flex items-center justify-center shadow-sm shrink-0 border border-accent-border">
                  <AccountBalanceWalletRoundedIcon fontSize="small" />
                </div>
                <div>
                  <h2 className="text-base font-bold text-text-primary">Statistic</h2>
                  <p className="text-xs text-text-secondary">Fleet Occupancy</p>
                </div>
              </div>
            </div>

            <div className="flex flex-col items-center">
              <div
                className="relative w-28 h-28 rounded-full flex items-center justify-center bg-accent-soft mb-2.5 shadow-sm border border-accent-border"
                style={{
                  background: `conic-gradient(var(--color-accent-primary) ${
                    summary ? summary.occupancy_rate_percentage : 0
                  }%, var(--color-border-subtle) 0)`,
                }}
              >
                <div className="w-22 h-22 bg-white rounded-full flex items-center justify-center flex-col shadow-inner">
                  <span className="text-xl font-bold text-text-primary">
                    {loading ? "..." : `${summary?.occupancy_rate_percentage}%`}
                  </span>
                  <span className="text-[11px] text-text-secondary font-medium">Occupied</span>
                </div>
              </div>
              <h3 className="font-bold text-text-primary text-sm">Fleet Status, {adminName}</h3>
              <p className="text-[11px] text-text-secondary text-center mt-0.5">
                Live operational capacity
              </p>
            </div>
          </div>

          {/* Real Operational Breakdown */}
          <div className="w-full bg-gray-50/80 rounded-2xl p-3.5 border border-gray-100 flex flex-col gap-2 shrink-0">
            <div className="flex justify-between items-center text-xs">
              <span className="text-text-secondary font-medium">Booked Seats</span>
              <span className="font-bold text-text-primary">{totalBookedSeats} seats</span>
            </div>
            <div className="w-full bg-gray-200 h-1.5 rounded-full overflow-hidden">
              <div
                className="bg-accent-primary h-full rounded-full transition-all duration-500"
                style={{ width: `${Math.min(100, summary?.occupancy_rate_percentage || 0)}%` }}
              ></div>
            </div>
            <div className="flex justify-between items-center text-xs pt-1.5 border-t border-gray-200/60">
              <span className="text-text-secondary font-medium">Remaining Seats</span>
              <span className="font-bold text-accent-primary">{totalAvailableSeats} seats</span>
            </div>
            <div className="flex justify-between items-center text-xs">
              <span className="text-text-secondary font-medium">Total Capacity</span>
              <span className="font-bold text-text-primary">{totalSeatsCapacity} seats</span>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
}

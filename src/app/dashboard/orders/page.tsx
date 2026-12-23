"use client";

import { useState, useEffect, useCallback } from "react";
import { fetchApi } from "@/lib/api";
import * as XLSX from "xlsx";
import CancelRoundedIcon from "@mui/icons-material/CancelRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import RefreshRoundedIcon from "@mui/icons-material/RefreshRounded";
import NavigateBeforeRoundedIcon from "@mui/icons-material/NavigateBeforeRounded";
import NavigateNextRoundedIcon from "@mui/icons-material/NavigateNextRounded";
import FirstPageRoundedIcon from "@mui/icons-material/FirstPageRounded";
import LastPageRoundedIcon from "@mui/icons-material/LastPageRounded";
import PaymentRoundedIcon from "@mui/icons-material/PaymentRounded";
import EventSeatRoundedIcon from "@mui/icons-material/EventSeatRounded";
import FilterListRoundedIcon from "@mui/icons-material/FilterListRounded";
import KeyboardArrowDownRoundedIcon from "@mui/icons-material/KeyboardArrowDownRounded";
import FileDownloadRoundedIcon from "@mui/icons-material/FileDownloadRounded";
import CalendarTodayRoundedIcon from "@mui/icons-material/CalendarTodayRounded";
import { useDateFilter } from "@/context/DateFilterContext";
import { useToast } from "@/context/ToastContext";
import ConfirmModal from "@/components/ConfirmModal";

interface Order {
  id: number;
  order_number: string;
  trip_id: number;
  hold_id: number;
  kiosk_id: number;
  total_seats: number;
  seat_numbers: string;
  total_amount: number;
  payment_status: string;
  payment_mode: string;
  booking_status: string;
  created_at: string;
  route_code?: string;
  route_name?: string;
  bus_number?: string;
  travel_date?: string;
}

interface PaginatedResponse {
  items: Order[];
  total: number;
  page: number;
  page_size: number;
  total_pages: number;
}

export default function OrdersPage() {
  const { toast } = useToast();
  const { dateRange, dateRangeLabel } = useDateFilter();
  const [orders, setOrders] = useState<Order[]>([]);
  const [loading, setLoading] = useState(true);
  const [isExporting, setIsExporting] = useState(false);
  const [activeFilter, setActiveFilter] = useState("successful");

  // Pagination State (Default 10 per page)
  const [page, setPage] = useState(1);
  const [pageSize, setPageSize] = useState(10);
  const [totalOrders, setTotalOrders] = useState(0);
  const [totalPages, setTotalPages] = useState(1);

  const [confirmState, setConfirmState] = useState<{ isOpen: boolean; id: number | null }>({ isOpen: false, id: null });

  const filterOptions = [
    { id: "successful", label: "Successful (Confirmed)" },
    { id: "all", label: "All Orders" },
    { id: "pending", label: "Pending" },
    { id: "cancelled", label: "Cancelled" },
    { id: "refunded", label: "Refunded" },
  ];

  const loadOrders = useCallback(
    async (
      targetPage = page,
      targetFilter = activeFilter,
      targetPageSize = pageSize,
      targetRange = dateRange
    ) => {
      setLoading(true);
      try {
        let url = `/orders?page=${targetPage}&page_size=${targetPageSize}&range=${targetRange}`;
        if (targetFilter === "successful") url += "&status=confirmed";
        else if (targetFilter === "pending") url += "&status=pending";
        else if (targetFilter === "cancelled") url += "&status=cancelled";
        else if (targetFilter === "refunded") url += "&payment_status=refunded";

        const data: PaginatedResponse = await fetchApi(url);

        if (data && data.items !== undefined) {
          setOrders(data.items);
          setTotalOrders(data.total);
          setTotalPages(data.total_pages || 1);
          setPage(data.page || targetPage);
        } else if (Array.isArray(data)) {
          const arr = data as unknown as Order[];
          setOrders(arr.slice((targetPage - 1) * targetPageSize, targetPage * targetPageSize));
          setTotalOrders(arr.length);
          setTotalPages(Math.ceil(arr.length / targetPageSize) || 1);
        }
      } catch (err) {
        console.error("Failed to load orders:", err);
      } finally {
        setLoading(false);
      }
    },
    [page, activeFilter, pageSize, dateRange]
  );

  // Reset to page 1 whenever filter or date range changes
  useEffect(() => {
    setPage(1);
  }, [dateRange, activeFilter]);

  useEffect(() => {
    loadOrders(page, activeFilter, pageSize, dateRange);
  }, [loadOrders, page, activeFilter, pageSize, dateRange]);

  const handleFilterChange = (filterId: string) => {
    setActiveFilter(filterId);
    setPage(1);
  };

  const handlePageChange = (newPage: number) => {
    if (newPage < 1 || newPage > totalPages || newPage === page) return;
    setPage(newPage);
  };

  const handlePageSizeChange = (newSize: number) => {
    setPageSize(newSize);
    setPage(1);
  };

  const handleCancel = (id: number) => {
    setConfirmState({ isOpen: true, id });
  };

  const executeConfirmCancel = async () => {
    const id = confirmState.id;
    if (!id) return;
    try {
      await fetchApi(`/orders/${id}/cancel`, { method: "PUT" });
      toast.success("Order cancelled and refunded successfully!");
      loadOrders(page, activeFilter, pageSize, dateRange);
    } catch (err: any) {
      toast.error(err.message || "Failed to cancel order");
    }
  };

  // Frontend-only Excel Export using SheetJS (xlsx)
  const handleDownloadExcel = async () => {
    setIsExporting(true);
    try {
      // Fetch all records for the selected date range & current filter (up to 5000)
      let url = `/orders?page=1&page_size=5000&range=${dateRange}`;
      if (activeFilter === "successful") url += "&status=confirmed";
      else if (activeFilter === "pending") url += "&status=pending";
      else if (activeFilter === "cancelled") url += "&status=cancelled";
      else if (activeFilter === "refunded") url += "&payment_status=refunded";

      const res = await fetchApi(url);
      const itemsToExport: Order[] = res?.items || (Array.isArray(res) ? res : []);

      if (!itemsToExport || itemsToExport.length === 0) {
        toast.info(`No orders found for range "${dateRangeLabel}" to download.`);
        return;
      }

      // Map rows into clean, structured Excel format
      const excelRows = itemsToExport.map((item, index) => {
        let formattedDate = "";
        try {
          const d = new Date(item.created_at);
          formattedDate = d.toLocaleString("en-IN", {
            day: "2-digit",
            month: "short",
            year: "numeric",
            hour: "2-digit",
            minute: "2-digit",
            second: "2-digit",
            hour12: true,
          });
        } catch {
          formattedDate = item.created_at;
        }

        return {
          "Sl. No": index + 1,
          "Order Reference": item.order_number,
          "Booking Date & Time": formattedDate,
          "Route Code": item.route_code || "N/A",
          "Route / Journey": item.route_name || "N/A",
          "Bus Number": item.bus_number || "N/A",
          "Travel Date": item.travel_date || "N/A",
          "Reserved Seats": item.seat_numbers || "N/A",
          "Total Seats": item.total_seats,
          "Fare (₹)": Number(item.total_amount),
          "Payment Mode": (item.payment_mode || "").toUpperCase(),
          "Payment Status": (item.payment_status || "").toUpperCase(),
          "Booking Status": (item.booking_status || "").toUpperCase(),
          "Terminal / Kiosk": `Kiosk #${item.kiosk_id}`,
        };
      });

      // Generate worksheet & configure column widths
      const worksheet = XLSX.utils.json_to_sheet(excelRows);
      worksheet["!cols"] = [
        { wch: 8 },  // Sl. No
        { wch: 22 }, // Order Reference
        { wch: 24 }, // Booking Date & Time
        { wch: 14 }, // Route Code
        { wch: 28 }, // Route / Journey
        { wch: 16 }, // Bus Number
        { wch: 14 }, // Travel Date
        { wch: 18 }, // Reserved Seats
        { wch: 12 }, // Total Seats
        { wch: 14 }, // Fare
        { wch: 15 }, // Payment Mode
        { wch: 16 }, // Payment Status
        { wch: 16 }, // Booking Status
        { wch: 18 }, // Terminal / Kiosk
      ];

      // Build Workbook & trigger browser download
      const workbook = XLSX.utils.book_new();
      XLSX.utils.book_append_sheet(workbook, worksheet, "Booking Report");

      const todayStr = new Date().toISOString().slice(0, 10);
      const safeRangeLabel = dateRangeLabel.replace(/\s+/g, "_");
      const filename = `APSRTC_Report_${safeRangeLabel}_${todayStr}.xlsx`;

      XLSX.writeFile(workbook, filename);
      toast.success(`Excel report downloaded: ${filename}`);
    } catch (err) {
      console.error("Failed to export Excel report:", err);
      toast.error("Failed to generate Excel report. Please try again.");
    } finally {
      setIsExporting(false);
    }
  };

  const startRecord = totalOrders === 0 ? 0 : (page - 1) * pageSize + 1;
  const endRecord = Math.min(page * pageSize, totalOrders);

  // Generate page numbers for pagination controls (max 5 visible)
  const getPageNumbers = () => {
    const pages: number[] = [];
    const maxVisible = 5;
    let start = Math.max(1, page - 2);
    const end = Math.min(totalPages, start + maxVisible - 1);

    if (end - start < maxVisible - 1) {
      start = Math.max(1, end - maxVisible + 1);
    }

    for (let i = start; i <= end; i++) {
      pages.push(i);
    }
    return pages;
  };

  return (
    <div className="flex flex-col h-full min-h-0 gap-3.5">
      {/* Page Header */}
      <div className="flex flex-wrap justify-between items-center gap-4 shrink-0">
        <div>
          <h1 className="text-2xl font-bold text-text-primary">Booking Reports & Orders</h1>
          <p className="text-text-secondary text-sm mt-0.5">
            Detailed passenger transactions, ticket reservations, and payment audit logs.
          </p>
        </div>
        <div className="flex items-center gap-2.5">
          <button
            onClick={() => loadOrders(page, activeFilter, pageSize, dateRange)}
            className="inline-flex items-center gap-1.5 px-4 py-2 rounded-xl bg-white border border-border-subtle text-text-secondary hover:text-text-primary text-sm font-semibold shadow-sm hover:bg-gray-50 transition-colors"
          >
            <RefreshRoundedIcon sx={{ fontSize: 18 }} />
            <span>Refresh</span>
          </button>
          {/* Download Report Button (Frontend XLSX) */}
          <button
            onClick={handleDownloadExcel}
            disabled={isExporting}
            className="inline-flex items-center gap-2 px-4 py-2 rounded-xl bg-accent-primary hover:bg-accent-hover active:scale-95 text-white text-sm font-semibold shadow-sm hover:shadow-md transition-all disabled:opacity-50 cursor-pointer"
            title={`Download ${dateRangeLabel} report as Excel (.xlsx)`}
          >
            {isExporting ? (
              <>
                <div className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></div>
                <span>Exporting...</span>
              </>
            ) : (
              <>
                <FileDownloadRoundedIcon sx={{ fontSize: 19 }} />
                <span>Download Report ({dateRangeLabel})</span>
              </>
            )}
          </button>
        </div>
      </div>

      {/* Filter Dropdown & Quick Info */}
      <div className="flex flex-wrap justify-between items-center gap-4 bg-card p-3 px-5 rounded-2xl border border-border-subtle shadow-sm shrink-0">
        <div className="flex flex-wrap items-center gap-3.5">
          <div className="flex items-center gap-2">
            <label
              htmlFor="order-status-filter"
              className="text-xs font-bold text-text-secondary uppercase tracking-wider flex items-center gap-1.5"
            >
              <FilterListRoundedIcon sx={{ fontSize: 18 }} className="text-accent-primary" />
              <span>Booking Status:</span>
            </label>
            <div className="relative">
              <select
                id="order-status-filter"
                value={activeFilter}
                onChange={(e) => handleFilterChange(e.target.value)}
                className="appearance-none bg-bg-surface hover:bg-bg-surface-hover border border-border-subtle rounded-xl pl-4 pr-10 py-2 text-sm font-semibold text-text-primary focus:outline-none focus:ring-2 focus:ring-accent-primary/20 focus:border-accent-primary transition-all cursor-pointer shadow-xs"
              >
                {filterOptions.map((opt) => (
                  <option key={opt.id} value={opt.id} className="bg-bg-card text-text-primary">
                    {opt.label}
                  </option>
                ))}
              </select>
              <div className="pointer-events-none absolute right-3 top-1/2 -translate-y-1/2 text-text-secondary flex items-center">
                <KeyboardArrowDownRoundedIcon sx={{ fontSize: 20 }} />
              </div>
            </div>
          </div>

          {/* Active Range Indicator */}
          <div className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-accent-soft border border-accent-border text-accent-primary text-xs font-semibold">
            <CalendarTodayRoundedIcon sx={{ fontSize: 14 }} />
            <span>Active Range: <strong>{dateRangeLabel}</strong></span>
          </div>
        </div>

        <div className="flex items-center gap-3 text-xs text-text-secondary font-medium">
          <span className="px-3 py-1.5 rounded-xl bg-bg-surface border border-border-subtle">
            Filtered Records: <strong className="text-text-primary font-bold">{totalOrders}</strong>
          </span>
        </div>
      </div>

      {/* Main Table Card Component - Fills available viewport height */}
      <div className="bg-card rounded-2xl sm:rounded-3xl shadow-[0_2px_10px_rgba(0,0,0,0.02)] border border-border-subtle overflow-hidden flex flex-col w-full flex-1 min-h-0">
        {/* Scrollable Table Viewport - only this component scrolls */}
        <div className="flex-1 min-h-0 overflow-y-auto overflow-x-auto [scrollbar-width:thin] [scrollbar-color:#94a3b8_#f1f5f9] [&::-webkit-scrollbar]:w-2 [&::-webkit-scrollbar-track]:bg-bg-surface [&::-webkit-scrollbar-thumb]:bg-slate-300 hover:[&::-webkit-scrollbar-thumb]:bg-slate-400 [&::-webkit-scrollbar-thumb]:rounded-full">
          <table className="w-full border-collapse">
            <thead className="sticky top-0 bg-bg-surface/95 backdrop-blur-md z-10 border-b border-border-subtle shadow-xs">
              <tr>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Order Reference
                </th>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Booking Date & Time
                </th>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Seats Reserved
                </th>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Total Fare
                </th>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Payment Mode
                </th>
                <th className="py-3.5 px-4 text-left text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Status
                </th>
                <th className="py-3.5 px-4 text-right text-text-secondary font-semibold text-xs tracking-wider uppercase">
                  Actions
                </th>
              </tr>
            </thead>
            <tbody>
              {loading ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center text-text-secondary">
                    <div className="flex flex-col items-center justify-center gap-2">
                      <div className="w-8 h-8 border-3 border-accent-primary border-t-transparent rounded-full animate-spin"></div>
                      <span className="text-sm font-medium">Loading {dateRangeLabel.toLowerCase()} orders...</span>
                    </div>
                  </td>
                </tr>
              ) : orders.length === 0 ? (
                <tr>
                  <td colSpan={7} className="p-16 text-center text-text-secondary">
                    <div className="flex flex-col items-center justify-center">
                      <ReceiptLongRoundedIcon sx={{ fontSize: 44 }} className="text-gray-300 mb-2" />
                      <p className="font-semibold text-text-primary text-sm">No orders found</p>
                      <p className="text-xs text-text-secondary mt-1">
                        No transactions recorded for {dateRangeLabel.toLowerCase()} matching the &ldquo;{filterOptions.find(f => f.id === activeFilter)?.label}&rdquo; filter.
                      </p>
                    </div>
                  </td>
                </tr>
              ) : (
                orders.map((order) => {
                  const isConfirmed = order.booking_status === "confirmed";
                  const isCancelled = order.booking_status === "cancelled";
                  const isPending = order.booking_status === "pending";

                  return (
                    <tr
                      key={order.id}
                      className="border-b border-border-subtle/50 last:border-0 transition-colors duration-150 hover:bg-accent-soft/20"
                    >
                      {/* Order Reference */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-2.5">
                          <div className="w-8 h-8 rounded-xl bg-accent-soft border border-accent-border text-accent-primary flex items-center justify-center shrink-0">
                            <ReceiptLongRoundedIcon sx={{ fontSize: 16 }} />
                          </div>
                          <div className="min-w-0">
                            <span className="font-bold text-text-primary font-mono text-sm block">
                              {order.order_number}
                            </span>
                            <div className="text-[11px] text-text-secondary font-medium truncate max-w-[220px]">
                              {order.route_name ? (
                                <span className="text-accent-primary font-semibold">{order.route_name}</span>
                              ) : (
                                `ID #${order.id}`
                              )}
                              {order.bus_number ? ` • ${order.bus_number}` : ""}
                            </div>
                          </div>
                        </div>
                      </td>

                      {/* Date & Time */}
                      <td className="py-3 px-4 text-text-secondary text-xs">
                        <div className="font-medium text-text-primary">
                          {new Date(order.created_at.slice(0, 19) + "Z").toLocaleDateString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            year: "numeric",
                            month: "short",
                            day: "numeric",
                          })}
                        </div>
                        <div className="text-[11px] text-text-secondary mt-0.5">
                          {new Date(order.created_at.slice(0, 19) + "Z").toLocaleTimeString("en-IN", {
                            timeZone: "Asia/Kolkata",
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </div>
                      </td>

                      {/* Seats */}
                      <td className="py-3 px-4">
                        <div className="flex items-center gap-1.5">
                          <EventSeatRoundedIcon sx={{ fontSize: 15 }} className="text-text-secondary" />
                          <span className="font-bold text-text-primary text-xs">
                            {order.total_seats} {order.total_seats === 1 ? "Seat" : "Seats"}
                          </span>
                        </div>
                        {order.seat_numbers && (
                          <span className="inline-block mt-1 px-2 py-0.5 rounded bg-bg-surface text-text-secondary border border-border-subtle text-[10px] font-mono font-medium">
                            Seats: {order.seat_numbers}
                          </span>
                        )}
                      </td>

                      {/* Amount */}
                      <td className="py-3 px-4">
                        <span className="font-black text-text-primary text-base">
                          ₹{order.total_amount}
                        </span>
                      </td>

                      {/* Payment Mode */}
                      <td className="py-3 px-4">
                        <span className="inline-flex items-center gap-1 px-2.5 py-1 rounded-lg text-xs font-semibold uppercase bg-bg-surface text-text-secondary border border-border-subtle">
                          <PaymentRoundedIcon sx={{ fontSize: 13 }} className="text-text-secondary" />
                          <span>{order.payment_mode || "UPI"}</span>
                        </span>
                      </td>

                      {/* Status */}
                      <td className="py-3 px-4">
                        <div className="flex flex-col gap-1 items-start">
                          <span
                            className={`px-2.5 py-0.5 rounded-full text-xs font-bold capitalize flex items-center gap-1.5 shadow-xs ${
                              isConfirmed
                                ? "bg-accent-soft text-accent-primary border border-accent-border"
                                : isCancelled
                                ? "bg-red-50 text-danger border border-red-200 dark:bg-red-900/30 dark:text-red-400 dark:border-red-800/50"
                                : isPending
                                ? "bg-amber-50 text-amber-700 border border-amber-200 dark:bg-amber-900/30 dark:text-amber-400 dark:border-amber-800/50"
                                : "bg-bg-surface text-text-secondary border border-border-subtle"
                            }`}
                          >
                            <span
                              className={`w-1.5 h-1.5 rounded-full ${
                                isConfirmed
                                  ? "bg-accent-primary"
                                  : isCancelled
                                  ? "bg-red-500"
                                  : "bg-amber-500"
                              }`}
                            ></span>
                            <span>{order.booking_status}</span>
                          </span>

                          <span className="text-[10px] text-text-secondary capitalize pl-0.5">
                            Pay: {order.payment_status}
                          </span>
                        </div>
                      </td>

                      {/* Actions */}
                      <td className="py-3 px-4 text-right">
                        {isConfirmed && (
                          <button
                            onClick={() => handleCancel(order.id)}
                            className="inline-flex items-center gap-1 px-3 py-1.5 text-xs font-semibold text-danger hover:text-white hover:bg-danger rounded-xl border border-red-200 hover:border-danger transition-all shadow-xs"
                            title="Cancel booking and refund customer"
                          >
                            <CancelRoundedIcon sx={{ fontSize: 14 }} />
                            <span>Cancel</span>
                          </button>
                        )}
                        {isCancelled && (
                          <span className="text-xs text-text-secondary italic">Refunded</span>
                        )}
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
        </div>

        {/* Pinned Pagination Controls (Footer) */}
        <div className="px-6 py-3.5 bg-bg-surface/90 border-t border-border-subtle flex flex-wrap items-center justify-between gap-4 shrink-0">
          <div className="flex items-center gap-3 text-xs text-text-secondary">
            <span>
              Showing <strong className="text-text-primary font-semibold">{startRecord}</strong> to{" "}
              <strong className="text-text-primary font-semibold">{endRecord}</strong> of{" "}
              <strong className="text-text-primary font-semibold">{totalOrders}</strong> entries
            </span>

            {/* Page Size Selector */}
            <div className="flex items-center gap-1.5 pl-3 border-l border-border-subtle">
              <span>Show</span>
              <select
                value={pageSize}
                onChange={(e) => handlePageSizeChange(Number(e.target.value))}
                className="bg-card border border-border-subtle rounded-lg px-2 py-1 text-xs font-semibold text-text-primary focus:outline-none focus:border-accent-primary cursor-pointer"
              >
                <option value={10}>10</option>
                <option value={20}>20</option>
                <option value={50}>50</option>
                <option value={100}>100</option>
              </select>
              <span>per page</span>
            </div>
          </div>

          <div className="flex items-center gap-1.5">
            <button
              onClick={() => handlePageChange(1)}
              disabled={page === 1 || loading}
              title="First Page"
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-card border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
            >
              <FirstPageRoundedIcon fontSize="small" />
            </button>

            <button
              onClick={() => handlePageChange(page - 1)}
              disabled={page === 1 || loading}
              title="Previous Page"
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-card border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
            >
              <NavigateBeforeRoundedIcon fontSize="small" />
            </button>

            <div className="flex items-center gap-1 mx-1">
              {getPageNumbers().map((p) => (
                <button
                  key={p}
                  onClick={() => handlePageChange(p)}
                  disabled={loading}
                  className={`w-8 h-8 rounded-lg text-xs font-semibold flex items-center justify-center transition-all ${
                    p === page
                      ? "bg-accent-primary text-white shadow-xs"
                      : "bg-card border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-primary"
                  }`}
                >
                  {p}
                </button>
              ))}
            </div>

            <button
              onClick={() => handlePageChange(page + 1)}
              disabled={page >= totalPages || loading}
              title="Next Page"
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-card border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
            >
              <NavigateNextRoundedIcon fontSize="small" />
            </button>

            <button
              onClick={() => handlePageChange(totalPages)}
              disabled={page >= totalPages || loading}
              title="Last Page"
              className="w-8 h-8 rounded-lg flex items-center justify-center bg-card border border-border-subtle text-text-secondary hover:text-text-primary hover:border-accent-primary disabled:opacity-40 disabled:pointer-events-none transition-colors shadow-xs"
            >
              <LastPageRoundedIcon fontSize="small" />
            </button>
          </div>
        </div>
      </div>

      <ConfirmModal
        isOpen={confirmState.isOpen}
        onClose={() => setConfirmState({ isOpen: false, id: null })}
        onConfirm={executeConfirmCancel}
        title="Cancel Booking"
        message="Are you sure you want to cancel this booking and refund the customer? This action cannot be undone."
        confirmText="Yes, Cancel & Refund"
        variant="danger"
      />
    </div>
  );
}

"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { usePathname, useRouter } from "next/navigation";
import { fetchApi } from "@/lib/api";
import DashboardRoundedIcon from "@mui/icons-material/DashboardRounded";
import AltRouteRoundedIcon from "@mui/icons-material/AltRouteRounded";
import DirectionsBusRoundedIcon from "@mui/icons-material/DirectionsBusRounded";
import PointOfSaleRoundedIcon from "@mui/icons-material/PointOfSaleRounded";
import CommuteRoundedIcon from "@mui/icons-material/CommuteRounded";
import ReceiptLongRoundedIcon from "@mui/icons-material/ReceiptLongRounded";
import LogoutRoundedIcon from "@mui/icons-material/LogoutRounded";

import { DateFilterProvider } from "@/context/DateFilterContext";
import { ThemeProvider } from "@/context/ThemeContext";
import { ToastProvider } from "@/context/ToastContext";
import ThemeSelector from "@/components/ThemeSelector";
import DateFilterDropdown from "@/components/DateFilterDropdown";

function DashboardContent({ children }: { children: React.ReactNode }) {
  const pathname = usePathname();
  const router = useRouter();

  const [userName, setUserName] = useState<string>("Admin");
  const [userEmail, setUserEmail] = useState<string>("");

  useEffect(() => {
    // Read cached admin profile
    const storedUser = localStorage.getItem("admin_user");
    if (storedUser) {
      try {
        const parsed = JSON.parse(storedUser);
        if (parsed.name) setUserName(parsed.name);
        if (parsed.email) setUserEmail(parsed.email);
      } catch (e) {}
    }

    // Fetch live profile to stay updated
    fetchApi("/auth/me")
      .then((data) => {
        if (data?.name) {
          setUserName(data.name);
          localStorage.setItem("admin_user", JSON.stringify(data));
        }
        if (data?.email) {
          setUserEmail(data.email);
        }
      })
      .catch((err) => {
        console.warn("Could not fetch current admin profile:", err);
      });
  }, []);

  const monitoringItems = [
    { name: "Overview", path: "/dashboard", icon: DashboardRoundedIcon },
    { name: "Kiosks", path: "/dashboard/kiosks", icon: PointOfSaleRoundedIcon },
    { name: "Routes", path: "/dashboard/routes", icon: AltRouteRoundedIcon },
    { name: "Buses", path: "/dashboard/buses", icon: DirectionsBusRoundedIcon },
    { name: "Trips", path: "/dashboard/trips", icon: CommuteRoundedIcon },
  ];

  const reportItems = [
    { name: "Orders", path: "/dashboard/orders", icon: ReceiptLongRoundedIcon },
  ];

  const isFixedLayout = pathname !== "/dashboard";

  const handleLogout = () => {
    localStorage.removeItem("admin_token");
    localStorage.removeItem("admin_user");
    router.push("/");
  };

  return (
    <div className="flex h-screen overflow-hidden bg-bg-primary">
      {/* Sidebar */}
      <aside className="w-[260px] h-full bg-bg-secondary flex flex-col shadow-[1px_0_10px_rgba(0,0,0,0.03)] z-10 shrink-0">
        <div className="p-6 flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-white flex items-center justify-center p-1 shadow-md shadow-gray-200/60 border border-gray-100 shrink-0">
            <Image
              src="/APSRTC.png"
              alt="APSRTC Logo"
              width={34}
              height={34}
              className="object-contain"
              priority
            />
          </div>
          <h2 className="text-xl font-black text-text-primary tracking-tight">
            APSRTC
          </h2>
        </div>
        
        <nav className="px-4 py-2 flex-1 flex flex-col gap-6">
          <div>
            <h3 className="px-4 text-xs font-semibold text-text-secondary tracking-wider mb-2 uppercase">Monitoring</h3>
            <div className="flex flex-col gap-1">
              {monitoringItems.map((item) => {
                const isActive = pathname === item.path || (item.path !== "/dashboard" && pathname.startsWith(item.path));
                const IconComponent = item.icon;
                return (
                  <Link 
                    key={item.path} 
                    href={item.path}
                    className={`px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
                      isActive 
                        ? "bg-accent-soft text-accent-primary font-semibold border border-accent-border shadow-xs" 
                        : "bg-transparent text-text-secondary font-medium hover:bg-gray-50 dark:hover:bg-card/50"
                    }`}
                  >
                    <span className="flex items-center justify-center">
                      <IconComponent fontSize="small" />
                    </span>
                    <span className="text-sm">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>

          <div>
            <h3 className="px-4 text-xs font-semibold text-text-secondary tracking-wider mb-2 uppercase">Reports</h3>
            <div className="flex flex-col gap-1">
              {reportItems.map((item) => {
                const isActive = pathname === item.path || pathname.startsWith(item.path);
                const IconComponent = item.icon;
                return (
                  <Link 
                    key={item.path} 
                    href={item.path}
                    className={`px-4 py-3 rounded-xl flex items-center gap-3 transition-all duration-200 ${
                      isActive 
                        ? "bg-accent-soft text-accent-primary font-semibold border border-accent-border shadow-xs" 
                        : "bg-transparent text-text-secondary font-medium hover:bg-gray-50 dark:hover:bg-card/50"
                    }`}
                  >
                    <span className="flex items-center justify-center">
                      <IconComponent fontSize="small" />
                    </span>
                    <span className="text-sm">{item.name}</span>
                  </Link>
                );
              })}
            </div>
          </div>
        </nav>

        {/* User Account / Logout */}
        <div className="p-4 border-t border-border-subtle flex items-center justify-between">
          <div className="flex items-center gap-3 min-w-0">
            <div className="w-10 h-10 rounded-full bg-accent-soft flex items-center justify-center font-bold text-accent-primary text-sm shadow-inner shrink-0 border border-accent-border">
              {userName.charAt(0).toUpperCase()}
            </div>
            <div className="min-w-0 flex-1">
              <p className="text-sm font-semibold text-text-primary truncate">{userName}</p>
              <p className="text-xs text-text-secondary truncate">{userEmail || "Admin"}</p>
            </div>
          </div>
          <button 
            onClick={handleLogout}
            title="Logout"
            className="p-2 text-text-secondary hover:text-danger rounded-lg transition-colors hover:bg-red-50 dark:hover:bg-red-900/20 shrink-0"
          >
            <LogoutRoundedIcon fontSize="small" />
          </button>
        </div>
      </aside>

      {/* Main Content Area */}
      <main className="flex-1 h-full flex flex-col overflow-hidden">
        {/* Top Navbar */}
        <header className="h-[80px] shrink-0 flex items-center px-8 bg-bg-primary">
          <div className="flex-1 flex items-center">
            {/* Modern Date Filter Dropdown with Presets & Custom Picker */}
            <DateFilterDropdown />
          </div>
          <div className="ml-auto flex items-center gap-6">
            {/* Modern Multi-Theme and Dark Mode Selector */}
            <ThemeSelector />

            {/* Profile Avatar & Details */}
            <div className="flex items-center gap-3 cursor-pointer group">
              <div 
                className="w-10 h-10 rounded-full flex items-center justify-center font-bold text-white text-sm shadow-md uppercase tracking-wider transition-all group-hover:scale-105"
                style={{ background: "var(--color-accent-gradient)" }}
              >
                {userName.split(" ").map(n => n[0]).filter(Boolean).slice(0, 2).join("") || "A"}
              </div>
              <div className="flex flex-col">
                <span className="font-semibold text-text-primary text-sm leading-tight group-hover:text-accent-primary transition-colors">
                  {userName}
                </span>
                {userEmail && (
                  <span className="text-[11px] text-text-secondary leading-tight">
                    {userEmail}
                  </span>
                )}
              </div>
            </div>
          </div>
        </header>

        {/* Page Content */}
        <div className={`flex-1 min-h-0 ${isFixedLayout ? "overflow-hidden flex flex-col" : "overflow-y-auto"} p-6 lg:p-8`}>
          <div className={`w-full max-w-[1600px] mx-auto ${isFixedLayout ? "h-full flex flex-col min-h-0" : ""}`}>
            {children}
          </div>
        </div>
      </main>
    </div>
  );
}

export default function DashboardLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <ThemeProvider>
      <DateFilterProvider>
        <ToastProvider>
          <DashboardContent>{children}</DashboardContent>
        </ToastProvider>
      </DateFilterProvider>
    </ThemeProvider>
  );
}

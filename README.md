# 🚌 APSRTC Admin Dashboard & Fleet Management Portal

[![Next.js](https://img.shields.io/badge/Next.js-16.3-black?style=flat&logo=next.js)](https://nextjs.org/)
[![React](https://img.shields.io/badge/React-19-blue?style=flat&logo=react)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-blue?style=flat&logo=typescript)](https://www.typescriptlang.org/)
[![Tailwind CSS](https://img.shields.io/badge/TailwindCSS-v4-38B2AC?style=flat&logo=tailwind-css)](https://tailwindcss.com/)
[![License: MIT](https://img.shields.io/badge/License-MIT-yellow.svg)](https://opensource.org/licenses/MIT)

A modern, high-performance web administration dashboard for the **APSRTC (Andhra Pradesh State Road Transport Corporation)** automated bus booking and self-service kiosk network. Built with Next.js 16 (App Router), React 19, TypeScript, and Tailwind CSS.

---

## 🌟 Key Features

- **📊 Executive Dashboard**: Real-time revenue telemetry, booking counts, active kiosks, bus fleet occupancy, and dynamic date filtering (Today, Last 7 Days, Last 30 Days, Custom Range).
- **🚌 Fleet & Schedule Management**: Track bus services, bus classes (Super Luxury, Garuda, Express, Ultra Deluxe, etc.), seat capacities, pricing, route assignments, and operational status.
- **🖥️ Kiosk Network Operations**: Monitor station kiosks, live heartbeat health statuses (Online, Offline, Warning), and terminal configurations.
- **🗺️ Routes & Stops Management**: Configure intercity routes, origin/destination hubs, travel durations, intermediate stop sequences, and fleet schedules.
- **🎫 Orders & Ticketing**: Live passenger booking stream, PNR status tracking (Confirmed, Cancelled, Completed), passenger contact details, boarding points, and seat allocations.
- **📑 Reports & Analytics**: Generate audit-ready financial summaries and download comprehensive reports in Excel (`.xlsx`) format.
- **💎 Glassmorphic Dark UI**: Premium design system with micro-animations, responsive layout, and intuitive workflow navigation.

---

## 🛠️ Tech Stack

- **Framework**: [Next.js 16](https://nextjs.org/) (App Router & Turbopack)
- **UI Library**: [React 19](https://react.dev/)
- **Language**: [TypeScript](https://www.typescriptlang.org/)
- **Styling**: [Tailwind CSS v4](https://tailwindcss.com/) + Custom Glassmorphism CSS
- **Icons**: [@mui/icons-material](https://mui.com/material-ui/material-icons/)
- **Data Export**: [xlsx (SheetJS)](https://sheetjs.com/)
- **Backend Communication**: Next.js API rewrites proxying requests to the FastAPI backend service

---

## 📁 Project Structure

```text
AdminDashboard/
├── public/                     # Static assets & logos (APSRTC logo, icons)
├── src/
│   ├── app/
│   │   ├── dashboard/          # Authenticated dashboard views
│   │   │   ├── buses/          # Bus fleet management & scheduling
│   │   │   ├── kiosks/         # Kiosk heartbeat & health monitoring
│   │   │   ├── orders/         # Orders & ticketing records
│   │   │   ├── reports/        # Analytics, revenue charts & Excel export
│   │   │   ├── routes/         # Route planning & stops configuration
│   │   │   ├── layout.tsx      # Dashboard sidebar & topbar navigation
│   │   │   └── page.tsx        # Executive KPI overview & metrics
│   │   ├── globals.css         # Global styling and glassmorphism tokens
│   │   ├── layout.tsx          # Root HTML layout & font configuration
│   │   └── page.tsx            # Administrator login portal
│   ├── components/             # Reusable UI components (Modal, etc.)
│   ├── context/                # Global contexts (e.g. DateFilterContext)
│   └── lib/                    # API utilities (fetch client & auth headers)
├── .env.example                # Environment variables template
├── eslint.config.mjs           # ESLint 9 flat configuration
├── next.config.ts              # Next.js configuration & API rewrites
├── package.json                # Project dependencies and scripts
├── tsconfig.json               # TypeScript configuration
└── README.md                   # Project documentation
```

---

## 🚀 Getting Started

### Prerequisites

Ensure you have the following installed on your system:
- **Node.js**: v18.18.0 or later (v20+ recommended)
- **npm** (or `pnpm` / `yarn`)
- **Backend API**: The FastAPI backend running (default: `http://127.0.0.1:8000`)

### 1. Installation

Clone the repository and install the dependencies:

```bash
git clone https://github.com/<YOUR_USERNAME>/<YOUR_REPOSITORY>.git
cd AdminDashboard
npm install
```

### 2. Configure Environment Variables

Create a local environment configuration from the example file:

```bash
cp .env.example .env.local
```

By default, the dashboard proxies `/api/admin/*` to `http://127.0.0.1:8000`. You can customize this in `.env.local`:

```env
ADMIN_API_URL=http://127.0.0.1:8000
```

### 3. Run Development Server

Start the Next.js development server:

```bash
npm run dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to access the dashboard.

---

## 📜 Available Scripts

| Command | Description |
| :--- | :--- |
| `npm run dev` | Starts the development server with Turbopack fast refresh |
| `npm run build` | Compiles TypeScript and creates an optimized production bundle |
| `npm run start` | Runs the compiled production server |
| `npm run lint` | Runs ESLint to verify code quality and style compliance |

---

## 🌐 Production Build & Deployment

To build the dashboard for production deployment:

```bash
npm run build
npm run start
```

### Deploying on Vercel
1. Push your repository to GitHub.
2. Import the repository in [Vercel](https://vercel.com).
3. Set the root directory to `AdminDashboard` (if in a monorepo).
4. Add the `ADMIN_API_URL` environment variable pointing to your deployed FastAPI backend.
5. Deploy!

---

## 📄 License

This project is licensed under the [MIT License](LICENSE).

import Sidebar from "./components/Sidebar";
import { FilterProvider } from "./context/FilterContext";

export default function DashboardLayout({
  children,
}: {
  children: React.ReactNode;
}) {
  return (
    <FilterProvider>
      <div className="flex min-h-screen bg-slate-100">
        <Sidebar />

        <main className="flex-1 overflow-auto">
          {children}
        </main>
      </div>
    </FilterProvider>
  );
}
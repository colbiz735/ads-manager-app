import { useAuth } from "@/src/context/auth-context";
import { authService } from "@/src/lib/auth";
import { adminRoles } from "@/src/lib/constants";
import { Bell, Search, User as UserIcon, Menu } from "lucide-react";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { User } from "../../types/interfaces";

interface TopNavProps {
  openMobile: () => void;
}

export default function TopNav({ openMobile }: TopNavProps) {
  const router = useRouter();
  const [isDropdownOpen, setIsDropdownOpen] = useState(false);
  const { setIsAuthenticated } = useAuth();

  const [user, setUser] = useState<User | null>(() => {
    if (typeof window === "undefined") return null;
    try {
      const saved = localStorage.getItem("user");
      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });
  const isAdmin = !!user && adminRoles.includes(user.role);

  const handleLogout = () => {
    authService.logout();
    setIsAuthenticated(false);
    router.push("/login");
  };

  return (
    <header className="flex h-16 w-full items-center justify-between border-b border-slate-200 bg-white px-4 md:px-6 relative">
      {/* Mobile Burger Menu Trigger Action Layout */}
      <div className="flex items-center gap-3">
        <button
          onClick={openMobile}
          className="rounded-lg p-2 text-slate-600 hover:bg-slate-100 md:hidden"
        >
          <Menu className="h-6 w-6" />
        </button>

        {/* Context Search bar placeholder - Hidden on very small items */}
        <div className="relative hidden sm:block w-48 md:w-80">
          <Search className="absolute left-2.5 top-2.5 h-4 w-4 text-slate-400" />
          <input
            type="search"
            placeholder="Search campaigns..."
            className="w-full rounded-lg border border-slate-300 bg-slate-50 py-1.5 pl-9 pr-4 text-sm outline-none transition-all focus:border-blue-500 focus:bg-white"
          />
        </div>
      </div>

      {/* User Profiles Panel Actions Area */}
      <div className="flex items-center gap-2 md:gap-4">
        <button className="relative rounded-full p-1.5 text-slate-500 hover:bg-slate-50 hover:text-slate-700">
          <Bell className="h-5 w-5" />
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-red-500" />
        </button>

        <div className="h-6 w-px bg-slate-200" />

        <div className="flex items-center gap-2 md:gap-3 relative">
          <button
            className="flex h-9 w-9 items-center justify-center rounded-full bg-slate-100 text-slate-600 hover:bg-slate-200 transition-colors"
            onClick={() => setIsDropdownOpen(!isDropdownOpen)}
          >
            <UserIcon className="h-5 w-5" />
          </button>

          {isDropdownOpen && (
            <div className="absolute right-0 top-12 w-48 rounded-lg border border-slate-100 bg-white p-1 shadow-lg z-50">
              {isAdmin && (
                <button
                  onClick={() => {
                    router.push("/dashboard/admin/users");
                    setIsDropdownOpen(false);
                  }}
                  className="block w-full rounded-md px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
                >
                  Admin
                </button>
              )}
              <button
                onClick={() => {
                  router.push("/dashboard/settings/profile");
                  setIsDropdownOpen(false);
                }}
                className="block w-full rounded-md px-4 py-2 text-left text-sm text-slate-700 hover:bg-slate-50"
              >
                Profile
              </button>
              <button
                onClick={handleLogout}
                className="block w-full rounded-md px-4 py-2 text-left text-sm text-red-600 hover:bg-red-50"
              >
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser, UserButton } from "@clerk/clerk-react";
import { Menu, X } from "lucide-react";

export default function Profile() {
  const { user } = useUser();
  const location = useLocation();
  const [navOpen, setNavOpen] = useState(false);
  const navItems = useMemo(
    () => [
      { label: "Dashboard", href: "/student/dashboard" },
      { label: "Submit Essay", href: "/student/submit" },
      { label: "Leaderboard", href: "/student/leaderboard" },
      { label: "Profile", href: "/student/profile" },
    ],
    []
  );

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  const initials = useMemo(() => {
    if (!user?.fullName) return "";
    return user.fullName
      .split(" ")
      .map((part) => part[0]?.toUpperCase())
      .filter(Boolean)
      .slice(0, 2)
      .join("");
  }, [user?.fullName]);

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8 lg:px-12">
          <Link
            to="/student/dashboard"
            className="flex items-center gap-2 text-lg font-semibold text-gray-900"
          >
            <span>Writing Course</span>
            <span className="hidden text-sm font-medium text-blue-600 sm:inline">
              Student
            </span>
          </Link>
          <nav className="hidden items-center gap-6 text-sm font-medium text-gray-600 md:flex">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`transition-colors hover:text-gray-900 ${
                  location.pathname === item.href ? "text-gray-900" : ""
                }`}
              >
                {item.label}
              </Link>
            ))}
          </nav>
          <div className="flex items-center gap-3">
            <button
              type="button"
              className="inline-flex items-center justify-center rounded-lg border border-gray-200 p-2 text-gray-600 transition-colors hover:bg-gray-100 focus-visible:outline-none md:hidden"
              onClick={() => setNavOpen((prev) => !prev)}
              aria-label="Toggle menu"
            >
              {navOpen ? (
                <X className="h-5 w-5" />
              ) : (
                <Menu className="h-5 w-5" />
              )}
            </button>
            <UserButton afterSignOutUrl="/" />
          </div>
        </div>
        <div
          className={`md:hidden ${
            navOpen
              ? "max-h-64 opacity-100"
              : "pointer-events-none max-h-0 opacity-0"
          } overflow-hidden border-t border-gray-200 bg-white transition-all duration-200 ease-in-out`}
        >
          <div className="space-y-2 px-6 py-4 sm:px-8">
            {navItems.map((item) => (
              <Link
                key={item.href}
                to={item.href}
                className={`block rounded-lg px-3 py-2 text-sm font-medium transition-colors ${
                  location.pathname === item.href
                    ? "bg-blue-50 text-blue-700"
                    : "text-gray-700 hover:bg-gray-100 hover:text-gray-900"
                }`}
              >
                {item.label}
              </Link>
            ))}
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-2xl px-6 py-8 sm:px-8 lg:px-12">
        <div className="space-y-8">
          <div>
            <h1 className="mb-2 text-3xl font-bold text-gray-900">Profile</h1>
            <p className="text-gray-600">Manage your account settings</p>
          </div>

          <div className="rounded-xl border border-gray-200 bg-white p-6 shadow-sm sm:p-8">
            <div className="mb-8 flex items-center gap-6">
              <div className="flex h-20 w-20 items-center justify-center rounded-full bg-blue-600 text-2xl font-bold text-white">
                {initials || "--"}
              </div>
              <div>
                <h2 className="text-2xl font-semibold text-gray-900">
                  {user?.fullName || "Student"}
                </h2>
                <p className="text-gray-500">
                  {user?.primaryEmailAddress?.emailAddress ||
                    "No email on file"}
                </p>
              </div>
            </div>

            <div className="space-y-6">
              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Display Name
                </label>
                <input
                  type="text"
                  value={user?.fullName ?? ""}
                  disabled
                  className="w-full rounded-lg border border-gray-300 px-4 py-2 text-gray-600 outline-none focus:border-transparent focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="mb-2 block text-sm font-medium text-gray-700">
                  Email
                </label>
                <input
                  type="email"
                  value={user?.primaryEmailAddress?.emailAddress ?? ""}
                  disabled
                  className="w-full rounded-lg border border-gray-300 bg-gray-50 px-4 py-2 text-gray-500"
                />
              </div>

              <div className="border-t border-gray-200 pt-4">
                <h3 className="mb-4 text-sm font-medium text-gray-700">
                  Account Settings
                </h3>
                <div className="flex flex-col gap-4 sm:flex-row sm:items-center">
                  <UserButton afterSignOutUrl="/" />
                  <p className="text-sm text-gray-600">
                    Manage authentication, sessions, and security preferences
                  </p>
                </div>
              </div>

              <div className="pt-2">
                <p className="text-xs text-gray-500">
                  To update your profile details, use the Clerk account modal
                  via the authentication settings above.
                </p>
              </div>
            </div>
          </div>
        </div>
      </main>
    </div>
  );
}

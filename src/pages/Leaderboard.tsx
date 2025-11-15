import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, UserButton } from "@clerk/clerk-react";
import { useStudents } from "@/lib/supabase-hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Menu, X } from "lucide-react";

export default function Leaderboard() {
  const { getToken, isSignedIn } = useAuth();
  const [supabaseToken, setSupabaseToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const isTeacherRoute = location.pathname.startsWith("/teacher");
  const navItems = useMemo(
    () =>
      isTeacherRoute
        ? [
            { label: "Dashboard", href: "/teacher/dashboard" },
            { label: "Leaderboard", href: "/teacher/leaderboard" },
          ]
        : [
            { label: "Dashboard", href: "/student/dashboard" },
            { label: "Submit Essay", href: "/student/submit" },
            { label: "Leaderboard", href: "/student/leaderboard" },
            { label: "Profile", href: "/student/profile" },
          ],
    [isTeacherRoute]
  );
  const portalHome = isTeacherRoute
    ? "/teacher/dashboard"
    : "/student/dashboard";
  const portalLabel = isTeacherRoute ? "Teacher" : "Student";

  useEffect(() => {
    let isMounted = true;

    async function loadToken(showLoading = true) {
      if (!isSignedIn) {
        if (isMounted) {
          setSupabaseToken(null);
          if (showLoading) {
            setTokenLoading(false);
          }
        }
        return;
      }

      if (showLoading) {
        setTokenLoading(true);
      }
      try {
        const token = await getToken({
          template: "supabase",
          skipCache: true,
          refresh: true,
        } as any);
        if (isMounted) {
          setSupabaseToken(token ?? null);
        }
      } catch (err) {
        console.error("Failed to load Supabase token", err);
        if (isMounted) {
          setSupabaseToken(null);
        }
      } finally {
        if (isMounted && showLoading) {
          setTokenLoading(false);
        }
      }
    }

    loadToken();
    const intervalId = window.setInterval(() => {
      loadToken(false).catch((err) =>
        console.error("Failed to refresh Supabase token", err)
      );
    }, 15 * 60 * 1000);
    return () => {
      isMounted = false;
      window.clearInterval(intervalId);
    };
  }, [getToken, isSignedIn]);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  const { students, loading, error } = useStudents(supabaseToken);

  // Sort students by average score (descending)
  const sortedStudents = [...students].sort(
    (a, b) => b.averageScore - a.averageScore
  );

  const getRankIcon = (index: number) => {
    if (index === 0) return "🥇";
    if (index === 1) return "🥈";
    if (index === 2) return "🥉";
    return null;
  };

  const getRankBadge = (index: number) => {
    if (index === 0)
      return (
        <span className="px-3 py-1 bg-yellow-100 text-yellow-700 rounded-full text-sm font-medium">
          🥇 1st
        </span>
      );
    if (index === 1)
      return (
        <span className="px-3 py-1 bg-gray-100 text-gray-700 rounded-full text-sm font-medium">
          🥈 2nd
        </span>
      );
    if (index === 2)
      return (
        <span className="px-3 py-1 bg-orange-100 text-orange-700 rounded-full text-sm font-medium">
          🥉 3rd
        </span>
      );
    return (
      <span className="px-3 py-1 bg-gray-100 text-gray-500 rounded-full text-sm font-medium">
        #{index + 1}
      </span>
    );
  };

  const getAvatar = (name: string) => {
    const initials = name
      .split(" ")
      .map((n) => n[0])
      .join("")
      .toUpperCase()
      .slice(0, 2);
    return (
      <div className="w-10 h-10 sm:w-12 sm:h-12 rounded-full bg-blue-600 text-white flex items-center justify-center font-semibold text-sm sm:text-base">
        {initials}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="mx-auto flex h-16 max-w-6xl items-center justify-between px-6 sm:px-8 lg:px-12">
          <Link
            to={portalHome}
            className="flex items-center gap-2 text-lg font-semibold text-gray-900"
          >
            <span>Writing Course</span>
            <span className="hidden text-sm font-medium text-blue-600 sm:inline">
              {portalLabel}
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

      <main className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-8 lg:px-12">
        {tokenLoading || loading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">Error loading leaderboard</p>
            <p className="text-sm">{error}</p>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            <div>
              <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                Leaderboard
              </h1>
              <p className="text-base text-gray-600">
                Top performers based on average band scores
              </p>
            </div>

            {sortedStudents.length >= 3 && (
              <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
                {sortedStudents.slice(0, 3).map((student, index) => (
                  <Card
                    key={student.id}
                    className={`border-2 shadow-lg ${
                      index === 0
                        ? "border-yellow-400"
                        : index === 1
                        ? "border-gray-300"
                        : "border-orange-300"
                    }`}
                  >
                    <CardContent className="pt-6">
                      <div className="text-center">
                        <div className="mb-3 flex justify-center text-3xl">
                          {getRankIcon(index)}
                        </div>
                        <div className="mb-3 flex justify-center">
                          {getAvatar(student.name)}
                        </div>
                        <h3 className="mb-2 text-base font-semibold text-gray-900 sm:text-lg">
                          {student.name}
                        </h3>
                        <div className="mb-2 text-2xl font-bold text-blue-600 sm:text-3xl">
                          {student.averageScore.toFixed(1)}
                        </div>
                        <p className="text-xs text-gray-500 sm:text-sm">
                          {student.totalEssays} essay
                          {student.totalEssays !== 1 ? "s" : ""}
                        </p>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            )}

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  All Rankings
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="w-20">Rank</TableHead>
                        <TableHead>Student</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Average Score
                        </TableHead>
                        <TableHead className="sm:hidden">Score</TableHead>
                        <TableHead className="hidden md:table-cell">
                          Essays
                        </TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {sortedStudents.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={5}
                            className="py-8 text-center text-gray-500"
                          >
                            No students yet. Students will appear here after
                            submitting essays.
                          </TableCell>
                        </TableRow>
                      ) : (
                        sortedStudents.map((student, index) => (
                          <TableRow
                            key={student.id}
                            className={index < 3 ? "bg-blue-50/30" : ""}
                          >
                            <TableCell>
                              <div className="flex items-center gap-2">
                                {getRankBadge(index)}
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <div className="hidden sm:block">
                                  {getAvatar(student.name)}
                                </div>
                                <div>
                                  <div className="text-sm font-medium text-gray-900">
                                    {student.name}
                                  </div>
                                  <div className="text-xs text-gray-500">
                                    {student.totalEssays} essays •{" "}
                                    {student.averageScore.toFixed(1)} avg
                                  </div>
                                </div>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex items-center gap-3">
                                <span className="text-base font-bold text-blue-600 sm:text-lg">
                                  {student.averageScore.toFixed(1)}
                                </span>
                                <div className="hidden h-2 w-24 rounded-full bg-gray-200 sm:block">
                                  <div
                                    className="h-2 rounded-full bg-blue-600 transition-all"
                                    style={{
                                      width: `${
                                        (student.averageScore / 9) * 100
                                      }%`,
                                    }}
                                  />
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="hidden text-sm text-gray-500 md:table-cell">
                              {student.totalEssays} essay
                              {student.totalEssays !== 1 ? "s" : ""}
                            </TableCell>
                          </TableRow>
                        ))
                      )}
                    </TableBody>
                  </Table>
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

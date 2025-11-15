import { useEffect, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useUser, useAuth, UserButton } from "@clerk/clerk-react";
import { useStudentEssays, getOrCreateStudent } from "@/lib/supabase-hooks";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { BarChart3, TrendingUp, Loader2, Menu, X } from "lucide-react";

export default function StudentDashboard() {
  const { user } = useUser();
  const { getToken, isSignedIn } = useAuth();
  const [supabaseToken, setSupabaseToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [loadingStudent, setLoadingStudent] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const navItems = [
    { label: "Dashboard", href: "/student/dashboard" },
    { label: "Submit Essay", href: "/student/submit" },
    { label: "Leaderboard", href: "/student/leaderboard" },
    { label: "Profile", href: "/student/profile" },
  ];

  // Load Supabase token from Clerk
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

  // Get or create student when user/token loads
  useEffect(() => {
    let isMounted = true;

    async function initializeStudent() {
      if (
        !supabaseToken ||
        !user?.id ||
        !user.fullName ||
        !user.primaryEmailAddress?.emailAddress
      ) {
        if (!tokenLoading && isMounted) {
          setLoadingStudent(false);
        }
        return;
      }

      setLoadingStudent(true);
      const result = await getOrCreateStudent(
        user.id,
        user.fullName,
        user.primaryEmailAddress.emailAddress,
        "student",
        supabaseToken
      );
      if (isMounted && result.success && result.data) {
        setStudentId(result.data.id);
      }
      if (isMounted) {
        setLoadingStudent(false);
      }
    }

    initializeStudent();
    return () => {
      isMounted = false;
    };
  }, [user, supabaseToken, tokenLoading]);

  useEffect(() => {
    setNavOpen(false);
  }, [location.pathname]);

  const {
    essays,
    loading: loadingEssays,
    error,
  } = useStudentEssays(studentId || "", supabaseToken);

  const progressPercentage =
    essays.length > 0
      ? Math.round(
          (essays.filter((e) => e.status === "reviewed").length /
            essays.length) *
            100
        )
      : 0;

  const getStatusBadge = (status: string) => {
    if (status === "reviewed") {
      return (
        <Badge className="bg-green-100 text-green-700 hover:bg-green-100 border-green-200">
          Reviewed
        </Badge>
      );
    }
    return (
      <Badge className="bg-yellow-100 text-yellow-700 hover:bg-yellow-100 border-yellow-200">
        Submitted
      </Badge>
    );
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-6 sm:px-8 lg:px-12">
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

      <main className="w-full bg-gray-50 py-8 lg:py-16">
        {tokenLoading || loadingStudent || loadingEssays ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">Error loading data</p>
            <p className="text-sm">{error}</p>
          </div>
        ) : (
          <div className="mx-auto w-full space-y-8 px-6 sm:px-8 lg:px-12">
            <div className="rounded-3xl bg-linear-to-r from-blue-600/10 via-blue-500/5 to-transparent p-8 shadow-sm">
              <h1 className="text-3xl font-bold text-gray-900 sm:text-4xl">
                Dashboard
              </h1>
              <p className="mt-2 max-w-xl text-sm text-gray-600 sm:text-base">
                Welcome back! Here's a snapshot of your writing progress and
                recent submissions.
              </p>
            </div>

            <Card className="overflow-hidden rounded-3xl border border-gray-100 bg-white shadow-sm">
              <CardContent className="p-6 sm:p-8">
                <div className="flex flex-col gap-6 sm:flex-row sm:items-center sm:justify-between">
                  <div>
                    <p className="text-sm font-semibold uppercase tracking-wide text-gray-500">
                      Overall Progress
                    </p>
                    <h2 className="mt-2 text-3xl font-bold text-gray-900 sm:text-4xl">
                      {progressPercentage}%
                    </h2>
                  </div>
                  <div className="w-full sm:max-w-sm">
                    <Progress value={progressPercentage} className="h-3" />
                    <div className="mt-2 flex items-center justify-between text-xs text-gray-500">
                      <span>Submitted</span>
                      <span>
                        {essays.filter((e) => e.status === "reviewed").length}{" "}
                        reviewed
                      </span>
                    </div>
                  </div>
                </div>
              </CardContent>
            </Card>

            <div className="grid grid-cols-1 gap-4 md:grid-cols-2">
              <Card className="rounded-3xl border border-gray-100 bg-white shadow-sm transition-transform hover:-translate-y-1 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-semibold text-gray-600">
                    Total Essays
                  </CardTitle>
                  <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                    <BarChart3 className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-gray-900">
                    {essays.length}
                  </p>
                  <p className="mt-2 text-sm text-gray-500">
                    {essays.filter((e) => e.status === "reviewed").length}{" "}
                    reviewed
                  </p>
                </CardContent>
              </Card>

              <Card className="rounded-3xl border border-gray-100 bg-white shadow-sm transition-transform hover:-translate-y-1 hover:shadow-lg">
                <CardHeader className="flex flex-row items-center justify-between pb-2">
                  <CardTitle className="text-sm font-semibold text-gray-600">
                    Progress
                  </CardTitle>
                  <div className="rounded-xl bg-blue-100 p-2 text-blue-600">
                    <TrendingUp className="h-5 w-5" />
                  </div>
                </CardHeader>
                <CardContent>
                  <p className="text-4xl font-bold text-gray-900">
                    {progressPercentage}%
                  </p>
                  <p className="mt-2 text-sm text-gray-500">Completion rate</p>
                </CardContent>
              </Card>
            </div>

            <Card className="rounded-3xl border border-gray-100 bg-white shadow-sm">
              <CardHeader className="border-b border-gray-100 pb-4">
                <CardTitle className="text-lg font-semibold text-gray-900">
                  My Essays
                </CardTitle>
              </CardHeader>
              <CardContent className="p-6 sm:p-8">
                <div className="space-y-4">
                  {essays.length === 0 ? (
                    <div className="rounded-2xl border border-dashed border-gray-200 p-12 text-center text-gray-500">
                      <p className="text-base font-medium">
                        No essays submitted yet.
                      </p>
                      <p className="mt-1 text-sm">
                        Start by submitting your first essay!
                      </p>
                    </div>
                  ) : (
                    essays.map((essay) => (
                      <div
                        key={essay.id}
                        className="rounded-2xl border border-gray-100 bg-gray-50/60 p-5 transition hover:border-gray-200 hover:bg-white"
                      >
                        <div className="flex flex-col gap-3 sm:flex-row sm:items-start sm:justify-between">
                          <div className="flex-1">
                            <h3 className="text-lg font-semibold text-gray-900">
                              {essay.title}
                            </h3>
                            <p className="text-sm text-gray-500">
                              Submitted on {formatDate(essay.submittedAt)}
                            </p>
                          </div>
                          {getStatusBadge(essay.status)}
                        </div>
                        {essay.bandScore && (
                          <div className="mt-3 text-sm text-gray-600">
                            <span className="font-medium text-gray-700">
                              Band Score:
                            </span>{" "}
                            <span className="text-lg font-semibold text-blue-600">
                              {essay.bandScore}
                            </span>
                          </div>
                        )}
                        {essay.feedback && (
                          <div className="mt-3 rounded-xl bg-white/80 p-4 text-sm text-gray-600">
                            <span className="font-semibold text-gray-700">
                              Feedback:
                            </span>{" "}
                            {essay.feedback}
                          </div>
                        )}
                      </div>
                    ))
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        )}
      </main>
    </div>
  );
}

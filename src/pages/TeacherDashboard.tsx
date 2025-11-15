import { useEffect, useMemo, useState } from "react";
import { Link, useLocation } from "react-router-dom";
import { useAuth, UserButton } from "@clerk/clerk-react";
import {
  useAllEssays,
  reviewEssay,
  resetCourseData,
} from "@/lib/supabase-hooks";
import type { Essay } from "../types";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Badge } from "@/components/ui/badge";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Loader2, Menu, Search, X } from "lucide-react";

export default function TeacherDashboard() {
  const { getToken, isSignedIn } = useAuth();
  const [supabaseToken, setSupabaseToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);
  const [selectedEssay, setSelectedEssay] = useState<Essay | null>(null);
  const [isModalOpen, setIsModalOpen] = useState(false);
  const [feedback, setFeedback] = useState("");
  const [bandScore, setBandScore] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [filterStatus, setFilterStatus] = useState<
    "all" | "submitted" | "reviewed"
  >("all");
  const [searchQuery, setSearchQuery] = useState("");
  const [navOpen, setNavOpen] = useState(false);
  const [resetDialogOpen, setResetDialogOpen] = useState(false);
  const [resettingCourse, setResettingCourse] = useState(false);
  const [resetError, setResetError] = useState<string | null>(null);
  const location = useLocation();
  const navItems = useMemo(
    () => [
      { label: "Dashboard", href: "/teacher/dashboard" },
      { label: "Leaderboard", href: "/teacher/leaderboard" },
    ],
    []
  );

  // Load Supabase token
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

  const { essays, loading: loadingEssays, error } = useAllEssays(supabaseToken);

  // Filter essays
  const filteredEssays = essays.filter((essay) => {
    const matchesStatus =
      filterStatus === "all" || essay.status === filterStatus;
    const matchesSearch =
      searchQuery === "" ||
      essay.studentName.toLowerCase().includes(searchQuery.toLowerCase()) ||
      essay.title.toLowerCase().includes(searchQuery.toLowerCase());
    return matchesStatus && matchesSearch;
  });

  const handleReview = (essay: Essay) => {
    setSelectedEssay(essay);
    setFeedback(essay.feedback || "");
    setBandScore(essay.bandScore?.toString() || "");
    setIsModalOpen(true);
  };

  const handleSubmitReview = async () => {
    if (!selectedEssay || !feedback.trim() || !bandScore) {
      alert("Please fill in both feedback and band score");
      return;
    }

    if (!supabaseToken) {
      alert("Authentication error. Please refresh and try again.");
      return;
    }

    const score = parseFloat(bandScore);
    if (isNaN(score) || score < 0 || score > 9) {
      alert("Band score must be between 0 and 9");
      return;
    }

    setIsSubmitting(true);
    const freshToken = await getToken({
      template: "supabase",
      skipCache: true,
      refresh: true,
    } as any);
    const result = await reviewEssay(
      selectedEssay.id,
      score,
      feedback.trim(),
      freshToken || supabaseToken || ""
    );

    setIsSubmitting(false);

    if (result.success) {
      setIsModalOpen(false);
      setSelectedEssay(null);
      setFeedback("");
      setBandScore("");
      alert("Review submitted successfully!");
    } else {
      alert(`Error: ${result.error || "Failed to submit review"}`);
    }
  };

  const handleResetCourseData = async () => {
    try {
      setResetError(null);
      setResettingCourse(true);
      const token = await getToken({
        template: "supabase",
        skipCache: true,
        refresh: true,
      } as any);
      if (!token) {
        throw new Error("Supabase token topilmadi");
      }
      await resetCourseData(token);
      setResetDialogOpen(false);
      alert(
        "Barcha studentlar va esseylar o'chirildi. Yangi oy uchun tizim tayyor."
      );
      window.location.reload();
    } catch (err: any) {
      console.error("Failed to reset course data", err);
      setResetError(err.message || "Kutilmagan xatolik yuz berdi");
    } finally {
      setResettingCourse(false);
    }
  };

  const formatDate = (dateString: string) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
      hour: "2-digit",
      minute: "2-digit",
    });
  };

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
        Pending
      </Badge>
    );
  };

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="sticky top-0 z-30 border-b border-gray-200 bg-white/90 backdrop-blur supports-backdrop-filter:bg-white/80">
        <div className="mx-auto flex h-16 w-full items-center justify-between px-6 sm:px-8 lg:px-12">
          <Link
            to="/teacher/dashboard"
            className="flex items-center gap-2 text-lg font-semibold text-gray-900"
          >
            <span>Writing Course</span>
            <span className="hidden text-sm font-medium text-blue-600 sm:inline">
              Teacher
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
              onClick={() => setResetDialogOpen(true)}
              className="hidden rounded-full border border-red-200 px-4 py-1.5 text-xs font-semibold text-red-600 transition hover:bg-red-50 md:inline-flex"
            >
              Kurs ma'lumotlarini tozalash
            </button>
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
            <button
              type="button"
              onClick={() => {
                setNavOpen(false);
                setResetDialogOpen(true);
              }}
              className="block w-full rounded-lg border border-red-200 px-3 py-2 text-sm font-semibold text-red-600 transition hover:bg-red-50"
            >
              Kurs ma'lumotlarini tozalash
            </button>
          </div>
        </div>
      </header>

      <main className="mx-auto w-full max-w-6xl px-6 py-8 sm:px-8 lg:px-12">
        {tokenLoading || loadingEssays ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : error ? (
          <div className="rounded-lg border border-red-200 bg-red-50 p-4 text-red-700">
            <p className="font-semibold">Error loading data</p>
            <p className="text-sm">{error}</p>
          </div>
        ) : (
          <div className="space-y-6 sm:space-y-8">
            <div>
              <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                Teacher Dashboard
              </h1>
              <p className="text-base text-gray-600">
                Review and provide feedback on student essays
              </p>
            </div>

            <div className="grid grid-cols-1 gap-4 sm:grid-cols-3 sm:gap-6">
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-600">
                    Total Essays
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-gray-900 sm:text-4xl">
                    {essays.length}
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-600">
                    Pending Review
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-yellow-600 sm:text-4xl">
                    {essays.filter((e) => e.status === "submitted").length}
                  </div>
                </CardContent>
              </Card>
              <Card className="shadow-sm">
                <CardHeader className="pb-3">
                  <CardTitle className="text-sm font-semibold text-gray-600">
                    Reviewed
                  </CardTitle>
                </CardHeader>
                <CardContent>
                  <div className="text-3xl font-bold text-green-600 sm:text-4xl">
                    {essays.filter((e) => e.status === "reviewed").length}
                  </div>
                </CardContent>
              </Card>
            </div>

            <Card className="shadow-sm">
              <CardContent className="pt-6">
                <div className="flex flex-col gap-4 sm:flex-row">
                  <div className="flex-1">
                    <div className="relative">
                      <Search className="absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-gray-400" />
                      <input
                        type="text"
                        placeholder="Search by student name or title..."
                        value={searchQuery}
                        onChange={(e) => setSearchQuery(e.target.value)}
                        className="w-full rounded-lg border border-gray-300 px-10 py-2 text-sm outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500"
                      />
                    </div>
                  </div>
                  <div className="flex gap-2">
                    <button
                      onClick={() => setFilterStatus("all")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        filterStatus === "all"
                          ? "bg-blue-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      All
                    </button>
                    <button
                      onClick={() => setFilterStatus("submitted")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        filterStatus === "submitted"
                          ? "bg-yellow-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Pending
                    </button>
                    <button
                      onClick={() => setFilterStatus("reviewed")}
                      className={`rounded-lg px-4 py-2 text-sm font-medium transition-colors ${
                        filterStatus === "reviewed"
                          ? "bg-green-600 text-white"
                          : "bg-gray-100 text-gray-700 hover:bg-gray-200"
                      }`}
                    >
                      Reviewed
                    </button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="shadow-sm">
              <CardHeader>
                <CardTitle className="text-lg font-semibold text-gray-900">
                  Student Essays ({filteredEssays.length})
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="overflow-x-auto">
                  <Table>
                    <TableHeader>
                      <TableRow>
                        <TableHead className="min-w-[120px]">Student</TableHead>
                        <TableHead className="min-w-[200px]">Title</TableHead>
                        <TableHead className="hidden sm:table-cell">
                          Status
                        </TableHead>
                        <TableHead className="hidden md:table-cell">
                          Date
                        </TableHead>
                        <TableHead className="hidden lg:table-cell">
                          Score
                        </TableHead>
                        <TableHead className="text-right">Action</TableHead>
                      </TableRow>
                    </TableHeader>
                    <TableBody>
                      {filteredEssays.length === 0 ? (
                        <TableRow>
                          <TableCell
                            colSpan={6}
                            className="py-8 text-center text-gray-500"
                          >
                            {searchQuery || filterStatus !== "all"
                              ? "No essays match your filters."
                              : "No essays submitted yet."}
                          </TableCell>
                        </TableRow>
                      ) : (
                        filteredEssays.map((essay) => (
                          <TableRow key={essay.id} className="hover:bg-gray-50">
                            <TableCell className="font-medium">
                              <div className="flex flex-col">
                                <span className="text-sm text-gray-900">
                                  {essay.studentName}
                                </span>
                                <span className="text-xs text-gray-500 sm:hidden">
                                  {formatDate(essay.submittedAt)}
                                </span>
                              </div>
                            </TableCell>
                            <TableCell>
                              <div className="flex flex-col gap-1">
                                <span className="text-sm text-gray-900">
                                  {essay.title}
                                </span>
                                <div className="flex items-center gap-2 sm:hidden">
                                  {getStatusBadge(essay.status)}
                                  {essay.bandScore && (
                                    <span className="text-xs font-semibold text-blue-600">
                                      Score: {essay.bandScore}
                                    </span>
                                  )}
                                </div>
                              </div>
                            </TableCell>
                            <TableCell className="hidden sm:table-cell">
                              {getStatusBadge(essay.status)}
                            </TableCell>
                            <TableCell className="hidden text-sm text-gray-500 md:table-cell">
                              {formatDate(essay.submittedAt)}
                            </TableCell>
                            <TableCell className="hidden lg:table-cell">
                              {essay.bandScore ? (
                                <span className="text-sm font-semibold text-blue-600">
                                  {essay.bandScore}
                                </span>
                              ) : (
                                <span className="text-sm text-gray-400">—</span>
                              )}
                            </TableCell>
                            <TableCell className="text-right">
                              <button
                                onClick={() => handleReview(essay)}
                                className="whitespace-nowrap rounded-lg bg-blue-600 px-3 py-2 text-xs font-medium text-white transition-colors hover:bg-blue-700 sm:px-4 sm:text-sm"
                              >
                                Review
                              </button>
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

      <Dialog open={resetDialogOpen} onOpenChange={setResetDialogOpen}>
        <DialogContent className="max-w-lg rounded-3xl border border-gray-200 bg-white shadow-xl">
          <DialogHeader>
            <DialogTitle className="text-xl font-semibold text-gray-900">
              Kurs ma'lumotlarini tozalash
            </DialogTitle>
            <DialogDescription className="text-sm leading-relaxed text-gray-600">
              Ushbu amal barcha studentlar, ularning esseylari va band score
              natijalarini o'chiradi. Teacher hisoblari saqlanib qoladi. Yangi
              oy uchun boshqatdan boshlashdan oldin tasdiqlang.
            </DialogDescription>
          </DialogHeader>
          {resetError && (
            <p className="rounded-md border border-red-200 bg-red-50 px-3 py-2 text-sm text-red-700">
              {resetError}
            </p>
          )}
          <DialogFooter className="flex flex-col gap-3 sm:flex-row sm:justify-end">
            <button
              type="button"
              onClick={() => setResetDialogOpen(false)}
              className="w-full rounded-lg border border-gray-300 px-5 py-2 text-sm font-medium text-gray-700 transition hover:bg-gray-100 sm:w-auto"
              disabled={resettingCourse}
            >
              Bekor qilish
            </button>
            <button
              type="button"
              onClick={handleResetCourseData}
              className="w-full rounded-lg bg-red-600 px-5 py-2 text-sm font-semibold text-white shadow-sm transition hover:bg-red-700 disabled:cursor-not-allowed disabled:bg-red-400 sm:w-auto"
              disabled={resettingCourse}
            >
              {resettingCourse ? (
                <span className="flex items-center justify-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Tozalanmoqda...
                </span>
              ) : (
                "Ha, hammasini o'chir"
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>

      <Dialog open={isModalOpen} onOpenChange={setIsModalOpen}>
        <DialogContent className="flex max-h-[95vh] max-w-4xl flex-col overflow-hidden">
          <DialogHeader className="shrink-0">
            <DialogTitle className="text-xl">Review Essay</DialogTitle>
            <DialogDescription>
              {selectedEssay?.studentName} • {selectedEssay?.title} •{" "}
              {selectedEssay && formatDate(selectedEssay.submittedAt)}
            </DialogDescription>
          </DialogHeader>

          <div className="flex-1 space-y-6 overflow-y-auto py-4 pr-2">
            <div>
              <h3 className="mb-3 flex items-center gap-2 text-sm font-semibold text-gray-700">
                <span>Essay Content</span>
                {selectedEssay?.content && (
                  <span className="text-xs font-normal text-gray-500">
                    ({selectedEssay.content.split(/\s+/).length} words)
                  </span>
                )}
              </h3>
              <div className="min-h-[300px] max-h-[500px] overflow-y-auto rounded-lg border border-gray-200 bg-gray-50 p-4 sm:p-6">
                <p className="font-serif text-sm leading-relaxed text-gray-800 sm:text-base">
                  {selectedEssay?.content}
                </p>
              </div>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Band Score (0-9)
              </label>
              <input
                type="number"
                min="0"
                max="9"
                step="0.5"
                value={bandScore}
                onChange={(e) => setBandScore(e.target.value)}
                className="w-full rounded-xl border border-gray-200 bg-gray-50 px-4 py-3 text-lg font-semibold text-gray-900 shadow-inner focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Enter band score (e.g., 7.5)"
              />
              <p className="mt-2 text-xs text-gray-500">
                Enter a score between 0.0 and 9.0 (increments of 0.5)
              </p>
            </div>

            <div>
              <label className="mb-2 block text-sm font-semibold text-gray-700">
                Feedback
              </label>
              <textarea
                value={feedback}
                onChange={(e) => setFeedback(e.target.value)}
                rows={8}
                className="w-full resize-none rounded-xl border border-gray-200 bg-gray-50/80 px-4 py-3 text-sm leading-relaxed text-gray-800 shadow-inner transition focus:border-blue-500 focus:bg-white focus:outline-none focus:ring-2 focus:ring-blue-200"
                placeholder="Write detailed feedback here... Consider: grammar, vocabulary, task achievement, coherence, etc."
              />
              <p className="mt-2 text-xs text-gray-500">
                Provide constructive feedback to help the student improve
              </p>
            </div>
          </div>

          <DialogFooter className="shrink-0 border-t pt-4">
            <button
              onClick={() => setIsModalOpen(false)}
              className="rounded-lg border-2 border-gray-300 px-6 py-2 font-semibold bg-white text-gray-700 transition-colors hover:border-gray-400"
            >
              Cancel
            </button>
            <button
              onClick={handleSubmitReview}
              disabled={
                isSubmitting || !feedback.trim() || !bandScore || !supabaseToken
              }
              className="rounded-lg bg-blue-600 px-6 py-2 font-semibold text-white transition-colors hover:bg-blue-700 disabled:cursor-not-allowed disabled:bg-blue-400"
            >
              {isSubmitting ? (
                <span className="flex items-center gap-2">
                  <Loader2 className="h-4 w-4 animate-spin" />
                  Submitting...
                </span>
              ) : (
                "Submit Review"
              )}
            </button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}

import { useState, useEffect } from "react";
import { Link, useLocation, useNavigate } from "react-router-dom";
import { useUser, useAuth, UserButton } from "@clerk/clerk-react";
import { submitEssay, getOrCreateStudent } from "@/lib/supabase-hooks";
import { Card, CardContent } from "@/components/ui/card";
import { Loader2, Menu, X } from "lucide-react";

export default function SubmitEssay() {
  const navigate = useNavigate();
  const { user } = useUser();
  const { getToken, isSignedIn } = useAuth();
  const [supabaseToken, setSupabaseToken] = useState<string | null>(null);
  const [tokenLoading, setTokenLoading] = useState(true);
  const [title, setTitle] = useState("");
  const [content, setContent] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [studentId, setStudentId] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);
  const [navOpen, setNavOpen] = useState(false);
  const location = useLocation();
  const navItems = [
    { label: "Dashboard", href: "/student/dashboard" },
    { label: "Submit Essay", href: "/student/submit" },
    { label: "Leaderboard", href: "/student/leaderboard" },
    { label: "Profile", href: "/student/profile" },
  ];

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

  // Get or create student when token is ready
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
          setLoading(false);
        }
        return;
      }

      setLoading(true);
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
        setLoading(false);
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

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!title.trim() || !content.trim()) {
      alert("Please fill in both title and content");
      return;
    }

    if (!studentId || !user?.fullName || !supabaseToken) {
      alert("Please wait while we set up your account...");
      return;
    }

    setIsSubmitting(true);
    const freshToken = await getToken({
      template: "supabase",
      skipCache: true,
      refresh: true,
    } as any);
    const result = await submitEssay(
      studentId,
      user.fullName,
      title.trim(),
      content.trim(),
      freshToken || supabaseToken || ""
    );

    setIsSubmitting(false);

    if (result.success) {
      setTitle("");
      setContent("");
      alert("Essay submitted successfully!");
      navigate("/student/dashboard");
    } else {
      alert(`Error: ${result.error || "Failed to submit essay"}`);
    }
  };

  const wordCount = content.trim().split(/\s+/).filter(Boolean).length;
  const isLoading = tokenLoading || loading;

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

      <main className="mx-auto w-full max-w-4xl px-6 py-8 sm:px-8 lg:px-12">
        {isLoading ? (
          <div className="flex min-h-[400px] items-center justify-center">
            <Loader2 className="h-8 w-8 animate-spin text-blue-600" />
          </div>
        ) : (
          <>
            <div className="mb-6 sm:mb-8">
              <h1 className="mb-2 text-2xl font-bold text-gray-900 sm:text-3xl">
                Submit Essay
              </h1>
              <p className="text-base text-gray-600">
                Write and submit your essay for review
              </p>
            </div>

            <form onSubmit={handleSubmit}>
              <Card className="shadow-sm">
                <CardContent className="pt-6">
                  <div className="mb-6">
                    <label
                      htmlFor="title"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Essay Title
                    </label>
                    <input
                      type="text"
                      id="title"
                      value={title}
                      onChange={(e) => setTitle(e.target.value)}
                      placeholder="Enter your essay title..."
                      className="w-full rounded-lg border border-gray-300 px-4 py-3 text-base outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="mb-6">
                    <label
                      htmlFor="content"
                      className="mb-2 block text-sm font-semibold text-gray-700"
                    >
                      Essay Content
                    </label>
                    <textarea
                      id="content"
                      value={content}
                      onChange={(e) => setContent(e.target.value)}
                      placeholder="Write your essay here... Start typing your response to the task."
                      rows={18}
                      className="w-full resize-none rounded-lg border border-gray-300 px-4 py-3 font-sans text-base leading-relaxed outline-none transition-all focus:border-transparent focus:ring-2 focus:ring-blue-500"
                    />
                  </div>

                  <div className="mb-6 flex items-center justify-between">
                    <div className="text-sm text-gray-600">
                      <span className="font-medium">Word count: </span>
                      <span className="font-semibold text-blue-600">
                        {wordCount}
                      </span>
                    </div>
                    <div className="text-xs text-gray-500">
                      Minimum: 250 words recommended
                    </div>
                  </div>

                  <div className="flex flex-col gap-3 sm:flex-row sm:gap-4">
                    <button
                      type="submit"
                      disabled={
                        isSubmitting ||
                        !studentId ||
                        !supabaseToken ||
                        wordCount < 50
                      }
                      className="flex flex-1 items-center justify-center gap-2 rounded-lg bg-blue-600 px-6 py-3 font-semibold text-white shadow-sm transition-colors hover:bg-blue-700 hover:shadow-md disabled:cursor-not-allowed disabled:bg-blue-400 sm:flex-none sm:px-8"
                    >
                      {isSubmitting ? (
                        <span className="flex items-center justify-center gap-2">
                          <Loader2 className="h-4 w-4 animate-spin" />
                          Submitting...
                        </span>
                      ) : (
                        "Submit Essay"
                      )}
                    </button>
                    <button
                      type="button"
                      onClick={() => {
                        if (
                          confirm("Are you sure you want to clear all content?")
                        ) {
                          setTitle("");
                          setContent("");
                        }
                      }}
                      className="rounded-lg border-2 border-gray-300 px-6 py-3 font-semibold text-gray-700 transition-colors hover:border-gray-400 sm:px-8"
                    >
                      Clear
                    </button>
                  </div>
                  {wordCount > 0 && wordCount < 50 && (
                    <p className="mt-2 text-xs text-yellow-600">
                      ⚠️ Your essay seems short. Please write at least 50 words.
                    </p>
                  )}
                </CardContent>
              </Card>
            </form>
          </>
        )}
      </main>
    </div>
  );
}

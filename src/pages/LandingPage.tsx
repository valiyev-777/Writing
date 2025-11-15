import { ArrowRight, Sparkles } from "lucide-react";
import { Container } from "@/components/Conatiner";
import { SignInButton, SignUpButton } from "@clerk/clerk-react";

export default function LandingPage() {
  return (
    <main className="relative min-h-screen overflow-hidden bg-slate-950 text-white">
      {/* --- BACKGROUND EFFECTS --- */}
      <div className="pointer-events-none absolute inset-0">
        <div className="absolute -top-40 left-1/2 h-[500px] w-[500px] -translate-x-1/2 rounded-full bg-blue-600/20 blur-[120px]" />
        <div className="absolute bottom-0 right-[15%] h-[400px] w-[400px] rounded-full bg-purple-600/20 blur-[100px]" />
        <div className="absolute inset-0 bg-[radial-gradient(circle_at_top,rgba(59,130,246,0.15),transparent_60%)]" />
      </div>

      {/* --- HEADER --- */}
      <header className="relative z-20 border-b border-white/10 backdrop-blur-md">
        <Container className="flex items-center justify-between py-6">
          <div className="flex items-center gap-2 text-lg font-semibold">
            <span className="inline-flex h-9 w-9 items-center justify-center rounded-full bg-white/10">
              <Sparkles className="h-4 w-4" />
            </span>
            <span>Writing Course</span>
          </div>
          <div className="flex items-center gap-4 text-sm text-white/70">
            <SignInButton mode="modal">
              <span className="cursor-pointer transition hover:text-white">
                Kirish
              </span>
            </SignInButton>
            <SignUpButton mode="modal">
              <span className="cursor-pointer rounded-full border border-white/20 px-4 py-1.5 transition hover:bg-white/10 hover:text-white">
                Ro'yxatdan o'tish
              </span>
            </SignUpButton>
          </div>
        </Container>
      </header>

      {/* --- HERO SECTION --- */}
      <Container className="relative z-20 flex min-h-[calc(100vh-88px)] flex-col items-center justify-center gap-10 py-20 text-center sm:py-28">
        <div className="max-w-4xl space-y-6">
          <span className="inline-flex items-center gap-2 rounded-full border border-white/10 bg-white/5 px-5 py-2 text-sm font-medium text-white/80">
            IELTS Writing Mastery
          </span>

          <h1 className="text-5xl font-extrabold leading-tight tracking-tight sm:text-6xl md:text-7xl bg-linear-to-b from-white to-white/70 bg-clip-text text-transparent">
            Transform Your Writing Skills in{" "}
            <span className="text-blue-500">30 Days</span>
          </h1>

          <p className="mx-auto max-w-2xl text-base text-white/70 sm:text-lg md:text-xl">
            Master IELTS Writing with expert mentorship, instant feedback, and
            real progress tracking. Start your journey today and reach your Band
            7+ goal faster than ever.
          </p>
        </div>

        {/* --- BUTTONS --- */}
        <div className="flex flex-col items-center gap-4 sm:flex-row sm:gap-6">
          <SignUpButton mode="modal">
            <button className="inline-flex items-center gap-3 rounded-full bg-blue-600 px-10 py-4 text-lg font-semibold text-white shadow-lg shadow-blue-600/30 transition hover:scale-105 hover:bg-blue-500">
              Get Started <ArrowRight className="h-5 w-5" />
            </button>
          </SignUpButton>

          <SignInButton mode="modal">
            <button className="inline-flex items-center gap-3 rounded-full border border-white/20 px-10 py-4 text-lg font-medium text-white/80 transition hover:border-white/40 hover:bg-white/10 hover:text-white">
              Watch Demo
            </button>
          </SignInButton>
        </div>

        {/* --- STATS --- */}
        <div className="mt-10 flex flex-wrap items-center justify-center gap-8 text-center text-white/70 sm:gap-12">
          <div>
            <p className="text-3xl font-bold text-white">2K+</p>
            <p className="text-sm">Active Students</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">1K+</p>
            <p className="text-sm">IELTS Essays Reviewed</p>
          </div>
          <div>
            <p className="text-3xl font-bold text-white">7.0+</p>
            <p className="text-sm">Average Band Score</p>
          </div>
        </div>
      </Container>
    </main>
  );
}

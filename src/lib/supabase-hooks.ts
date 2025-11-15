import { useState, useEffect } from "react";
import { createSupabaseClient } from "./supabase";
import type { Database } from "./supabase-types";

type EssayRow = Database["public"]["Tables"]["essays"]["Row"];
type StudentRow = Database["public"]["Tables"]["students"]["Row"];

// Convert Supabase essay to app essay format
const convertEssay = (essay: EssayRow) => ({
  id: essay.id,
  studentId: essay.student_id,
  studentName: essay.student_name,
  title: essay.title,
  content: essay.content,
  status: essay.status,
  submittedAt: essay.submitted_at,
  bandScore: essay.band_score || undefined,
  feedback: essay.feedback || undefined,
  reviewedAt: essay.reviewed_at || undefined,
});

// Convert Supabase student to app student format
const convertStudent = (student: StudentRow) => ({
  id: student.id,
  name: student.name,
  email: student.email,
  averageScore: student.average_score || 0,
  totalEssays: student.total_essays,
});

// Hook to fetch essays for a student
export function useStudentEssays(
  studentId: string,
  accessToken?: string | null
) {
  const [essays, setEssays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEssays(token: string) {
      try {
        setLoading(true);
        const supabase = createSupabaseClient(token);
        const { data, error: fetchError } = await supabase
          .from("essays")
          .select("*")
          .eq("student_id", studentId)
          .order("submitted_at", { ascending: false });

        if (fetchError) throw fetchError;

        setEssays(data ? data.map(convertEssay) : []);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to fetch essays");
        console.error("Error fetching essays:", err);
      } finally {
        setLoading(false);
      }
    }

    if (!studentId || !accessToken) {
      setLoading(!!studentId && !accessToken);
      return;
    }

    fetchEssays(accessToken);
  }, [studentId, accessToken]);

  return { essays, loading, error };
}

// Hook to fetch all essays (for teachers)
export function useAllEssays(accessToken?: string | null) {
  const [essays, setEssays] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchEssays(token: string) {
      try {
        setLoading(true);
        const supabase = createSupabaseClient(token);
        const { data, error: fetchError } = await supabase
          .from("essays")
          .select("*")
          .order("submitted_at", { ascending: false });

        if (fetchError) throw fetchError;

        setEssays(data ? data.map(convertEssay) : []);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to fetch essays");
        console.error("Error fetching essays:", err);
      } finally {
        setLoading(false);
      }
    }

    if (!accessToken) {
      setLoading(true);
      return;
    }

    fetchEssays(accessToken);
  }, [accessToken]);

  return { essays, loading, error };
}

// Helper to enrich student rows with computed averages from nested essays
const normalizeStudentWithEssays = (
  student: StudentRow & {
    essays?: Array<Pick<EssayRow, "band_score" | "status" | "id">>;
  }
) => {
  const essays = student.essays ?? [];
  const reviewed = essays.filter(
    (essay) =>
      essay.status === "reviewed" && typeof essay.band_score === "number"
  );
  const averageScore =
    reviewed.length > 0
      ? reviewed.reduce((sum, essay) => sum + (essay.band_score ?? 0), 0) /
        reviewed.length
      : 0;
  const totalEssays = essays.length || student.total_essays || 0;

  return {
    id: student.id,
    name: student.name,
    email: student.email,
    averageScore,
    totalEssays,
  };
};

// Hook to fetch students for leaderboard
export function useStudents(accessToken?: string | null) {
  const [students, setStudents] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    async function fetchStudents(token: string) {
      try {
        setLoading(true);
        const supabase = createSupabaseClient(token);
        const { data, error: fetchError } = await supabase
          .from("students")
          .select("*, essays:essays(band_score,status,id)")
          .eq("role", "student");

        if (fetchError) throw fetchError;

        const mapped = data ? data.map(normalizeStudentWithEssays) : [];
        mapped.sort((a, b) => b.averageScore - a.averageScore);
        setStudents(mapped);
        setError(null);
      } catch (err: any) {
        setError(err.message || "Failed to fetch students");
        console.error("Error fetching students", err);
      } finally {
        setLoading(false);
      }
    }

    if (!accessToken) {
      setLoading(true);
      return;
    }

    fetchStudents(accessToken);
  }, [accessToken]);

  return { students, loading, error };
}

// Function to submit an essay
export async function submitEssay(
  studentId: string,
  studentName: string,
  title: string,
  content: string,
  accessToken: string
) {
  try {
    const supabase = createSupabaseClient(accessToken);
    const { data, error } = await supabase
      .from("essays")
      .insert({
        student_id: studentId,
        student_name: studentName,
        title,
        content,
        status: "submitted",
      })
      .select()
      .maybeSingle();

    if (error) throw error;

    if (data) {
      return { success: true, data: convertEssay(data) };
    }

    // Fallback: fetch the inserted row manually
    const { data: fetchData, error: fetchError } = await supabase
      .from("essays")
      .select("*")
      .eq("student_id", studentId)
      .eq("title", title)
      .order("submitted_at", { ascending: false })
      .limit(1)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!fetchData)
      throw new Error("Essay inserted but could not be retrieved");

    return { success: true, data: convertEssay(fetchData) };
  } catch (err: any) {
    console.error("Error submitting essay:", err);
    return { success: false, error: err.message };
  }
}

// Function to review an essay
export async function reviewEssay(
  essayId: string,
  bandScore: number,
  feedback: string,
  accessToken: string
) {
  try {
    const supabase = createSupabaseClient(accessToken);
    const { data, error } = await supabase
      .from("essays")
      .update({
        status: "reviewed",
        band_score: bandScore,
        feedback,
        reviewed_at: new Date().toISOString(),
      })
      .eq("id", essayId)
      .select()
      .maybeSingle();

    if (error) throw error;

    if (data) {
      return { success: true, data: convertEssay(data) };
    }

    // Fallback: fetch the updated essay manually
    const { data: fetchData, error: fetchError } = await supabase
      .from("essays")
      .select("*")
      .eq("id", essayId)
      .maybeSingle();

    if (fetchError) throw fetchError;
    if (!fetchData) throw new Error("Essay updated but could not be retrieved");

    return { success: true, data: convertEssay(fetchData) };
  } catch (err: any) {
    console.error("Error reviewing essay:", err);
    return { success: false, error: err.message };
  }
}

// Function to get or create student from Clerk user
export async function getOrCreateStudent(
  clerkUserId: string,
  name: string,
  email: string,
  role: "student" | "teacher" = "student",
  accessToken?: string | null
) {
  if (!accessToken) {
    return { success: false, error: "Missing access token" };
  }

  try {
    const supabase = createSupabaseClient(accessToken);

    // Check if student exists
    const { data: existing, error: fetchError } = await supabase
      .from("students")
      .select("*")
      .eq("clerk_user_id", clerkUserId)
      .single();

    if (existing) {
      return { success: true, data: convertStudent(existing) };
    }

    if (fetchError && fetchError.code !== "PGRST116") {
      throw fetchError;
    }

    // Create new student
    const { data, error } = await supabase
      .from("students")
      .insert({
        clerk_user_id: clerkUserId,
        name,
        email,
        role,
        total_essays: 0,
      })
      .select()
      .single();

    if (error) throw error;
    return { success: true, data: convertStudent(data) };
  } catch (err: any) {
    console.error("Error getting/creating student:", err);
    return { success: false, error: err.message };
  }
}

export async function resetCourseData(accessToken: string) {
  const supabase = createSupabaseClient(accessToken);
  const { error } = await supabase.rpc("reset_course_data");
  if (error) {
    throw error;
  }
}

import { useEffect, useState } from "react";
import { useAuth } from "@clerk/clerk-react";
import { createSupabaseClient } from "./supabase";

export function useUserRole() {
  const { userId, isSignedIn, getToken } = useAuth();
  const [role, setRole] = useState<"student" | "teacher" | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    let isMounted = true;

    async function fetchUserRole() {
      if (!isSignedIn || !userId) {
        if (isMounted) {
          setRole(null);
          setLoading(false);
        }
        return;
      }

      try {
        const token = await getToken({
          template: "supabase",
          skipCache: true,
          refresh: true,
        } as any);
        if (!token) {
          if (isMounted) {
            setRole("student");
            setLoading(false);
          }
          return;
        }

        const supabase = createSupabaseClient(token);
        const { data, error } = await supabase
          .from("students")
          .select("role")
          .eq("clerk_user_id", userId)
          .single();

        if (!isMounted) return;

        if (error && error.code !== "PGRST116") {
          console.error("Error fetching user role:", error);
          setRole("student");
        } else if (data) {
          setRole(data.role as "student" | "teacher");
        } else {
          setRole("student");
        }
      } catch (err) {
        if (isMounted) {
          console.error("Error fetching user role:", err);
          setRole("student");
        }
      } finally {
        if (isMounted) {
          setLoading(false);
        }
      }
    }

    fetchUserRole();
    return () => {
      isMounted = false;
    };
  }, [isSignedIn, userId, getToken]);

  return { role, loading };
}

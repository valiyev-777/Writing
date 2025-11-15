// Database types for Supabase
export interface Database {
  public: {
    Tables: {
      essays: {
        Row: {
          id: string;
          student_id: string;
          student_name: string;
          title: string;
          content: string;
          status: "submitted" | "reviewed";
          submitted_at: string;
          band_score: number | null;
          feedback: string | null;
          reviewed_at: string | null;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          student_id: string;
          student_name: string;
          title: string;
          content: string;
          status?: "submitted" | "reviewed";
          submitted_at?: string;
          band_score?: number | null;
          feedback?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          student_id?: string;
          student_name?: string;
          title?: string;
          content?: string;
          status?: "submitted" | "reviewed";
          submitted_at?: string;
          band_score?: number | null;
          feedback?: string | null;
          reviewed_at?: string | null;
          created_at?: string;
          updated_at?: string;
        };
      };
      students: {
        Row: {
          id: string;
          clerk_user_id: string;
          name: string;
          email: string;
          role: "student" | "teacher";
          average_score: number | null;
          total_essays: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          clerk_user_id: string;
          name: string;
          email: string;
          role?: "student" | "teacher";
          average_score?: number | null;
          total_essays?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          clerk_user_id?: string;
          name?: string;
          email?: string;
          role?: "student" | "teacher";
          average_score?: number | null;
          total_essays?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
  };
}

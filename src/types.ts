export type UserRole = "student" | "teacher";

export interface Essay {
  id: string;
  studentId: string;
  studentName: string;
  title: string;
  content: string;
  status: "submitted" | "reviewed";
  submittedAt: string;
  bandScore?: number;
  feedback?: string;
  reviewedAt?: string;
}

export interface Student {
  id: string;
  name: string;
  email: string;
  avatar?: string;
  averageScore: number;
  totalEssays: number;
}

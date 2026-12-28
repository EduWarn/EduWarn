// Database types for Supabase

export type AdminRole = "super_admin" | "content_editor" | "analytics_viewer";

export interface AdminUser {
  id: string;
  role: AdminRole;
  email?: string; // From auth.users
  full_name?: string; // From user metadata
  created_at: string;
  updated_at: string;
}

export interface Course {
  id: string;
  title: string;
  description: string;
  image_url?: string;
  level?: string;
  instructor?: string;
  subject?: string | null;
  short_description?: string | null;
  category?: string | null;
  duration_label?: string | null;
  language?: string | null;
  target_audience?: string | null;
  learning_outcomes?: string[];
  requirements?: string[];
  featured?: boolean;
  certificate_available?: boolean;
  rating?: number | null;
  students_count?: number | null;
  seats_left?: number | null;
  published: boolean;
  created_at: string;
  updated_at: string;
}

export interface BlogPost {
  id: string;
  title: string;
  slug: string;
  content: string;
  excerpt?: string;
  featured_image?: string;
  author_id: string; // Changed from author to author_id to match Supabase schema
  published: boolean; // Changed from published_at to published
  tags: string[];
  created_at: string;
  updated_at: string;
}

export interface Contact {
  id: string;
  full_name: string;
  email: string;
  phone: string;
  subject: string;
  message: string;
  whatsapp_opted_in: boolean;
  status?: "new" | "reviewing" | "contacted" | "resolved" | "archived";
  admin_notes?: string | null;
  reviewed_at?: string | null;
  reviewed_by?: string | null;
  created_at: string;
}

export interface Tutor {
  id: number;
  name: string;
  image: string;
  role: string;
  education: string;
  experience: string;
  specialization: string;
  rating: number;
  reviews: number;
  students: number;
  about: string;
}

export interface TeamMember {
  id: number;
  name: string;
  role: string;
  image: string;
  education: string;
  about: string;
  socialLinks?: {
    email?: string;
    phone?: string;
    whatsapp?: string;
    website?: string;
    linkedin?: string;
    twitter?: string;
    facebook?: string;
  };
  rating?: number;
  reviewCount?: number;
}

export type InstructorStatus = "pending" | "approved" | "rejected" | "suspended";

export interface InstructorProfile {
  id: string;
  user_id: string;
  full_name: string;
  professional_title: string | null;
  headline: string | null;
  bio: string;
  avatar_url: string | null;
  qualifications: string[];
  subjects: string[];
  specializations: string[];
  experience_years: number | null;
  teaching_languages: string[];
  public_email: string | null;
  public_phone: string | null;
  website_url: string | null;
  linkedin_url: string | null;
  youtube_url: string | null;
  status: InstructorStatus;
  is_featured: boolean;
  admin_notes: string | null;
  approved_at: string | null;
  reviewed_by: string | null;
  created_at: string;
  updated_at: string;
}

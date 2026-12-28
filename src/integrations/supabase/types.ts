export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5"
  }
  public: {
    Tables: {
      about_story_content: {
        Row: {
          content: NonNullable<Json>
          id: string
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      admins: {
        Row: {
          created_at: string
          id: string
          role: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id: string
          role?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          id?: string
          role?: string
          updated_at?: string
        }
        Relationships: []
      }
      blog_posts: {
        Row: {
          author_id: string
          content: string
          content_format: string
          created_at: string
          excerpt: string | null
          featured_image: string | null
          id: string
          published: boolean
          slug: string
          tags: string[] | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          author_id: string
          content: string
          content_format?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean
          slug: string
          tags?: string[] | null
          title: string
          updated_at?: string
        }
        Update: {
          author_id?: string
          content?: string
          content_format?: string
          created_at?: string
          excerpt?: string | null
          featured_image?: string | null
          id?: string
          published?: boolean
          slug?: string
          tags?: string[] | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      career_planning_requests: {
        Row: {
          admin_notes: string | null
          contact_email: string | null
          contact_phone: string | null
          created_at: string
          financial_situation: string
          focus_area: string | null
          full_name: string | null
          generated_plan: NonNullable<Json>
          goal: string
          id: string
          interests: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          strengths: string | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          financial_situation?: string
          focus_area?: string | null
          full_name?: string | null
          generated_plan: NonNullable<Json>
          goal: string
          id?: string
          interests: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          strengths?: string | null
          user_id?: string | null
        }
        Update: {
          admin_notes?: string | null
          contact_email?: string | null
          contact_phone?: string | null
          created_at?: string
          financial_situation?: string
          focus_area?: string | null
          full_name?: string | null
          generated_plan?: NonNullable<Json>
          goal?: string
          id?: string
          interests?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          strengths?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      contact_info_content: {
        Row: {
          content: NonNullable<Json>
          id: string
          title: string | null
          updated_at: string
          updated_by: string | null
        }
        ComputedFields: never
        Insert: {
          content?: NonNullable<Json>
          id?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Update: {
          content?: NonNullable<Json>
          id?: string
          title?: string | null
          updated_at?: string
          updated_by?: string | null
        }
        Relationships: []
      }
      contacts: {
        Row: {
          admin_notes: string | null
          created_at: string
          email: string
          full_name: string
          id: string
          message: string
          phone: string
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          subject: string
          whatsapp_opted_in: boolean
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          created_at?: string
          email: string
          full_name: string
          id?: string
          message: string
          phone: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject: string
          whatsapp_opted_in?: boolean
        }
        Update: {
          admin_notes?: string | null
          created_at?: string
          email?: string
          full_name?: string
          id?: string
          message?: string
          phone?: string
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          subject?: string
          whatsapp_opted_in?: boolean
        }
        Relationships: []
      }
      course_instructors: {
        Row: {
          course_id: string
          created_at: string
          display_order: number
          instructor_id: string
          is_primary: boolean
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          display_order?: number
          instructor_id: string
          is_primary?: boolean
        }
        Update: {
          course_id?: string
          created_at?: string
          display_order?: number
          instructor_id?: string
          is_primary?: boolean
        }
        Relationships: [
          {
            foreignKeyName: "course_instructors_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "course_instructors_instructor_id_fkey"
            columns: ["instructor_id"]
            isOneToOne: false
            referencedRelation: "instructors"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lesson_content: {
        Row: {
          attachment_url: string | null
          content: string | null
          created_at: string
          lesson_id: string
          thumbnail_url: string | null
          updated_at: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          attachment_url?: string | null
          content?: string | null
          created_at?: string
          lesson_id: string
          thumbnail_url?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Update: {
          attachment_url?: string | null
          content?: string | null
          created_at?: string
          lesson_id?: string
          thumbnail_url?: string | null
          updated_at?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "course_lesson_content_lesson_id_fkey"
            columns: ["lesson_id"]
            isOneToOne: true
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      course_lessons: {
        Row: {
          created_at: string
          duration_minutes: number | null
          id: string
          module_id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          duration_minutes?: number | null
          id?: string
          module_id: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          duration_minutes?: number | null
          id?: string
          module_id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "course_modules"
            referencedColumns: ["id"]
          },
        ]
      }
      course_modules: {
        Row: {
          course_id: string
          created_at: string
          description: string | null
          id: string
          sort_order: number
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          course_id: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title: string
          updated_at?: string
        }
        Update: {
          course_id?: string
          created_at?: string
          description?: string | null
          id?: string
          sort_order?: number
          title?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "course_modules_course_id_fkey"
            columns: ["course_id"]
            isOneToOne: false
            referencedRelation: "courses"
            referencedColumns: ["id"]
          },
        ]
      }
      courses: {
        Row: {
          category: string | null
          certificate_available: boolean
          created_at: string
          description: string
          duration_label: string | null
          featured: boolean
          id: string
          image_url: string | null
          instructor: string | null
          language: string
          learning_outcomes: string[]
          level: string | null
          published: boolean
          rating: number | null
          requirements: string[]
          seats_left: number | null
          short_description: string | null
          students_count: number | null
          subject: string | null
          target_audience: string | null
          title: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          certificate_available?: boolean
          created_at?: string
          description: string
          duration_label?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          instructor?: string | null
          language?: string
          learning_outcomes?: string[]
          level?: string | null
          published?: boolean
          rating?: number | null
          requirements?: string[]
          seats_left?: number | null
          short_description?: string | null
          students_count?: number | null
          subject?: string | null
          target_audience?: string | null
          title: string
          updated_at?: string
        }
        Update: {
          category?: string | null
          certificate_available?: boolean
          created_at?: string
          description?: string
          duration_label?: string | null
          featured?: boolean
          id?: string
          image_url?: string | null
          instructor?: string | null
          language?: string
          learning_outcomes?: string[]
          level?: string | null
          published?: boolean
          rating?: number | null
          requirements?: string[]
          seats_left?: number | null
          short_description?: string | null
          students_count?: number | null
          subject?: string | null
          target_audience?: string | null
          title?: string
          updated_at?: string
        }
        Relationships: []
      }
      eduwarn_youtube_videos: {
        Row: {
          channel_id: string | null
          channel_title: string | null
          created_at: string
          description: string
          duration_seconds: number | null
          is_public: boolean
          mapping_reason: string | null
          mapping_score: number | null
          mapping_status: string
          matched_lesson_id: string | null
          published_at: string | null
          synced_at: string
          tags: string[]
          thumbnail_url: string | null
          title: string
          updated_at: string
          video_id: string
          video_url: string
        }
        ComputedFields: never
        Insert: {
          channel_id?: string | null
          channel_title?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          is_public?: boolean
          mapping_reason?: string | null
          mapping_score?: number | null
          mapping_status?: string
          matched_lesson_id?: string | null
          published_at?: string | null
          synced_at?: string
          tags?: string[]
          thumbnail_url?: string | null
          title: string
          updated_at?: string
          video_id: string
          video_url: string
        }
        Update: {
          channel_id?: string | null
          channel_title?: string | null
          created_at?: string
          description?: string
          duration_seconds?: number | null
          is_public?: boolean
          mapping_reason?: string | null
          mapping_score?: number | null
          mapping_status?: string
          matched_lesson_id?: string | null
          published_at?: string | null
          synced_at?: string
          tags?: string[]
          thumbnail_url?: string | null
          title?: string
          updated_at?: string
          video_id?: string
          video_url?: string
        }
        Relationships: [
          {
            foreignKeyName: "eduwarn_youtube_videos_matched_lesson_id_fkey"
            columns: ["matched_lesson_id"]
            isOneToOne: false
            referencedRelation: "course_lessons"
            referencedColumns: ["id"]
          },
        ]
      }
      instructors: {
        Row: {
          admin_notes: string | null
          approved_at: string | null
          avatar_url: string | null
          bio: string
          created_at: string
          experience_years: number | null
          full_name: string
          headline: string | null
          id: string
          is_featured: boolean
          linkedin_url: string | null
          professional_title: string | null
          public_email: string | null
          public_phone: string | null
          qualifications: string[]
          reviewed_by: string | null
          specializations: string[]
          status: string
          subjects: string[]
          teaching_languages: string[]
          updated_at: string
          user_id: string
          website_url: string | null
          youtube_url: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          approved_at?: string | null
          avatar_url?: string | null
          bio?: string
          created_at?: string
          experience_years?: number | null
          full_name: string
          headline?: string | null
          id?: string
          is_featured?: boolean
          linkedin_url?: string | null
          professional_title?: string | null
          public_email?: string | null
          public_phone?: string | null
          qualifications?: string[]
          reviewed_by?: string | null
          specializations?: string[]
          status?: string
          subjects?: string[]
          teaching_languages?: string[]
          updated_at?: string
          user_id: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Update: {
          admin_notes?: string | null
          approved_at?: string | null
          avatar_url?: string | null
          bio?: string
          created_at?: string
          experience_years?: number | null
          full_name?: string
          headline?: string | null
          id?: string
          is_featured?: boolean
          linkedin_url?: string | null
          professional_title?: string | null
          public_email?: string | null
          public_phone?: string | null
          qualifications?: string[]
          reviewed_by?: string | null
          specializations?: string[]
          status?: string
          subjects?: string[]
          teaching_languages?: string[]
          updated_at?: string
          user_id?: string
          website_url?: string | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      partnership_inquiries: {
        Row: {
          admin_notes: string | null
          contact_person: string
          created_at: string
          email: string
          id: string
          location: string
          organization_description: string
          organization_name: string
          partnership_type: string
          phone: string
          proposal: string | null
          reviewed_at: string | null
          status: string
          updated_at: string
          website: string | null
        }
        ComputedFields: never
        Insert: {
          admin_notes?: string | null
          contact_person: string
          created_at?: string
          email: string
          id?: string
          location: string
          organization_description: string
          organization_name: string
          partnership_type: string
          phone: string
          proposal?: string | null
          reviewed_at?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Update: {
          admin_notes?: string | null
          contact_person?: string
          created_at?: string
          email?: string
          id?: string
          location?: string
          organization_description?: string
          organization_name?: string
          partnership_type?: string
          phone?: string
          proposal?: string | null
          reviewed_at?: string | null
          status?: string
          updated_at?: string
          website?: string | null
        }
        Relationships: []
      }
      programs: {
        Row: {
          created_at: string
          date: string | null
          description: string
          featured: boolean
          id: string
          image_url: string | null
          is_active: boolean
          location: string | null
          slug: string
          sort_order: number
          title: string
          type: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date?: string | null
          description?: string
          featured?: boolean
          id?: string
          image_url?: string | null
          is_active?: boolean
          location?: string | null
          slug: string
          sort_order?: number
          title: string
          type?: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          date?: string | null
          description?: string
          featured?: boolean
          id?: string
          image_url?: string | null
          is_active?: boolean
          location?: string | null
          slug?: string
          sort_order?: number
          title?: string
          type?: string
          updated_at?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          about: string | null
          created_at: string
          display_order: number | null
          education: string | null
          id: string
          image_url: string | null
          member_type: Database["public"]["Enums"]["member_type_enum"]
          name: string
          published: boolean
          rating: number | null
          review_count: number | null
          role: string
          updated_at: string
          website: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          about?: string | null
          created_at?: string
          display_order?: number | null
          education?: string | null
          id?: string
          image_url?: string | null
          member_type?: Database["public"]["Enums"]["member_type_enum"]
          name: string
          published?: boolean
          rating?: number | null
          review_count?: number | null
          role: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Update: {
          about?: string | null
          created_at?: string
          display_order?: number | null
          education?: string | null
          id?: string
          image_url?: string | null
          member_type?: Database["public"]["Enums"]["member_type_enum"]
          name?: string
          published?: boolean
          rating?: number | null
          review_count?: number | null
          role?: string
          updated_at?: string
          website?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      admin_list_instructors: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_notes: string | null
          approved_at: string | null
          avatar_url: string | null
          bio: string
          created_at: string
          experience_years: number | null
          full_name: string
          headline: string | null
          id: string
          is_featured: boolean
          linkedin_url: string | null
          professional_title: string | null
          public_email: string | null
          public_phone: string | null
          qualifications: string[]
          reviewed_by: string | null
          specializations: string[]
          status: string
          subjects: string[]
          teaching_languages: string[]
          updated_at: string
          user_id: string
          website_url: string | null
          youtube_url: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "instructors"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_my_instructor_profile: {
        Args: Record<PropertyKey, never>
        Returns: {
          admin_notes: string | null
          approved_at: string | null
          avatar_url: string | null
          bio: string
          created_at: string
          experience_years: number | null
          full_name: string
          headline: string | null
          id: string
          is_featured: boolean
          linkedin_url: string | null
          professional_title: string | null
          public_email: string | null
          public_phone: string | null
          qualifications: string[]
          reviewed_by: string | null
          specializations: string[]
          status: string
          subjects: string[]
          teaching_languages: string[]
          updated_at: string
          user_id: string
          website_url: string | null
          youtube_url: string | null
        }[]
        SetofOptions: {
          from: "*"
          to: "instructors"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      get_user_role: { Args: { user_id: string }; Returns: string }
      insert_contact: {
        Args: {
          p_email: string
          p_full_name: string
          p_message: string
          p_phone: string
          p_subject: string
          p_whatsapp_opted_in?: boolean
        }
        Returns: Json
      }
      is_admin: { Args: { user_id: string }; Returns: boolean }
      is_super_admin: { Args: { user_id: string }; Returns: boolean }
      review_instructor: {
        Args: {
          p_admin_notes?: string
          p_instructor_id: string
          p_is_featured?: boolean
          p_status: string
        }
        Returns: undefined
      }
    }
    Enums: {
      member_type_enum: "tutor" | "team_member"
    }
    CompositeTypes: {
      [_ in never]: never
    }
  }
}

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">]

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] &
        DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] &
        DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R
      }
      ? R
      : never
    : never

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I
      }
      ? I
      : never
    : never

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema["Tables"]
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U
      }
      ? U
      : never
    : never

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema["Enums"]
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema["CompositeTypes"]
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never

export const Constants = {
  public: {
    Enums: {
      member_type_enum: ["tutor", "team_member"],
    },
  },
} as const

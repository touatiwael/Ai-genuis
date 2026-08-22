export type Json = string | number | boolean | null | { [key: string]: Json | undefined } | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: "14.5";
  };
  public: {
    Tables: {
      assignments: {
        Row: {
          class_id: string;
          created_at: string;
          due_at: string | null;
          exercise_ids: string[];
          id: string;
          published: boolean;
          title: string;
        };
        Insert: {
          class_id: string;
          created_at?: string;
          due_at?: string | null;
          exercise_ids?: string[];
          id?: string;
          published?: boolean;
          title: string;
        };
        Update: {
          class_id?: string;
          created_at?: string;
          due_at?: string | null;
          exercise_ids?: string[];
          id?: string;
          published?: boolean;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "assignments_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
        ];
      };
      class_members: {
        Row: {
          class_id: string;
          joined_at: string;
          student_id: string;
        };
        Insert: {
          class_id: string;
          joined_at?: string;
          student_id: string;
        };
        Update: {
          class_id?: string;
          joined_at?: string;
          student_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "class_members_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
        ];
      };
      classes: {
        Row: {
          created_at: string;
          id: string;
          invite_code: string | null;
          name: string;
          teacher_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          invite_code?: string | null;
          name: string;
          teacher_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          invite_code?: string | null;
          name?: string;
          teacher_id?: string;
        };
        Relationships: [];
      };
      exercise_attempts: {
        Row: {
          ai_feedback_md: string | null;
          answer_md: string | null;
          created_at: string;
          exercise_id: string;
          id: string;
          is_correct: boolean | null;
          student_id: string;
        };
        Insert: {
          ai_feedback_md?: string | null;
          answer_md?: string | null;
          created_at?: string;
          exercise_id: string;
          id?: string;
          is_correct?: boolean | null;
          student_id: string;
        };
        Update: {
          ai_feedback_md?: string | null;
          answer_md?: string | null;
          created_at?: string;
          exercise_id?: string;
          id?: string;
          is_correct?: boolean | null;
          student_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "exercise_attempts_exercise_id_fkey";
            columns: ["exercise_id"];
            isOneToOne: false;
            referencedRelation: "exercises";
            referencedColumns: ["id"];
          },
        ];
      };
      exercises: {
        Row: {
          author_id: string | null;
          created_at: string;
          difficulty: number | null;
          id: string;
          solution_md: string | null;
          statement_md: string;
          thread_id: string | null;
          topic: string | null;
        };
        Insert: {
          author_id?: string | null;
          created_at?: string;
          difficulty?: number | null;
          id?: string;
          solution_md?: string | null;
          statement_md: string;
          thread_id?: string | null;
          topic?: string | null;
        };
        Update: {
          author_id?: string | null;
          created_at?: string;
          difficulty?: number | null;
          id?: string;
          solution_md?: string | null;
          statement_md?: string;
          thread_id?: string | null;
          topic?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: "exercises_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "tutor_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      lesson_materials: {
        Row: {
          id: string;
          lesson_id: string;
          kind: "video" | "pdf" | "image";
          title: string | null;
          url: string;
          storage_path: string | null;
          mime_type: string | null;
          sort_order: number;
          created_at: string;
        };
        Insert: {
          id?: string;
          lesson_id: string;
          kind: "video" | "pdf" | "image";
          title?: string | null;
          url: string;
          storage_path?: string | null;
          mime_type?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Update: {
          id?: string;
          lesson_id?: string;
          kind?: "video" | "pdf" | "image";
          title?: string | null;
          url?: string;
          storage_path?: string | null;
          mime_type?: string | null;
          sort_order?: number;
          created_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lesson_materials_lesson_id_fkey";
            columns: ["lesson_id"];
            isOneToOne: false;
            referencedRelation: "lessons";
            referencedColumns: ["id"];
          },
        ];
      };
      lessons: {
        Row: {
          id: string;
          teacher_id: string;
          title: string;
          topic: string | null;
          level: string | null;
          description: string | null;
          published: boolean;
          sort_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          teacher_id: string;
          title: string;
          topic?: string | null;
          level?: string | null;
          description?: string | null;
          published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          teacher_id?: string;
          title?: string;
          topic?: string | null;
          level?: string | null;
          description?: string | null;
          published?: boolean;
          sort_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Relationships: [
          {
            foreignKeyName: "lessons_teacher_id_fkey";
            columns: ["teacher_id"];
            isOneToOne: false;
            referencedRelation: "profiles";
            referencedColumns: ["id"];
          },
        ];
      };
      meetings: {
        Row: {
          class_id: string | null;
          created_at: string;
          ends_at: string | null;
          id: string;
          join_url: string | null;
          starts_at: string;
          teacher_id: string;
          title: string;
        };
        Insert: {
          class_id?: string | null;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          join_url?: string | null;
          starts_at: string;
          teacher_id: string;
          title?: string;
        };
        Update: {
          class_id?: string | null;
          created_at?: string;
          ends_at?: string | null;
          id?: string;
          join_url?: string | null;
          starts_at?: string;
          teacher_id?: string;
          title?: string;
        };
        Relationships: [
          {
            foreignKeyName: "meetings_class_id_fkey";
            columns: ["class_id"];
            isOneToOne: false;
            referencedRelation: "classes";
            referencedColumns: ["id"];
          },
        ];
      };
      message_feedback: {
        Row: {
          comment: string | null;
          created_at: string;
          id: string;
          message_id: string;
          rating: string;
          user_id: string;
        };
        Insert: {
          comment?: string | null;
          created_at?: string;
          id?: string;
          message_id: string;
          rating: string;
          user_id: string;
        };
        Update: {
          comment?: string | null;
          created_at?: string;
          id?: string;
          message_id?: string;
          rating?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "message_feedback_message_id_fkey";
            columns: ["message_id"];
            isOneToOne: false;
            referencedRelation: "tutor_messages";
            referencedColumns: ["id"];
          },
        ];
      };
      profiles: {
        Row: {
          avatar_url: string | null;
          blocked_at: string | null;

          created_at: string;
          display_name: string | null;
          grade: string | null;
          id: string;
          locale: string;
          updated_at: string;
        };
        Insert: {
          avatar_url?: string | null;
          blocked_at?: string | null;

          created_at?: string;
          display_name?: string | null;
          grade?: string | null;
          id: string;
          locale?: string;
          updated_at?: string;
        };
        Update: {
          avatar_url?: string | null;
          blocked_at?: string | null;

          created_at?: string;
          display_name?: string | null;
          grade?: string | null;
          id?: string;
          locale?: string;
          updated_at?: string;
        };
        Relationships: [];
      };
      progress_events: {
        Row: {
          created_at: string;
          id: number;
          kind: string;
          metadata: Json | null;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: number;
          kind: string;
          metadata?: Json | null;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: number;
          kind?: string;
          metadata?: Json | null;
          user_id?: string;
        };
        Relationships: [];
      };
      reports: {
        Row: {
          created_at: string;
          from_email: string;
          from_name: string;
          from_role: string;
          from_user: string | null;
          id: string;
          message: string;
          read: boolean;
          subject: string;
        };
        Insert: {
          created_at?: string;
          from_email: string;
          from_name: string;
          from_role: string;
          from_user?: string | null;
          id?: string;
          message: string;
          read?: boolean;
          subject: string;
        };
        Update: {
          created_at?: string;
          from_email?: string;
          from_name?: string;
          from_role?: string;
          from_user?: string | null;
          id?: string;
          message?: string;
          read?: boolean;
          subject?: string;
        };
        Relationships: [];
      };
      tutor_messages: {
        Row: {
          created_at: string;
          id: string;
          is_exercise: boolean;
          parts: Json;
          role: string;
          thread_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          is_exercise?: boolean;
          parts: Json;
          role: string;
          thread_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          is_exercise?: boolean;
          parts?: Json;
          role?: string;
          thread_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: "tutor_messages_thread_id_fkey";
            columns: ["thread_id"];
            isOneToOne: false;
            referencedRelation: "tutor_threads";
            referencedColumns: ["id"];
          },
        ];
      };
      tutor_threads: {
        Row: {
          created_at: string;
          id: string;
          lang: string;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: string;
          lang?: string;
          title?: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: string;
          lang?: string;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [];
      };
      user_roles: {
        Row: {
          id: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Insert: {
          id?: string;
          role: Database["public"]["Enums"]["app_role"];
          user_id: string;
        };
        Update: {
          id?: string;
          role?: Database["public"]["Enums"]["app_role"];
          user_id?: string;
        };
        Relationships: [];
      };
    };
    Views: {
      [_ in never]: never;
    };
    Functions: {
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"];
          _user_id: string;
        };
        Returns: boolean;
      };
    };
    Enums: {
      app_role: "student" | "teacher" | "admin";
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, "__InternalSupabase">;

type DefaultSchema = DatabaseWithoutInternals[Extract<keyof Database, "public">];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema["Tables"] & DefaultSchema["Views"])
    ? (DefaultSchema["Tables"] & DefaultSchema["Views"])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    keyof DefaultSchema["Tables"] | { schema: keyof DatabaseWithoutInternals },
  TableName extends (DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never) = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema["Tables"]
    ? DefaultSchema["Tables"][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    keyof DefaultSchema["Enums"] | { schema: keyof DatabaseWithoutInternals },
  EnumName extends (DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never) = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema["Enums"]
    ? DefaultSchema["Enums"][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    keyof DefaultSchema["CompositeTypes"] | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends (PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never) = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema["CompositeTypes"]
    ? DefaultSchema["CompositeTypes"][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      app_role: ["student", "teacher", "admin"],
    },
  },
} as const;

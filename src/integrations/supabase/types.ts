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
    PostgrestVersion: "13.0.4"
  }
  public: {
    Tables: {
      activity_logs: {
        Row: {
          action: string
          details: Json | null
          id: string
          timestamp: string
          user_id: string | null
        }
        Insert: {
          action: string
          details?: Json | null
          id?: string
          timestamp?: string
          user_id?: string | null
        }
        Update: {
          action?: string
          details?: Json | null
          id?: string
          timestamp?: string
          user_id?: string | null
        }
        Relationships: []
      }
      agents: {
        Row: {
          created_at: string
          description: string | null
          environment: string | null
          id: string
          metadata: Json | null
          name: string
          status: string | null
          updated_at: string
          user_id: string
          version: string | null
        }
        Insert: {
          created_at?: string
          description?: string | null
          environment?: string | null
          id?: string
          metadata?: Json | null
          name: string
          status?: string | null
          updated_at?: string
          user_id: string
          version?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          environment?: string | null
          id?: string
          metadata?: Json | null
          name?: string
          status?: string | null
          updated_at?: string
          user_id?: string
          version?: string | null
        }
        Relationships: []
      }
      donations: {
        Row: {
          amount: number
          created_at: string
          currency: string
          donor_email: string | null
          donor_name: string | null
          id: string
          payment_id: string | null
          payment_provider: string | null
          status: string
        }
        Insert: {
          amount: number
          created_at?: string
          currency?: string
          donor_email?: string | null
          donor_name?: string | null
          id?: string
          payment_id?: string | null
          payment_provider?: string | null
          status?: string
        }
        Update: {
          amount?: number
          created_at?: string
          currency?: string
          donor_email?: string | null
          donor_name?: string | null
          id?: string
          payment_id?: string | null
          payment_provider?: string | null
          status?: string
        }
        Relationships: []
      }
      employees: {
        Row: {
          created_at: string
          department: string | null
          email: string | null
          id: string
          last_report_at: string | null
          name: string
          phone: string | null
          status: Database["public"]["Enums"]["employee_status"] | null
          updated_at: string
        }
        Insert: {
          created_at?: string
          department?: string | null
          email?: string | null
          id?: string
          last_report_at?: string | null
          name: string
          phone?: string | null
          status?: Database["public"]["Enums"]["employee_status"] | null
          updated_at?: string
        }
        Update: {
          created_at?: string
          department?: string | null
          email?: string | null
          id?: string
          last_report_at?: string | null
          name?: string
          phone?: string | null
          status?: Database["public"]["Enums"]["employee_status"] | null
          updated_at?: string
        }
        Relationships: []
      }
      events: {
        Row: {
          created_at: string
          id: string
          level: string
          message: string
          metadata: Json | null
          span_id: string | null
          timestamp: string
          trace_id: string | null
          user_id: string
        }
        Insert: {
          created_at?: string
          id?: string
          level: string
          message: string
          metadata?: Json | null
          span_id?: string | null
          timestamp?: string
          trace_id?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          level?: string
          message?: string
          metadata?: Json | null
          span_id?: string | null
          timestamp?: string
          trace_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "events_span_id_fkey"
            columns: ["span_id"]
            isOneToOne: false
            referencedRelation: "spans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "events_trace_id_fkey"
            columns: ["trace_id"]
            isOneToOne: false
            referencedRelation: "traces"
            referencedColumns: ["id"]
          },
        ]
      }
      insights: {
        Row: {
          content: string
          created_at: string
          data: Json | null
          id: string
          period: string
          title: string | null
          type: Database["public"]["Enums"]["insight_type"]
        }
        Insert: {
          content: string
          created_at?: string
          data?: Json | null
          id?: string
          period: string
          title?: string | null
          type: Database["public"]["Enums"]["insight_type"]
        }
        Update: {
          content?: string
          created_at?: string
          data?: Json | null
          id?: string
          period?: string
          title?: string | null
          type?: Database["public"]["Enums"]["insight_type"]
        }
        Relationships: []
      }
      llm_calls: {
        Row: {
          completion_text: string | null
          completion_tokens: number | null
          cost_usd: number | null
          created_at: string
          id: string
          latency_ms: number | null
          max_tokens: number | null
          metadata: Json | null
          model: string
          prompt_text: string | null
          prompt_tokens: number | null
          provider: string
          span_id: string
          temperature: number | null
          total_tokens: number | null
          user_id: string
        }
        Insert: {
          completion_text?: string | null
          completion_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          id?: string
          latency_ms?: number | null
          max_tokens?: number | null
          metadata?: Json | null
          model: string
          prompt_text?: string | null
          prompt_tokens?: number | null
          provider: string
          span_id: string
          temperature?: number | null
          total_tokens?: number | null
          user_id: string
        }
        Update: {
          completion_text?: string | null
          completion_tokens?: number | null
          cost_usd?: number | null
          created_at?: string
          id?: string
          latency_ms?: number | null
          max_tokens?: number | null
          metadata?: Json | null
          model?: string
          prompt_text?: string | null
          prompt_tokens?: number | null
          provider?: string
          span_id?: string
          temperature?: number | null
          total_tokens?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "llm_calls_span_id_fkey"
            columns: ["span_id"]
            isOneToOne: false
            referencedRelation: "spans"
            referencedColumns: ["id"]
          },
        ]
      }
      metrics: {
        Row: {
          agent_id: string | null
          created_at: string
          id: string
          metric_name: string
          metric_unit: string | null
          metric_value: number
          tags: Json | null
          timestamp: string
          trace_id: string | null
          user_id: string
        }
        Insert: {
          agent_id?: string | null
          created_at?: string
          id?: string
          metric_name: string
          metric_unit?: string | null
          metric_value: number
          tags?: Json | null
          timestamp?: string
          trace_id?: string | null
          user_id: string
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          id?: string
          metric_name?: string
          metric_unit?: string | null
          metric_value?: number
          tags?: Json | null
          timestamp?: string
          trace_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "metrics_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "metrics_trace_id_fkey"
            columns: ["trace_id"]
            isOneToOne: false
            referencedRelation: "traces"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          name: string | null
          role: string | null
          updated_at: string
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id: string
          name?: string | null
          role?: string | null
          updated_at?: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          name?: string | null
          role?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      reported_content: {
        Row: {
          additional_context: string | null
          content_status: Database["public"]["Enums"]["content_status"]
          content_type: string | null
          country: string | null
          created_at: string
          description: string | null
          human_review_notes: string | null
          id: string
          is_islamophobic: boolean | null
          language: string | null
          llm_analysis: Json | null
          llm_confidence: number | null
          platform: Database["public"]["Enums"]["content_platform"]
          report_count: number
          review_status: Database["public"]["Enums"]["review_status"]
          reviewed_at: string | null
          reviewed_by: string | null
          screenshot_url: string | null
          submitter_ip: unknown | null
          title: string | null
          updated_at: string
          url: string
          violation_category: string | null
        }
        Insert: {
          additional_context?: string | null
          content_status?: Database["public"]["Enums"]["content_status"]
          content_type?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          human_review_notes?: string | null
          id?: string
          is_islamophobic?: boolean | null
          language?: string | null
          llm_analysis?: Json | null
          llm_confidence?: number | null
          platform: Database["public"]["Enums"]["content_platform"]
          report_count?: number
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          screenshot_url?: string | null
          submitter_ip?: unknown | null
          title?: string | null
          updated_at?: string
          url: string
          violation_category?: string | null
        }
        Update: {
          additional_context?: string | null
          content_status?: Database["public"]["Enums"]["content_status"]
          content_type?: string | null
          country?: string | null
          created_at?: string
          description?: string | null
          human_review_notes?: string | null
          id?: string
          is_islamophobic?: boolean | null
          language?: string | null
          llm_analysis?: Json | null
          llm_confidence?: number | null
          platform?: Database["public"]["Enums"]["content_platform"]
          report_count?: number
          review_status?: Database["public"]["Enums"]["review_status"]
          reviewed_at?: string | null
          reviewed_by?: string | null
          screenshot_url?: string | null
          submitter_ip?: unknown | null
          title?: string | null
          updated_at?: string
          url?: string
          violation_category?: string | null
        }
        Relationships: []
      }
      reports: {
        Row: {
          category: string | null
          content: string | null
          created_at: string
          employee_id: string | null
          file_type: string | null
          file_url: string | null
          id: string
          status: Database["public"]["Enums"]["report_status"] | null
          timestamp: string
          title: string | null
        }
        Insert: {
          category?: string | null
          content?: string | null
          created_at?: string
          employee_id?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          status?: Database["public"]["Enums"]["report_status"] | null
          timestamp?: string
          title?: string | null
        }
        Update: {
          category?: string | null
          content?: string | null
          created_at?: string
          employee_id?: string | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          status?: Database["public"]["Enums"]["report_status"] | null
          timestamp?: string
          title?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "reports_employee_id_fkey"
            columns: ["employee_id"]
            isOneToOne: false
            referencedRelation: "employees"
            referencedColumns: ["id"]
          },
        ]
      }
      schedule: {
        Row: {
          active: boolean | null
          channel: string | null
          created_at: string
          delivery_time: string
          id: string
          timezone: string | null
          updated_at: string
          user_id: string | null
        }
        Insert: {
          active?: boolean | null
          channel?: string | null
          created_at?: string
          delivery_time: string
          id?: string
          timezone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Update: {
          active?: boolean | null
          channel?: string | null
          created_at?: string
          delivery_time?: string
          id?: string
          timezone?: string | null
          updated_at?: string
          user_id?: string | null
        }
        Relationships: []
      }
      spans: {
        Row: {
          created_at: string
          duration_ms: number | null
          end_time: string | null
          id: string
          input_data: Json | null
          metadata: Json | null
          name: string
          operation_type: string
          output_data: Json | null
          parent_span_id: string | null
          start_time: string
          status: string | null
          trace_id: string
          user_id: string
        }
        Insert: {
          created_at?: string
          duration_ms?: number | null
          end_time?: string | null
          id?: string
          input_data?: Json | null
          metadata?: Json | null
          name: string
          operation_type: string
          output_data?: Json | null
          parent_span_id?: string | null
          start_time?: string
          status?: string | null
          trace_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          duration_ms?: number | null
          end_time?: string | null
          id?: string
          input_data?: Json | null
          metadata?: Json | null
          name?: string
          operation_type?: string
          output_data?: Json | null
          parent_span_id?: string | null
          start_time?: string
          status?: string | null
          trace_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "spans_parent_span_id_fkey"
            columns: ["parent_span_id"]
            isOneToOne: false
            referencedRelation: "spans"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "spans_trace_id_fkey"
            columns: ["trace_id"]
            isOneToOne: false
            referencedRelation: "traces"
            referencedColumns: ["id"]
          },
        ]
      }
      summaries: {
        Row: {
          content: string
          created_at: string
          id: string
          recipient: string | null
          report_ids: string[] | null
          sent_at: string | null
          sentiment: Database["public"]["Enums"]["summary_sentiment"] | null
          status: Database["public"]["Enums"]["summary_status"] | null
          title: string | null
        }
        Insert: {
          content: string
          created_at?: string
          id?: string
          recipient?: string | null
          report_ids?: string[] | null
          sent_at?: string | null
          sentiment?: Database["public"]["Enums"]["summary_sentiment"] | null
          status?: Database["public"]["Enums"]["summary_status"] | null
          title?: string | null
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          recipient?: string | null
          report_ids?: string[] | null
          sent_at?: string | null
          sentiment?: Database["public"]["Enums"]["summary_sentiment"] | null
          status?: Database["public"]["Enums"]["summary_status"] | null
          title?: string | null
        }
        Relationships: []
      }
      traces: {
        Row: {
          agent_id: string
          created_at: string
          duration_ms: number | null
          end_time: string | null
          id: string
          metadata: Json | null
          name: string
          start_time: string
          status: string | null
          tags: Json | null
          user_id: string
        }
        Insert: {
          agent_id: string
          created_at?: string
          duration_ms?: number | null
          end_time?: string | null
          id?: string
          metadata?: Json | null
          name: string
          start_time?: string
          status?: string | null
          tags?: Json | null
          user_id: string
        }
        Update: {
          agent_id?: string
          created_at?: string
          duration_ms?: number | null
          end_time?: string | null
          id?: string
          metadata?: Json | null
          name?: string
          start_time?: string
          status?: string | null
          tags?: Json | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "traces_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "agents"
            referencedColumns: ["id"]
          },
        ]
      }
      user_reports: {
        Row: {
          content_id: string
          created_at: string
          id: string
          reporter_ip: unknown | null
          user_agent: string | null
        }
        Insert: {
          content_id: string
          created_at?: string
          id?: string
          reporter_ip?: unknown | null
          user_agent?: string | null
        }
        Update: {
          content_id?: string
          created_at?: string
          id?: string
          reporter_ip?: unknown | null
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "user_reports_content_id_fkey"
            columns: ["content_id"]
            isOneToOne: false
            referencedRelation: "reported_content"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      [_ in never]: never
    }
    Enums: {
      content_platform:
        | "facebook"
        | "instagram"
        | "linkedin"
        | "tiktok"
        | "x"
        | "other"
      content_status: "active" | "deleted" | "unknown"
      content_type_enum:
        | "post"
        | "comment"
        | "video"
        | "image"
        | "story"
        | "reel"
        | "tweet"
        | "other"
      employee_status: "active" | "inactive" | "missing"
      insight_type: "weekly" | "monthly" | "quarterly" | "yearly"
      platform_type_extended:
        | "facebook"
        | "twitter"
        | "instagram"
        | "tiktok"
        | "youtube"
        | "linkedin"
        | "reddit"
        | "other"
      report_status: "pending" | "processed" | "failed"
      review_status: "pending" | "approved" | "rejected"
      summary_sentiment: "positive" | "negative" | "neutral"
      summary_status: "pending" | "sent" | "failed"
      violation_category_type:
        | "religious_hate_speech"
        | "islamophobic_stereotypes"
        | "anti_muslim_discrimination"
        | "violent_threats"
        | "misinformation_about_islam"
        | "cultural_appropriation_mockery"
        | "other"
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Views"])
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions["schema"]]["Tables"]
    : never = never,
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
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions["schema"]]["Enums"]
    : never = never,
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
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions["schema"]]["CompositeTypes"]
    : never = never,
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
      content_platform: [
        "facebook",
        "instagram",
        "linkedin",
        "tiktok",
        "x",
        "other",
      ],
      content_status: ["active", "deleted", "unknown"],
      content_type_enum: [
        "post",
        "comment",
        "video",
        "image",
        "story",
        "reel",
        "tweet",
        "other",
      ],
      employee_status: ["active", "inactive", "missing"],
      insight_type: ["weekly", "monthly", "quarterly", "yearly"],
      platform_type_extended: [
        "facebook",
        "twitter",
        "instagram",
        "tiktok",
        "youtube",
        "linkedin",
        "reddit",
        "other",
      ],
      report_status: ["pending", "processed", "failed"],
      review_status: ["pending", "approved", "rejected"],
      summary_sentiment: ["positive", "negative", "neutral"],
      summary_status: ["pending", "sent", "failed"],
      violation_category_type: [
        "religious_hate_speech",
        "islamophobic_stereotypes",
        "anti_muslim_discrimination",
        "violent_threats",
        "misinformation_about_islam",
        "cultural_appropriation_mockery",
        "other",
      ],
    },
  },
} as const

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
    PostgrestVersion: "17.2"
  }
  public: {
    Tables: {
      bali_expense_splits: {
        Row: {
          created_at: string
          expense_id: string
          id: string
          member_id: string
          share_amount_idr: number
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          expense_id: string
          id?: string
          member_id: string
          share_amount_idr: number
          trip_id: string
        }
        Update: {
          created_at?: string
          expense_id?: string
          id?: string
          member_id?: string
          share_amount_idr?: number
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bali_expense_splits_trip_id_expense_id_fkey"
            columns: ["trip_id", "expense_id"]
            isOneToOne: false
            referencedRelation: "bali_expenses"
            referencedColumns: ["trip_id", "id"]
          },
          {
            foreignKeyName: "bali_expense_splits_trip_id_member_id_fkey"
            columns: ["trip_id", "member_id"]
            isOneToOne: false
            referencedRelation: "bali_trip_members"
            referencedColumns: ["trip_id", "id"]
          },
        ]
      }
      bali_expenses: {
        Row: {
          amount_idr: number
          category: string
          created_at: string
          created_by: string
          description: string
          expense_date: string
          id: string
          notes: string | null
          original_amount: number
          original_currency: string
          paid_by_member_id: string
          receipt_url: string | null
          split_method: string
          trip_id: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          amount_idr: number
          category?: string
          created_at?: string
          created_by?: string
          description: string
          expense_date?: string
          id?: string
          notes?: string | null
          original_amount: number
          original_currency?: string
          paid_by_member_id: string
          receipt_url?: string | null
          split_method?: string
          trip_id: string
          updated_at?: string
        }
        Update: {
          amount_idr?: number
          category?: string
          created_at?: string
          created_by?: string
          description?: string
          expense_date?: string
          id?: string
          notes?: string | null
          original_amount?: number
          original_currency?: string
          paid_by_member_id?: string
          receipt_url?: string | null
          split_method?: string
          trip_id?: string
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "bali_expenses_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bali_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bali_expenses_trip_id_paid_by_member_id_fkey"
            columns: ["trip_id", "paid_by_member_id"]
            isOneToOne: false
            referencedRelation: "bali_trip_members"
            referencedColumns: ["trip_id", "id"]
          },
        ]
      }
      bali_settlements: {
        Row: {
          amount_idr: number
          created_at: string
          created_by: string
          from_member_id: string
          id: string
          payment_method: string
          reference_or_notes: string | null
          settlement_date: string
          to_member_id: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          amount_idr: number
          created_at?: string
          created_by?: string
          from_member_id: string
          id?: string
          payment_method?: string
          reference_or_notes?: string | null
          settlement_date?: string
          to_member_id: string
          trip_id: string
        }
        Update: {
          amount_idr?: number
          created_at?: string
          created_by?: string
          from_member_id?: string
          id?: string
          payment_method?: string
          reference_or_notes?: string | null
          settlement_date?: string
          to_member_id?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bali_settlements_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bali_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bali_settlements_trip_id_from_member_id_fkey"
            columns: ["trip_id", "from_member_id"]
            isOneToOne: false
            referencedRelation: "bali_trip_members"
            referencedColumns: ["trip_id", "id"]
          },
          {
            foreignKeyName: "bali_settlements_trip_id_to_member_id_fkey"
            columns: ["trip_id", "to_member_id"]
            isOneToOne: false
            referencedRelation: "bali_trip_members"
            referencedColumns: ["trip_id", "id"]
          },
        ]
      }
      bali_trip_access: {
        Row: {
          created_at: string
          id: string
          member_id: string
          role: string
          trip_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          member_id: string
          role?: string
          trip_id: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          member_id?: string
          role?: string
          trip_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bali_trip_access_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bali_trips"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bali_trip_access_trip_id_member_id_fkey"
            columns: ["trip_id", "member_id"]
            isOneToOne: true
            referencedRelation: "bali_trip_members"
            referencedColumns: ["trip_id", "id"]
          },
        ]
      }
      bali_trip_members: {
        Row: {
          created_at: string
          display_name: string
          email: string | null
          id: string
          phone_or_notes: string | null
          status: string
          trip_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          display_name: string
          email?: string | null
          id?: string
          phone_or_notes?: string | null
          status?: string
          trip_id: string
        }
        Update: {
          created_at?: string
          display_name?: string
          email?: string | null
          id?: string
          phone_or_notes?: string | null
          status?: string
          trip_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bali_trip_members_trip_id_fkey"
            columns: ["trip_id"]
            isOneToOne: false
            referencedRelation: "bali_trips"
            referencedColumns: ["id"]
          },
        ]
      }
      bali_trips: {
        Row: {
          base_currency: string
          created_at: string
          destination: string
          end_date: string | null
          id: string
          name: string
          owner_user_id: string
          start_date: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          base_currency?: string
          created_at?: string
          destination?: string
          end_date?: string | null
          id?: string
          name?: string
          owner_user_id: string
          start_date?: string | null
          updated_at?: string
        }
        Update: {
          base_currency?: string
          created_at?: string
          destination?: string
          end_date?: string | null
          id?: string
          name?: string
          owner_user_id?: string
          start_date?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      household_memberships: {
        Row: {
          created_at: string
          email: string | null
          household_id: string
          id: string
          role: string
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          household_id: string
          id?: string
          role: string
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          email?: string | null
          household_id?: string
          id?: string
          role?: string
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "household_memberships_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      households: {
        Row: {
          created_at: string
          id: string
          name: string
          owner_user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          name?: string
          owner_user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          name?: string
          owner_user_id?: string
        }
        Relationships: []
      }
      outfit_calendar: {
        Row: {
          created_at: string
          id: string
          notes: string | null
          occasion: string | null
          outfit_id: string | null
          planned_for: string
          profile_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          notes?: string | null
          occasion?: string | null
          outfit_id?: string | null
          planned_for: string
          profile_id: string
        }
        Update: {
          created_at?: string
          id?: string
          notes?: string | null
          occasion?: string | null
          outfit_id?: string | null
          planned_for?: string
          profile_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "outfit_calendar_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "saved_outfits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "outfit_calendar_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      saved_outfits: {
        Row: {
          created_at: string
          id: string
          is_favourite: boolean
          item_ids: string[]
          name: string | null
          notes: string | null
          occasion: string | null
          profile_id: string
          rating: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_favourite?: boolean
          item_ids?: string[]
          name?: string | null
          notes?: string | null
          occasion?: string | null
          profile_id: string
          rating?: number | null
        }
        Update: {
          created_at?: string
          id?: string
          is_favourite?: boolean
          item_ids?: string[]
          name?: string | null
          notes?: string | null
          occasion?: string | null
          profile_id?: string
          rating?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "saved_outfits_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      style_recommendations: {
        Row: {
          context: NonNullable<Json>
          created_at: string
          id: string
          profile_id: string
          recommendation: NonNullable<Json>
          weather_snapshot: Json | null
        }
        ComputedFields: never
        Insert: {
          context?: NonNullable<Json>
          created_at?: string
          id?: string
          profile_id: string
          recommendation: NonNullable<Json>
          weather_snapshot?: Json | null
        }
        Update: {
          context?: NonNullable<Json>
          created_at?: string
          id?: string
          profile_id?: string
          recommendation?: NonNullable<Json>
          weather_snapshot?: Json | null
        }
        Relationships: [
          {
            foreignKeyName: "style_recommendations_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      stylist_profiles: {
        Row: {
          created_at: string
          created_by: string
          date_of_birth: string | null
          display_name: string
          gender: string | null
          height_cm: number | null
          household_id: string
          id: string
          preferences: NonNullable<Json>
          sizes: NonNullable<Json>
          updated_at: string
          weight_kg: number | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by: string
          date_of_birth?: string | null
          display_name: string
          gender?: string | null
          height_cm?: number | null
          household_id: string
          id?: string
          preferences?: NonNullable<Json>
          sizes?: NonNullable<Json>
          updated_at?: string
          weight_kg?: number | null
        }
        Update: {
          created_at?: string
          created_by?: string
          date_of_birth?: string | null
          display_name?: string
          gender?: string | null
          height_cm?: number | null
          household_id?: string
          id?: string
          preferences?: NonNullable<Json>
          sizes?: NonNullable<Json>
          updated_at?: string
          weight_kg?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "stylist_profiles_household_id_fkey"
            columns: ["household_id"]
            isOneToOne: false
            referencedRelation: "households"
            referencedColumns: ["id"]
          },
        ]
      }
      virtual_try_ons: {
        Row: {
          created_at: string
          error_message: string | null
          id: string
          model: string | null
          outfit_item_ids: string[]
          profile_id: string
          prompt_version: string | null
          result_image_path: string | null
          source_image_path: string
          status: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error_message?: string | null
          id?: string
          model?: string | null
          outfit_item_ids?: string[]
          profile_id: string
          prompt_version?: string | null
          result_image_path?: string | null
          source_image_path: string
          status?: string
        }
        Update: {
          created_at?: string
          error_message?: string | null
          id?: string
          model?: string | null
          outfit_item_ids?: string[]
          profile_id?: string
          prompt_version?: string | null
          result_image_path?: string | null
          source_image_path?: string
          status?: string
        }
        Relationships: [
          {
            foreignKeyName: "virtual_try_ons_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wardrobe_items: {
        Row: {
          ai_attributes: NonNullable<Json>
          brand: string | null
          category: string
          colour: string | null
          created_at: string
          formality: string | null
          id: string
          image_path: string | null
          material: string | null
          name: string
          notes: string | null
          occasions: string[]
          pattern: string | null
          profile_id: string
          season: string[]
          secondary_colours: string[]
          size_label: string | null
          status: string
          subcategory: string | null
          thumbnail_path: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          ai_attributes?: NonNullable<Json>
          brand?: string | null
          category: string
          colour?: string | null
          created_at?: string
          formality?: string | null
          id?: string
          image_path?: string | null
          material?: string | null
          name: string
          notes?: string | null
          occasions?: string[]
          pattern?: string | null
          profile_id: string
          season?: string[]
          secondary_colours?: string[]
          size_label?: string | null
          status?: string
          subcategory?: string | null
          thumbnail_path?: string | null
          updated_at?: string
        }
        Update: {
          ai_attributes?: NonNullable<Json>
          brand?: string | null
          category?: string
          colour?: string | null
          created_at?: string
          formality?: string | null
          id?: string
          image_path?: string | null
          material?: string | null
          name?: string
          notes?: string | null
          occasions?: string[]
          pattern?: string | null
          profile_id?: string
          season?: string[]
          secondary_colours?: string[]
          size_label?: string | null
          status?: string
          subcategory?: string | null
          thumbnail_path?: string | null
          updated_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wardrobe_items_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
      wear_history: {
        Row: {
          feedback: number | null
          id: string
          item_ids: string[]
          notes: string | null
          outfit_id: string | null
          profile_id: string
          worn_at: string
        }
        ComputedFields: never
        Insert: {
          feedback?: number | null
          id?: string
          item_ids?: string[]
          notes?: string | null
          outfit_id?: string | null
          profile_id: string
          worn_at?: string
        }
        Update: {
          feedback?: number | null
          id?: string
          item_ids?: string[]
          notes?: string | null
          outfit_id?: string | null
          profile_id?: string
          worn_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "wear_history_outfit_id_fkey"
            columns: ["outfit_id"]
            isOneToOne: false
            referencedRelation: "saved_outfits"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "wear_history_profile_id_fkey"
            columns: ["profile_id"]
            isOneToOne: false
            referencedRelation: "stylist_profiles"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      can_access_profile: {
        Args: { target_profile_id: string }
        Returns: boolean
      }
    }
    Enums: {
      [_ in never]: never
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
    Enums: {},
  },
} as const

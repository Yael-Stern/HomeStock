/**
 * Written by hand to match supabase/migrations, for the parts used so far.
 * Once the cloud project is linked, it can be replaced by the output of `supabase gen types`.
 */
type ProductInput = {
  name: string;
  category: string;
  quantity: number;
  unit: string;
  location_id: string;
  minimum_quantity: number;
  image_url: string | null;
};

type ProductRow = ProductInput & {
  id: string;
  household_id: string;
  created_by: string | null;
  created_at: string;
  updated_at: string;
};

export type Database = {
  public: {
    Tables: {
      households: {
        Row: { id: string; name: string; created_at: string };
        Insert: never;
        Update: { name?: string };
        Relationships: [];
      };
      household_members: {
        Row: {
          id: string;
          household_id: string;
          user_id: string;
          role: string;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      household_invitations: {
        Row: {
          id: string;
          household_id: string;
          created_by: string | null;
          expires_at: string;
          used_at: string | null;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      products: {
        Row: ProductRow;
        Insert: ProductInput & { household_id: string };
        Update: Partial<ProductInput>;
        Relationships: [];
      };
      activity_logs: {
        Row: {
          id: string;
          household_id: string;
          user_id: string | null;
          product_id: string | null;
          action: string;
          old_value: Record<string, unknown> | null;
          new_value: Record<string, unknown> | null;
          created_at: string;
        };
        Insert: never;
        Update: never;
        Relationships: [];
      };
      storage_locations: {
        Row: { id: string; household_id: string; name: string; created_at: string };
        Insert: { household_id: string; name: string };
        Update: { name?: string };
        Relationships: [];
      };
    };
    Views: Record<never, never>;
    Functions: {
      adjust_product_quantity: { Args: { product_id: string; delta: number }; Returns: number };
      create_household: { Args: { name: string }; Returns: string };
      create_invitation: { Args: Record<never, never>; Returns: string };
      join_household: { Args: { code: string }; Returns: string };
      list_household_members: {
        Args: Record<never, never>;
        Returns: Array<{
          user_id: string;
          display_name: string;
          role: string;
          joined_at: string;
        }>;
      };
      remove_member: { Args: { member_id: string }; Returns: undefined };
      set_member_role: { Args: { member_id: string; new_role: string }; Returns: undefined };
      leave_household: { Args: { confirm_delete?: boolean }; Returns: undefined };
    };
    Enums: Record<never, never>;
    CompositeTypes: Record<never, never>;
  };
};

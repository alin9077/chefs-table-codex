export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export interface Database {
  public: {
    Tables: {
      menu_items: {
        Row: {
          id: string;
          restaurant_id: string;
          name: string;
          description: string;
          price: string;
          ingredients: string[] | null;
          category: string | null;
          story: string | null;
          images: string[] | null;
          is_featured: boolean;
          display_order: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          restaurant_id: string;
          name: string;
          description: string;
          price: string;
          ingredients?: string[] | null;
          category?: string | null;
          story?: string | null;
          images?: string[] | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          restaurant_id?: string;
          name?: string;
          description?: string;
          price?: string;
          ingredients?: string[] | null;
          category?: string | null;
          story?: string | null;
          images?: string[] | null;
          is_featured?: boolean;
          display_order?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
      restaurants: {
        Row: {
          id: string;
          owner_id: string;
          name: string;
          slug: string;
          description: string | null;
          origin_story: string | null;
          specialties: string[] | null;
          location: Json | null;
          hero_image_url: string | null;
          logo_url: string | null;
          view_count: number;
          created_at: string;
          updated_at: string;
        };
        Insert: {
          id?: string;
          owner_id: string;
          name: string;
          slug: string;
          description?: string | null;
          origin_story?: string | null;
          specialties?: string[] | null;
          location?: Json | null;
          hero_image_url?: string | null;
          logo_url?: string | null;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
        Update: {
          id?: string;
          owner_id?: string;
          name?: string;
          slug?: string;
          description?: string | null;
          origin_story?: string | null;
          specialties?: string[] | null;
          location?: Json | null;
          hero_image_url?: string | null;
          logo_url?: string | null;
          view_count?: number;
          created_at?: string;
          updated_at?: string;
        };
      };
    };
    Views: Record<string, never>;
    Functions: Record<string, never>;
    Enums: Record<string, never>;
  };
}


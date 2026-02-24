import { createClient } from "@supabase/supabase-js";
import { System } from "@/src/types/system";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL || "";
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY || "";

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const systemsApi = {
  async getAll(): Promise<System[]> {
    const { data, error } = await supabase
      .from("systems")
      .select("*")
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getByCategory(category: string): Promise<System[]> {
    const { data, error } = await supabase
      .from("systems")
      .select("*")
      .eq("category", category)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async getFavorites(): Promise<System[]> {
    const { data, error } = await supabase
      .from("systems")
      .select("*")
      .eq("is_favorite", true)
      .order("created_at", { ascending: false });

    if (error) throw error;
    return data || [];
  },

  async create(
    system: Omit<System, "id" | "created_at" | "updated_at">
  ): Promise<System> {
    const { data, error } = await supabase
      .from("systems")
      .insert([system])
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async update(id: string, updates: Partial<System>): Promise<System> {
    const { data, error } = await supabase
      .from("systems")
      .update(updates)
      .eq("id", id)
      .select()
      .single();

    if (error) throw error;
    return data;
  },

  async delete(id: string): Promise<void> {
    const { error } = await supabase.from("systems").delete().eq("id", id);

    if (error) throw error;
  },

  async toggleFavorite(id: string, isFavorite: boolean): Promise<System> {
    return this.update(id, { is_favorite: !isFavorite });
  },
};

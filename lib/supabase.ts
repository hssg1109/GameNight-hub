import { createClient } from "@supabase/supabase-js";
import { GameMetadata } from "./types";

const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL!;
const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!;
const supabaseServiceKey = process.env.SUPABASE_SERVICE_ROLE_KEY;

export const supabase = createClient(supabaseUrl, supabaseAnonKey);

export const supabaseAdmin = supabaseServiceKey
  ? createClient(supabaseUrl, supabaseServiceKey)
  : null;

export async function getGameMetadata(
  bggId: number
): Promise<GameMetadata | null> {
  const { data, error } = await supabase
    .from("game_metadata")
    .select("*")
    .eq("bgg_id", bggId)
    .single();

  if (error || !data) return null;
  return data as GameMetadata;
}

export async function getAllMetadata(): Promise<GameMetadata[]> {
  const { data, error } = await supabase.from("game_metadata").select("*");
  if (error || !data) return [];
  return data as GameMetadata[];
}

export async function upsertGameMetadata(
  metadata: GameMetadata
): Promise<void> {
  const client = supabaseAdmin ?? supabase;
  const { error } = await client.from("game_metadata").upsert({
    ...metadata,
    updated_at: new Date().toISOString(),
  });
  if (error) throw new Error(error.message);
}

export async function deleteGameMetadata(bggId: number): Promise<void> {
  const client = supabaseAdmin ?? supabase;
  const { error } = await client
    .from("game_metadata")
    .delete()
    .eq("bgg_id", bggId);
  if (error) throw new Error(error.message);
}

/**
 * Strongly-typed database schema for Supabase queries.
 *
 * Mirrors the SQL migrations in `supabase/migrations/`. Keep this file in sync
 * when migrations change.
 *
 * Reference: https://supabase.com/docs/reference/typescript/support
 */

export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[]

export interface Database {
  public: {
    Tables: {
      profiles: {
        Row: {
          id: string
          display_name: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          display_name?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          display_name?: string | null
          created_at?: string
          updated_at?: string
        }
      }

      phish_scans: {
        Row: {
          id: string
          user_id: string
          url: string
          normalized_url: string
          host: string | null
          heuristic_score: number
          heuristic_data: Json
          threat_intel: Json | null
          intel_status: IntelStatus
          final_score: number
          risk_category: string
          verdict: string
          created_at: string
        }
        Insert: {
          id?: string
          user_id: string
          url: string
          normalized_url: string
          host?: string | null
          heuristic_score: number
          heuristic_data: Json
          threat_intel?: Json | null
          intel_status?: IntelStatus
          final_score: number
          risk_category: string
          verdict: string
          created_at?: string
        }
        Update: Partial<phish_scans['Insert']>
      }

      sos_progress: {
        Row: {
          id: string
          user_id: string
          scenario_id: string
          completed_steps: string[]
          current_step: number
          status: SosStatus
          started_at: string
          updated_at: string
          completed_at: string | null
        }
        Insert: {
          id?: string
          user_id: string
          scenario_id: string
          completed_steps?: string[]
          current_step?: number
          status?: SosStatus
          started_at?: string
          updated_at?: string
          completed_at?: string | null
        }
        Update: Partial<sos_progress['Insert']>
      }
    }
    Views: { [key: string]: unknown }
    Functions: { [key: string]: unknown }
    Enums: Record<string, string>
  }
}

/**
 * Mirrors the `phish_scans.intel_status` enum in SQL.
 * - `unavailable`: live intel was not run (no API key, timeout, or guest mode)
 * - `checked_clean`: Safe Browsing returned no matches
 * - `checked_threat`: Safe Browsing returned a threat match
 * - `error`: the live intel call failed and should be surfaced as such
 */
export type IntelStatus =
  | 'unavailable'
  | 'checked_clean'
  | 'checked_threat'
  | 'error'

export type SosStatus = 'in_progress' | 'completed' | 'reset'

// Convenience aliases used by feature code.
type phish_scans = Database['public']['Tables']['phish_scans']
type sos_progress = Database['public']['Tables']['sos_progress']

export type PhishScanRow = phish_scans['Row']
export type PhishScanInsert = phish_scans['Insert']
export type SosProgressRow = sos_progress['Row']
export type SosProgressInsert = sos_progress['Insert']

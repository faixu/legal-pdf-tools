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
          email: string
          full_name: string | null
          avatar_url: string | null
          plan: 'free' | 'pro' | 'team'
          stripe_customer_id: string | null
          stripe_subscription_id: string | null
          subscription_status: 'active' | 'canceled' | 'past_due' | 'incomplete' | null
          documents_used: number
          documents_limit: number
          templates_used: number
          templates_limit: number
          signatures_used: number
          signatures_limit: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id: string
          email: string
          full_name?: string | null
          avatar_url?: string | null
          plan?: 'free' | 'pro' | 'team'
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: 'active' | 'canceled' | 'past_due' | 'incomplete' | null
          documents_used?: number
          documents_limit?: number
          templates_used?: number
          templates_limit?: number
          signatures_used?: number
          signatures_limit?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          email?: string
          full_name?: string | null
          avatar_url?: string | null
          plan?: 'free' | 'pro' | 'team'
          stripe_customer_id?: string | null
          stripe_subscription_id?: string | null
          subscription_status?: 'active' | 'canceled' | 'past_due' | 'incomplete' | null
          documents_used?: number
          documents_limit?: number
          templates_used?: number
          templates_limit?: number
          signatures_used?: number
          signatures_limit?: number
          created_at?: string
          updated_at?: string
        }
      }
      templates: {
        Row: {
          id: string
          user_id: string
          name: string
          description: string | null
          category: string
          content: Json
          variables: Json
          is_public: boolean
          usage_count: number
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          name: string
          description?: string | null
          category: string
          content: Json
          variables: Json
          is_public?: boolean
          usage_count?: number
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          name?: string
          description?: string | null
          category?: string
          content?: Json
          variables?: Json
          is_public?: boolean
          usage_count?: number
          created_at?: string
          updated_at?: string
        }
      }
      documents: {
        Row: {
          id: string
          user_id: string
          template_id: string | null
          title: string
          content: Json
          variables: Json
          status: 'draft' | 'pending_signature' | 'signed' | 'completed' | 'expired' | 'canceled'
          file_url: string | null
          file_size: number | null
          expires_at: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          user_id: string
          template_id?: string | null
          title: string
          content: Json
          variables: Json
          status?: 'draft' | 'pending_signature' | 'signed' | 'completed' | 'expired' | 'canceled'
          file_url?: string | null
          file_size?: number | null
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          user_id?: string
          template_id?: string | null
          title?: string
          content?: Json
          variables?: Json
          status?: 'draft' | 'pending_signature' | 'signed' | 'completed' | 'expired' | 'canceled'
          file_url?: string | null
          file_size?: number | null
          expires_at?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      document_signers: {
        Row: {
          id: string
          document_id: string
          email: string
          name: string | null
          role: 'signer' | 'approver' | 'viewer'
          order: number
          status: 'pending' | 'signed' | 'declined' | 'expired'
          signed_at: string | null
          signature_data: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
          updated_at: string
        }
        Insert: {
          id?: string
          document_id: string
          email: string
          name?: string | null
          role?: 'signer' | 'approver' | 'viewer'
          order?: number
          status?: 'pending' | 'signed' | 'declined' | 'expired'
          signed_at?: string | null
          signature_data?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
          updated_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          email?: string
          name?: string | null
          role?: 'signer' | 'approver' | 'viewer'
          order?: number
          status?: 'pending' | 'signed' | 'declined' | 'expired'
          signed_at?: string | null
          signature_data?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
          updated_at?: string
        }
      }
      audit_logs: {
        Row: {
          id: string
          document_id: string
          user_id: string | null
          action: string
          details: Json | null
          ip_address: string | null
          user_agent: string | null
          created_at: string
        }
        Insert: {
          id?: string
          document_id: string
          user_id?: string | null
          action: string
          details?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
        Update: {
          id?: string
          document_id?: string
          user_id?: string | null
          action?: string
          details?: Json | null
          ip_address?: string | null
          user_agent?: string | null
          created_at?: string
        }
      }
      subscription_plans: {
        Row: {
          id: string
          name: string
          price_monthly: number
          price_yearly: number
          stripe_price_id_monthly: string | null
          stripe_price_id_yearly: string | null
          documents_limit: number
          templates_limit: number
          signatures_limit: number
          features: Json
          is_active: boolean
          created_at: string
          updated_at: string
        }
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      get_user_usage: {
        Args: { user_id: string }
        Returns: {
          documents_used: number
          templates_used: number
          signatures_used: number
        }[]
      }
      increment_usage: {
        Args: { user_id: string; metric: 'documents' | 'templates' | 'signatures' }
        Returns: number
      }
      can_create_document: {
        Args: { user_id: string }
        Returns: boolean
      }
      can_create_template: {
        Args: { user_id: string }
        Returns: boolean
      }
    }
    Enums: {
      plan_type: 'free' | 'pro' | 'team'
      document_status: 'draft' | 'pending_signature' | 'signed' | 'completed' | 'expired' | 'canceled'
      signer_role: 'signer' | 'approver' | 'viewer'
      signer_status: 'pending' | 'signed' | 'declined' | 'expired'
    }
  }
}
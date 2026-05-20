/* eslint-disable @typescript-eslint/no-redundant-type-constituents */
export type Json =
  | string
  | number
  | boolean
  | null
  | { [key: string]: Json | undefined }
  | Json[];

export type Database = {
  // Allows to automatically instantiate createClient with right options
  // instead of createClient<Database, { PostgrestVersion: 'XX' }>(URL, KEY)
  __InternalSupabase: {
    PostgrestVersion: '13.0.5';
  };
  public: {
    Tables: {
      documents_list: {
        Row: {
          category: Database['public']['Enums']['document_category'];
          created_at: string;
          description: string;
          external_link: string | null;
          help_text: string | null;
          icon: string | null;
          id: number;
          requirement: Database['public']['Enums']['document_requirement'];
          sort_order: number;
          title: string;
        };
        Insert: {
          category?: Database['public']['Enums']['document_category'];
          created_at?: string;
          description: string;
          external_link?: string | null;
          help_text?: string | null;
          icon?: string | null;
          id?: number;
          requirement?: Database['public']['Enums']['document_requirement'];
          sort_order?: number;
          title: string;
        };
        Update: {
          category?: Database['public']['Enums']['document_category'];
          created_at?: string;
          description?: string;
          external_link?: string | null;
          help_text?: string | null;
          icon?: string | null;
          id?: number;
          requirement?: Database['public']['Enums']['document_requirement'];
          sort_order?: number;
          title?: string;
        };
        Relationships: [];
      };
      embassy: {
        Row: {
          address: string;
          appointment_url: string | null;
          city: string;
          contact_number: string;
          country: string;
          created_at: string;
          id: number;
          location: Json | null;
          name: string;
          notes: string | null;
          processing_time: string;
          timezone: string;
          website: string | null;
        };
        Insert: {
          address: string;
          appointment_url?: string | null;
          city: string;
          contact_number: string;
          country: string;
          created_at?: string;
          id?: number;
          location?: Json | null;
          name: string;
          notes?: string | null;
          processing_time: string;
          timezone: string;
          website?: string | null;
        };
        Update: {
          address?: string;
          appointment_url?: string | null;
          city?: string;
          contact_number?: string;
          country?: string;
          created_at?: string;
          id?: number;
          location?: Json | null;
          name?: string;
          notes?: string | null;
          processing_time?: string;
          timezone?: string;
          website?: string | null;
        };
        Relationships: [];
      };
      emergency_contacts: {
        Row: {
          created_at: string;
          description: string | null;
          email: string | null;
          icon: string;
          id: number;
          is_active: boolean;
          name: string;
          phone: string | null;
          sort_order: number;
          updated_at: string;
          url: string | null;
        };
        Insert: {
          created_at?: string;
          description?: string | null;
          email?: string | null;
          icon?: string;
          id?: number;
          is_active?: boolean;
          name: string;
          phone?: string | null;
          sort_order?: number;
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          created_at?: string;
          description?: string | null;
          email?: string | null;
          icon?: string;
          id?: number;
          is_active?: boolean;
          name?: string;
          phone?: string | null;
          sort_order?: number;
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [];
      };
      faqs: {
        Row: {
          answer: string;
          category: string | null;
          created_at: string;
          id: number;
          priority: number;
          question: string;
        };
        Insert: {
          answer: string;
          category?: string | null;
          created_at?: string;
          id?: number;
          priority?: number;
          question: string;
        };
        Update: {
          answer?: string;
          category?: string | null;
          created_at?: string;
          id?: number;
          priority?: number;
          question?: string;
        };
        Relationships: [];
      };
      fixed_fees: {
        Row: {
          amount: number;
          created_at: string;
          description: string | null;
          id: number;
          is_required: boolean | null;
          sort_order: number | null;
          title: string;
        };
        Insert: {
          amount: number;
          created_at?: string;
          description?: string | null;
          id?: number;
          is_required?: boolean | null;
          sort_order?: number | null;
          title: string;
        };
        Update: {
          amount?: number;
          created_at?: string;
          description?: string | null;
          id?: number;
          is_required?: boolean | null;
          sort_order?: number | null;
          title?: string;
        };
        Relationships: [];
      };
      legal_requirements_configs: {
        Row: {
          created_at: string;
          data: Json;
          description: string | null;
          id: number;
          order: number;
          title: string;
        };
        Insert: {
          created_at?: string;
          data?: Json;
          description?: string | null;
          id?: number;
          order?: number;
          title: string;
        };
        Update: {
          created_at?: string;
          data?: Json;
          description?: string | null;
          id?: number;
          order?: number;
          title?: string;
        };
        Relationships: [];
      };
      legal_requirements_list: {
        Row: {
          category: Database['public']['Enums']['legal_requirement_category'];
          created_at: string;
          description: string;
          icon: string | null;
          id: number;
          order: number;
          title: string;
        };
        Insert: {
          category?: Database['public']['Enums']['legal_requirement_category'];
          created_at?: string;
          description: string;
          icon?: string | null;
          id?: number;
          order?: number;
          title: string;
        };
        Update: {
          category?: Database['public']['Enums']['legal_requirement_category'];
          created_at?: string;
          description?: string;
          icon?: string | null;
          id?: number;
          order?: number;
          title?: string;
        };
        Relationships: [];
      };
      legal_requirements_user_checked_list: {
        Row: {
          created_at: string;
          id: number;
          item_id: number;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          id?: number;
          item_id: number;
          user_id: string;
        };
        Update: {
          created_at?: string;
          id?: number;
          item_id?: number;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'legal_requirements_user_checked_list_item_id_fkey';
            columns: ['item_id'];
            isOneToOne: false;
            referencedRelation: 'legal_requirements_list';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'legal_requirements_user_checked_list_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'legal_requirements_user_checked_list_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      notifications: {
        Row: {
          action_url: string | null;
          created_at: string | null;
          id: number;
          is_read: boolean | null;
          message: string;
          metadata: Json | null;
          read_at: string | null;
          title: string;
          type: Database['public']['Enums']['notification_type'];
          user_id: string;
        };
        Insert: {
          action_url?: string | null;
          created_at?: string | null;
          id?: number;
          is_read?: boolean | null;
          message: string;
          metadata?: Json | null;
          read_at?: string | null;
          title: string;
          type: Database['public']['Enums']['notification_type'];
          user_id: string;
        };
        Update: {
          action_url?: string | null;
          created_at?: string | null;
          id?: number;
          is_read?: boolean | null;
          message?: string;
          metadata?: Json | null;
          read_at?: string | null;
          title?: string;
          type?: Database['public']['Enums']['notification_type'];
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'notifications_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      professional_invitations: {
        Row: {
          created_at: string | null;
          expires_at: string | null;
          id: number;
          invitation_token: string | null;
          inviter_id: string;
          message: string | null;
          professional_email: string;
          professional_id: string | null;
          professional_name: string;
          professional_type:
            | Database['public']['Enums']['specialization']
            | null;
          responded_at: string | null;
          status: Database['public']['Enums']['invitation_status'] | null;
          updated_at: string | null;
        };
        Insert: {
          created_at?: string | null;
          expires_at?: string | null;
          id?: number;
          invitation_token?: string | null;
          inviter_id: string;
          message?: string | null;
          professional_email: string;
          professional_id?: string | null;
          professional_name: string;
          professional_type?:
            | Database['public']['Enums']['specialization']
            | null;
          responded_at?: string | null;
          status?: Database['public']['Enums']['invitation_status'] | null;
          updated_at?: string | null;
        };
        Update: {
          created_at?: string | null;
          expires_at?: string | null;
          id?: number;
          invitation_token?: string | null;
          inviter_id?: string;
          message?: string | null;
          professional_email?: string;
          professional_id?: string | null;
          professional_name?: string;
          professional_type?:
            | Database['public']['Enums']['specialization']
            | null;
          responded_at?: string | null;
          status?: Database['public']['Enums']['invitation_status'] | null;
          updated_at?: string | null;
        };
        Relationships: [
          {
            foreignKeyName: 'professional_invitations_inviter_id_fkey';
            columns: ['inviter_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'professional_invitations_inviter_id_fkey';
            columns: ['inviter_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'professional_invitations_professional_id_fkey';
            columns: ['professional_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'professional_invitations_professional_id_fkey';
            columns: ['professional_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      professionals: {
        Row: {
          consultation_fee: number;
          created_at: string;
          description: string | null;
          email: string;
          experience_years: number;
          firm_company: string | null;
          id: number;
          languages: string[] | null;
          location: string;
          name: string;
          phone: string;
          rating: number;
          specialization: Database['public']['Enums']['specialization'] | null;
          website: string | null;
        };
        Insert: {
          consultation_fee: number;
          created_at?: string;
          description?: string | null;
          email: string;
          experience_years: number;
          firm_company?: string | null;
          id?: number;
          languages?: string[] | null;
          location: string;
          name: string;
          phone: string;
          rating?: number;
          specialization?: Database['public']['Enums']['specialization'] | null;
          website?: string | null;
        };
        Update: {
          consultation_fee?: number;
          created_at?: string;
          description?: string | null;
          email?: string;
          experience_years?: number;
          firm_company?: string | null;
          id?: number;
          languages?: string[] | null;
          location?: string;
          name?: string;
          phone?: string;
          rating?: number;
          specialization?: Database['public']['Enums']['specialization'] | null;
          website?: string | null;
        };
        Relationships: [];
      };
      professionals_type: {
        Row: {
          created_at: string;
          id: number;
          order: number;
          title: string;
          value: Database['public']['Enums']['specialization'];
        };
        Insert: {
          created_at?: string;
          id?: number;
          order?: number;
          title: string;
          value?: Database['public']['Enums']['specialization'];
        };
        Update: {
          created_at?: string;
          id?: number;
          order?: number;
          title?: string;
          value?: Database['public']['Enums']['specialization'];
        };
        Relationships: [];
      };
      renunciation_steps: {
        Row: {
          bg_color: string;
          border_color: string;
          color: string;
          created_at: string;
          description: string;
          icon: string;
          id: number;
          step_number: number;
          title: string;
        };
        Insert: {
          bg_color?: string;
          border_color?: string;
          color?: string;
          created_at?: string;
          description: string;
          icon: string;
          id?: number;
          step_number: number;
          title: string;
        };
        Update: {
          bg_color?: string;
          border_color?: string;
          color?: string;
          created_at?: string;
          description?: string;
          icon?: string;
          id?: number;
          step_number?: number;
          title?: string;
        };
        Relationships: [];
      };
      resources: {
        Row: {
          category: Database['public']['Enums']['resource_category'];
          created_at: string;
          description: string;
          icon: string;
          id: number;
          is_active: boolean;
          is_coming_soon: boolean;
          sort_order: number;
          title: string;
          type: Database['public']['Enums']['resource_type'];
          updated_at: string;
          url: string | null;
        };
        Insert: {
          category?: Database['public']['Enums']['resource_category'];
          created_at?: string;
          description: string;
          icon?: string;
          id?: number;
          is_active?: boolean;
          is_coming_soon?: boolean;
          sort_order?: number;
          title: string;
          type?: Database['public']['Enums']['resource_type'];
          updated_at?: string;
          url?: string | null;
        };
        Update: {
          category?: Database['public']['Enums']['resource_category'];
          created_at?: string;
          description?: string;
          icon?: string;
          id?: number;
          is_active?: boolean;
          is_coming_soon?: boolean;
          sort_order?: number;
          title?: string;
          type?: Database['public']['Enums']['resource_type'];
          updated_at?: string;
          url?: string | null;
        };
        Relationships: [];
      };
      user_assets: {
        Row: {
          acquisition_date: string | null;
          category: Database['public']['Enums']['asset_category'];
          cost_basis: number | null;
          created_at: string;
          description: string | null;
          id: number;
          name: string;
          notes: string | null;
          updated_at: string;
          user_id: string;
          value: number;
        };
        Insert: {
          acquisition_date?: string | null;
          category?: Database['public']['Enums']['asset_category'];
          cost_basis?: number | null;
          created_at?: string;
          description?: string | null;
          id?: number;
          name: string;
          notes?: string | null;
          updated_at?: string;
          user_id: string;
          value?: number;
        };
        Update: {
          acquisition_date?: string | null;
          category?: Database['public']['Enums']['asset_category'];
          cost_basis?: number | null;
          created_at?: string;
          description?: string | null;
          id?: number;
          name?: string;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
          value?: number;
        };
        Relationships: [
          {
            foreignKeyName: 'user_assets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_assets_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_documents: {
        Row: {
          created_at: string;
          document_id: number;
          file_name: string | null;
          file_path: string | null;
          file_size: number | null;
          file_type: string | null;
          id: number;
          is_checked: boolean;
          notes: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          created_at?: string;
          document_id: number;
          file_name?: string | null;
          file_path?: string | null;
          file_size?: number | null;
          file_type?: string | null;
          id?: number;
          is_checked?: boolean;
          notes?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          created_at?: string;
          document_id?: number;
          file_name?: string | null;
          file_path?: string | null;
          file_size?: number | null;
          file_type?: string | null;
          id?: number;
          is_checked?: boolean;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_documents_document_id_fkey';
            columns: ['document_id'];
            isOneToOne: false;
            referencedRelation: 'documents_list';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_documents_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_documents_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_expenses: {
        Row: {
          amount: number;
          category: Database['public']['Enums']['expense_category'];
          created_at: string;
          date_paid: string | null;
          description: string | null;
          id: number;
          is_paid: boolean | null;
          receipt_path: string | null;
          title: string;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          amount?: number;
          category?: Database['public']['Enums']['expense_category'];
          created_at?: string;
          date_paid?: string | null;
          description?: string | null;
          id?: number;
          is_paid?: boolean | null;
          receipt_path?: string | null;
          title: string;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          amount?: number;
          category?: Database['public']['Enums']['expense_category'];
          created_at?: string;
          date_paid?: string | null;
          description?: string | null;
          id?: number;
          is_paid?: boolean | null;
          receipt_path?: string | null;
          title?: string;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_expenses_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_expenses_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_professionals: {
        Row: {
          created_at: string | null;
          id: number;
          invitation_id: number | null;
          is_active: boolean | null;
          notes: string | null;
          professional_id: string;
          updated_at: string | null;
          user_id: string;
        };
        Insert: {
          created_at?: string | null;
          id?: number;
          invitation_id?: number | null;
          is_active?: boolean | null;
          notes?: string | null;
          professional_id: string;
          updated_at?: string | null;
          user_id: string;
        };
        Update: {
          created_at?: string | null;
          id?: number;
          invitation_id?: number | null;
          is_active?: boolean | null;
          notes?: string | null;
          professional_id?: string;
          updated_at?: string | null;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_professionals_invitation_id_fkey';
            columns: ['invitation_id'];
            isOneToOne: false;
            referencedRelation: 'professional_invitations';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_professionals_professional_id_fkey';
            columns: ['professional_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_professionals_professional_id_fkey';
            columns: ['professional_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_professionals_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_professionals_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_renunciation_profile: {
        Row: {
          appointment_date: string | null;
          created_at: string;
          embassy_id: number | null;
          embassy_name: string | null;
          enable_alerts: boolean | null;
          expatriation_date: string | null;
          id: number;
          net_worth_planning: number | null;
          net_worth_pre_expatriation: number | null;
          notes: string | null;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          appointment_date?: string | null;
          created_at?: string;
          embassy_id?: number | null;
          embassy_name?: string | null;
          enable_alerts?: boolean | null;
          expatriation_date?: string | null;
          id?: number;
          net_worth_planning?: number | null;
          net_worth_pre_expatriation?: number | null;
          notes?: string | null;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          appointment_date?: string | null;
          created_at?: string;
          embassy_id?: number | null;
          embassy_name?: string | null;
          enable_alerts?: boolean | null;
          expatriation_date?: string | null;
          id?: number;
          net_worth_planning?: number | null;
          net_worth_pre_expatriation?: number | null;
          notes?: string | null;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_renunciation_profile_embassy_id_fkey';
            columns: ['embassy_id'];
            isOneToOne: false;
            referencedRelation: 'embassy';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_renunciation_profile_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_renunciation_profile_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_renunciation_progress: {
        Row: {
          completed_at: string | null;
          created_at: string;
          id: number;
          notes: string | null;
          started_at: string | null;
          status: Database['public']['Enums']['renunciation_step_status'];
          step_id: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          completed_at?: string | null;
          created_at?: string;
          id?: number;
          notes?: string | null;
          started_at?: string | null;
          status?: Database['public']['Enums']['renunciation_step_status'];
          step_id: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          completed_at?: string | null;
          created_at?: string;
          id?: number;
          notes?: string | null;
          started_at?: string | null;
          status?: Database['public']['Enums']['renunciation_step_status'];
          step_id?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_renunciation_progress_step_id_fkey';
            columns: ['step_id'];
            isOneToOne: false;
            referencedRelation: 'renunciation_steps';
            referencedColumns: ['id'];
          },
          {
            foreignKeyName: 'user_renunciation_progress_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_renunciation_progress_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: false;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      user_tax_profile: {
        Row: {
          average_annual_tax: number;
          certifies_tax_compliance: boolean;
          created_at: string;
          id: number;
          net_worth: number;
          updated_at: string;
          user_id: string;
        };
        Insert: {
          average_annual_tax?: number;
          certifies_tax_compliance?: boolean;
          created_at?: string;
          id?: number;
          net_worth?: number;
          updated_at?: string;
          user_id: string;
        };
        Update: {
          average_annual_tax?: number;
          certifies_tax_compliance?: boolean;
          created_at?: string;
          id?: number;
          net_worth?: number;
          updated_at?: string;
          user_id?: string;
        };
        Relationships: [
          {
            foreignKeyName: 'user_tax_profile_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'user_progress_summary';
            referencedColumns: ['user_id'];
          },
          {
            foreignKeyName: 'user_tax_profile_user_id_fkey';
            columns: ['user_id'];
            isOneToOne: true;
            referencedRelation: 'users';
            referencedColumns: ['user_id'];
          },
        ];
      };
      users: {
        Row: {
          created_at: string;
          default_role: string | null;
          email: string;
          id: number;
          is_professional: boolean | null;
          notification_token: string | null;
          onboarded: boolean;
          preferences: Json | null;
          professional_type:
            | Database['public']['Enums']['specialization']
            | null;
          user_id: string;
          username: string | null;
          verification_document_name: string | null;
          verification_document_path: string | null;
          verification_notes: string | null;
          verification_reviewed_at: string | null;
          verification_status: Database['public']['Enums']['verification_status'];
          verification_submitted_at: string | null;
        };
        Insert: {
          created_at?: string;
          default_role?: string | null;
          email: string;
          id?: number;
          is_professional?: boolean | null;
          notification_token?: string | null;
          onboarded?: boolean;
          preferences?: Json | null;
          professional_type?:
            | Database['public']['Enums']['specialization']
            | null;
          user_id?: string;
          username?: string | null;
          verification_document_name?: string | null;
          verification_document_path?: string | null;
          verification_notes?: string | null;
          verification_reviewed_at?: string | null;
          verification_status?: Database['public']['Enums']['verification_status'];
          verification_submitted_at?: string | null;
        };
        Update: {
          created_at?: string;
          default_role?: string | null;
          email?: string;
          id?: number;
          is_professional?: boolean | null;
          notification_token?: string | null;
          onboarded?: boolean;
          preferences?: Json | null;
          professional_type?:
            | Database['public']['Enums']['specialization']
            | null;
          user_id?: string;
          username?: string | null;
          verification_document_name?: string | null;
          verification_document_path?: string | null;
          verification_notes?: string | null;
          verification_reviewed_at?: string | null;
          verification_status?: Database['public']['Enums']['verification_status'];
          verification_submitted_at?: string | null;
        };
        Relationships: [];
      };
    };
    Views: {
      user_progress_summary: {
        Row: {
          completed_steps: number | null;
          current_step: number | null;
          has_started: boolean | null;
          progress_percentage: number | null;
          step1_complete: boolean | null;
          step1_documents_ready: boolean | null;
          step1_legal_understood: boolean | null;
          step1_tax_reviewed: boolean | null;
          step2_complete: boolean | null;
          step3_complete: boolean | null;
          step4_complete: boolean | null;
          total_steps: number | null;
          user_id: string | null;
        };
        Relationships: [];
      };
    };
    Functions: {
      compute_user_progress: {
        Args: { p_user_id: string };
        Returns: {
          completed_steps: number;
          current_step: number;
          has_started: boolean;
          out_user_id: string;
          progress_percentage: number;
          step1_complete: boolean;
          step1_documents_ready: boolean;
          step1_legal_understood: boolean;
          step1_tax_reviewed: boolean;
          step2_complete: boolean;
          step3_complete: boolean;
          step4_complete: boolean;
          total_steps: number;
        }[];
      };
      count_user_pending_invitations: {
        Args: { p_user_id: string };
        Returns: number;
      };
      count_user_professionals: {
        Args: { p_user_id: string };
        Returns: number;
      };
      get_current_user_email: { Args: never; Returns: string };
    };
    Enums: {
      asset_category:
        | 'cash_bank'
        | 'real_estate'
        | 'investments_securities'
        | 'retirement_accounts'
        | 'personal_property'
        | 'business_interests'
        | 'crypto'
        | 'other';
      document_category: 'embassy_appointment' | 'irs_documentation';
      document_requirement: 'required' | 'optional';
      expense_category:
        | 'government_fee'
        | 'professional_fee'
        | 'travel'
        | 'accommodation'
        | 'document_translation'
        | 'legal_services'
        | 'other';
      invitation_status: 'pending' | 'accepted' | 'declined' | 'expired';
      legal_requirement_category: 'required' | 'optional';
      notification_type:
        | 'professional_invitation_sent'
        | 'professional_invitation_received'
        | 'professional_invitation_accepted'
        | 'professional_invitation_declined'
        | 'client_added'
        | 'client_progress_update'
        | 'system';
      renunciation_step_status: 'not_started' | 'in_progress' | 'completed';
      resource_category: 'official' | 'community' | 'educational';
      resource_type:
        | 'official'
        | 'form'
        | 'guide'
        | 'article'
        | 'video'
        | 'community'
        | 'tool';
      severity_type: 'critical' | 'important';
      specialization:
        | 'cpa'
        | 'international_tax_attorney'
        | 'cross_border_tax_specialist'
        | 'immigration_attorney'
        | 'estate_planner';
      verification_status: 'pending' | 'verified' | 'rejected';
    };
    CompositeTypes: {
      [_ in never]: never;
    };
  };
};

type DatabaseWithoutInternals = Omit<Database, '__InternalSupabase'>;

type DefaultSchema = DatabaseWithoutInternals[Extract<
  keyof Database,
  'public'
>];

export type Tables<
  DefaultSchemaTableNameOrOptions extends
    | keyof (DefaultSchema['Tables'] & DefaultSchema['Views'])
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
        DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? (DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'] &
      DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Views'])[TableName] extends {
      Row: infer R;
    }
    ? R
    : never
  : DefaultSchemaTableNameOrOptions extends keyof (DefaultSchema['Tables'] &
        DefaultSchema['Views'])
    ? (DefaultSchema['Tables'] &
        DefaultSchema['Views'])[DefaultSchemaTableNameOrOptions] extends {
        Row: infer R;
      }
      ? R
      : never
    : never;

export type TablesInsert<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Insert: infer I;
    }
    ? I
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Insert: infer I;
      }
      ? I
      : never
    : never;

export type TablesUpdate<
  DefaultSchemaTableNameOrOptions extends
    | keyof DefaultSchema['Tables']
    | { schema: keyof DatabaseWithoutInternals },
  TableName extends DefaultSchemaTableNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables']
    : never = never,
> = DefaultSchemaTableNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaTableNameOrOptions['schema']]['Tables'][TableName] extends {
      Update: infer U;
    }
    ? U
    : never
  : DefaultSchemaTableNameOrOptions extends keyof DefaultSchema['Tables']
    ? DefaultSchema['Tables'][DefaultSchemaTableNameOrOptions] extends {
        Update: infer U;
      }
      ? U
      : never
    : never;

export type Enums<
  DefaultSchemaEnumNameOrOptions extends
    | keyof DefaultSchema['Enums']
    | { schema: keyof DatabaseWithoutInternals },
  EnumName extends DefaultSchemaEnumNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums']
    : never = never,
> = DefaultSchemaEnumNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[DefaultSchemaEnumNameOrOptions['schema']]['Enums'][EnumName]
  : DefaultSchemaEnumNameOrOptions extends keyof DefaultSchema['Enums']
    ? DefaultSchema['Enums'][DefaultSchemaEnumNameOrOptions]
    : never;

export type CompositeTypes<
  PublicCompositeTypeNameOrOptions extends
    | keyof DefaultSchema['CompositeTypes']
    | { schema: keyof DatabaseWithoutInternals },
  CompositeTypeName extends PublicCompositeTypeNameOrOptions extends {
    schema: keyof DatabaseWithoutInternals;
  }
    ? keyof DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes']
    : never = never,
> = PublicCompositeTypeNameOrOptions extends {
  schema: keyof DatabaseWithoutInternals;
}
  ? DatabaseWithoutInternals[PublicCompositeTypeNameOrOptions['schema']]['CompositeTypes'][CompositeTypeName]
  : PublicCompositeTypeNameOrOptions extends keyof DefaultSchema['CompositeTypes']
    ? DefaultSchema['CompositeTypes'][PublicCompositeTypeNameOrOptions]
    : never;

export const Constants = {
  public: {
    Enums: {
      asset_category: [
        'cash_bank',
        'real_estate',
        'investments_securities',
        'retirement_accounts',
        'personal_property',
        'business_interests',
        'crypto',
        'other',
      ],
      document_category: ['embassy_appointment', 'irs_documentation'],
      document_requirement: ['required', 'optional'],
      expense_category: [
        'government_fee',
        'professional_fee',
        'travel',
        'accommodation',
        'document_translation',
        'legal_services',
        'other',
      ],
      invitation_status: ['pending', 'accepted', 'declined', 'expired'],
      legal_requirement_category: ['required', 'optional'],
      notification_type: [
        'professional_invitation_sent',
        'professional_invitation_received',
        'professional_invitation_accepted',
        'professional_invitation_declined',
        'client_added',
        'client_progress_update',
        'system',
      ],
      renunciation_step_status: ['not_started', 'in_progress', 'completed'],
      resource_category: ['official', 'community', 'educational'],
      resource_type: [
        'official',
        'form',
        'guide',
        'article',
        'video',
        'community',
        'tool',
      ],
      severity_type: ['critical', 'important'],
      specialization: [
        'cpa',
        'international_tax_attorney',
        'cross_border_tax_specialist',
        'immigration_attorney',
        'estate_planner',
      ],
      verification_status: ['pending', 'verified', 'rejected'],
    },
  },
} as const;

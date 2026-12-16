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
    PostgrestVersion: "14.4"
  }
  public: {
    Tables: {
      activities: {
        Row: {
          created_at: string
          description: string
          id: string
          lead_id: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description: string
          id?: string
          lead_id?: string | null
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          description?: string
          id?: string
          lead_id?: string | null
          type?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "activities_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      ad_campaign_spend: {
        Row: {
          campaign: string
          id: string
          meta: NonNullable<Json>
          source: string
          spend: number
          spend_date: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign: string
          id?: string
          meta?: NonNullable<Json>
          source?: string
          spend?: number
          spend_date?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          campaign?: string
          id?: string
          meta?: NonNullable<Json>
          source?: string
          spend?: number
          spend_date?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_consultation_logs: {
        Row: {
          agent_id: string | null
          client_id: string | null
          created_at: string
          id: string
          query: string | null
          sources: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          query?: string | null
          sources?: NonNullable<Json>
          user_id: string
        }
        Update: {
          agent_id?: string | null
          client_id?: string | null
          created_at?: string
          id?: string
          query?: string | null
          sources?: NonNullable<Json>
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_consultation_logs_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_faq_groups: {
        Row: {
          agent_id: string | null
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          name: string
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name: string
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          name?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_faq_groups_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_faq_items: {
        Row: {
          agent_id: string | null
          answer: string
          created_at: string
          group_id: string
          id: string
          is_active: boolean
          keywords: string[] | null
          position: number
          question: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          answer: string
          created_at?: string
          group_id: string
          id?: string
          is_active?: boolean
          keywords?: string[] | null
          position?: number
          question: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string | null
          answer?: string
          created_at?: string
          group_id?: string
          id?: string
          is_active?: boolean
          keywords?: string[] | null
          position?: number
          question?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "agent_faq_items_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agent_faq_items_group_id_fkey"
            columns: ["group_id"]
            isOneToOne: false
            referencedRelation: "agent_faq_groups"
            referencedColumns: ["id"]
          },
        ]
      }
      agent_knowledge: {
        Row: {
          agent_id: string
          category: string | null
          content: string
          created_at: string
          description: string | null
          error: string | null
          external_links: NonNullable<Json>
          file_path: string | null
          file_size: number | null
          id: string
          keywords: string[] | null
          media_urls: NonNullable<Json>
          mime_type: string | null
          priority: number
          source_url: string | null
          status: string
          title: string | null
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          category?: string | null
          content: string
          created_at?: string
          description?: string | null
          error?: string | null
          external_links?: NonNullable<Json>
          file_path?: string | null
          file_size?: number | null
          id?: string
          keywords?: string[] | null
          media_urls?: NonNullable<Json>
          mime_type?: string | null
          priority?: number
          source_url?: string | null
          status?: string
          title?: string | null
          type?: string
          user_id?: string
        }
        Update: {
          agent_id?: string
          category?: string | null
          content?: string
          created_at?: string
          description?: string | null
          error?: string | null
          external_links?: NonNullable<Json>
          file_path?: string | null
          file_size?: number | null
          id?: string
          keywords?: string[] | null
          media_urls?: NonNullable<Json>
          mime_type?: string | null
          priority?: number
          source_url?: string | null
          status?: string
          title?: string | null
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_presets: {
        Row: {
          created_at: string
          data: NonNullable<Json>
          description: string | null
          id: string
          is_template: boolean
          name: string
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          data?: NonNullable<Json>
          description?: string | null
          id?: string
          is_template?: boolean
          name: string
          scope?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          data?: NonNullable<Json>
          description?: string | null
          id?: string
          is_template?: boolean
          name?: string
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      agent_routing_rules: {
        Row: {
          agent_id: string
          created_at: string
          enabled: boolean
          id: string
          keywords: string[]
          match_type: string
          meta_adset: string | null
          meta_campaign: string | null
          meta_creative: string | null
          name: string
          pipeline_id: string | null
          priority: number
          stage_id: string | null
          tag_names: string[]
          updated_at: string
          user_id: string
          utm_filters: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          created_at?: string
          enabled?: boolean
          id?: string
          keywords?: string[]
          match_type?: string
          meta_adset?: string | null
          meta_campaign?: string | null
          meta_creative?: string | null
          name: string
          pipeline_id?: string | null
          priority?: number
          stage_id?: string | null
          tag_names?: string[]
          updated_at?: string
          user_id: string
          utm_filters?: NonNullable<Json>
        }
        Update: {
          agent_id?: string
          created_at?: string
          enabled?: boolean
          id?: string
          keywords?: string[]
          match_type?: string
          meta_adset?: string | null
          meta_campaign?: string | null
          meta_creative?: string | null
          name?: string
          pipeline_id?: string | null
          priority?: number
          stage_id?: string | null
          tag_names?: string[]
          updated_at?: string
          user_id?: string
          utm_filters?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "agent_routing_rules_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_agents: {
        Row: {
          ai_provider_config_id: string | null
          anti_hallucination: boolean
          auto_close_enabled: boolean
          auto_close_message: string | null
          business_hours: NonNullable<Json>
          created_at: string
          debounce_seconds: number
          disable_on_human_takeover: boolean
          disabled_external_tool_ids: string[]
          display_name: string | null
          enable_scheduling_tools: boolean
          examples: string | null
          followup_enabled: boolean
          followup_interval_minutes: number
          followup_max_attempts: number
          followup_rescue_message: string | null
          followup_steps: Json | null
          followup_stop_keywords: string | null
          followup_stop_on_reply: boolean
          followup_trigger_keywords: string | null
          followup_use_global: boolean
          group_messages: boolean
          handoff_enabled: boolean
          handoff_keywords: string | null
          handoff_mode: string
          handoff_pause_minutes: number
          id: string
          inactivity_timeout_minutes: number | null
          intent_routing_rules: NonNullable<Json>
          is_active: boolean
          is_default: boolean
          knowledge_priority: string
          linked_schedule_id: string | null
          max_message_chars: number
          max_tokens: number | null
          message_limit: number | null
          model: string | null
          multimedia_provider_config_id: string | null
          name: string
          notification_phone: string | null
          objections: string | null
          personality: string | null
          pipeline_id: string | null
          reply_to_audio_with_audio: boolean
          respond_in_groups: boolean
          response_delay_seconds: number | null
          routing_rules: NonNullable<Json>
          rules: string | null
          schedule_can_book: boolean
          schedule_can_query: boolean
          schedule_keywords: string | null
          simulate_recording: boolean
          simulate_typing: boolean
          split_long_messages: boolean
          stage_id: string | null
          stop_words: string | null
          store_tools: NonNullable<Json>
          style: string | null
          system_prompt: string
          timezone: string
          tone: string | null
          total_tokens_used: number | null
          transcribe_audio: boolean
          type: string
          understand_images: boolean
          updated_at: string
          user_id: string
          vision_model: string | null
          voice_enabled: boolean
          voice_id: string | null
          voice_provider: string
        }
        ComputedFields: never
        Insert: {
          ai_provider_config_id?: string | null
          anti_hallucination?: boolean
          auto_close_enabled?: boolean
          auto_close_message?: string | null
          business_hours?: NonNullable<Json>
          created_at?: string
          debounce_seconds?: number
          disable_on_human_takeover?: boolean
          disabled_external_tool_ids?: string[]
          display_name?: string | null
          enable_scheduling_tools?: boolean
          examples?: string | null
          followup_enabled?: boolean
          followup_interval_minutes?: number
          followup_max_attempts?: number
          followup_rescue_message?: string | null
          followup_steps?: Json | null
          followup_stop_keywords?: string | null
          followup_stop_on_reply?: boolean
          followup_trigger_keywords?: string | null
          followup_use_global?: boolean
          group_messages?: boolean
          handoff_enabled?: boolean
          handoff_keywords?: string | null
          handoff_mode?: string
          handoff_pause_minutes?: number
          id?: string
          inactivity_timeout_minutes?: number | null
          intent_routing_rules?: NonNullable<Json>
          is_active?: boolean
          is_default?: boolean
          knowledge_priority?: string
          linked_schedule_id?: string | null
          max_message_chars?: number
          max_tokens?: number | null
          message_limit?: number | null
          model?: string | null
          multimedia_provider_config_id?: string | null
          name: string
          notification_phone?: string | null
          objections?: string | null
          personality?: string | null
          pipeline_id?: string | null
          reply_to_audio_with_audio?: boolean
          respond_in_groups?: boolean
          response_delay_seconds?: number | null
          routing_rules?: NonNullable<Json>
          rules?: string | null
          schedule_can_book?: boolean
          schedule_can_query?: boolean
          schedule_keywords?: string | null
          simulate_recording?: boolean
          simulate_typing?: boolean
          split_long_messages?: boolean
          stage_id?: string | null
          stop_words?: string | null
          store_tools?: NonNullable<Json>
          style?: string | null
          system_prompt?: string
          timezone?: string
          tone?: string | null
          total_tokens_used?: number | null
          transcribe_audio?: boolean
          type?: string
          understand_images?: boolean
          updated_at?: string
          user_id?: string
          vision_model?: string | null
          voice_enabled?: boolean
          voice_id?: string | null
          voice_provider?: string
        }
        Update: {
          ai_provider_config_id?: string | null
          anti_hallucination?: boolean
          auto_close_enabled?: boolean
          auto_close_message?: string | null
          business_hours?: NonNullable<Json>
          created_at?: string
          debounce_seconds?: number
          disable_on_human_takeover?: boolean
          disabled_external_tool_ids?: string[]
          display_name?: string | null
          enable_scheduling_tools?: boolean
          examples?: string | null
          followup_enabled?: boolean
          followup_interval_minutes?: number
          followup_max_attempts?: number
          followup_rescue_message?: string | null
          followup_steps?: Json | null
          followup_stop_keywords?: string | null
          followup_stop_on_reply?: boolean
          followup_trigger_keywords?: string | null
          followup_use_global?: boolean
          group_messages?: boolean
          handoff_enabled?: boolean
          handoff_keywords?: string | null
          handoff_mode?: string
          handoff_pause_minutes?: number
          id?: string
          inactivity_timeout_minutes?: number | null
          intent_routing_rules?: NonNullable<Json>
          is_active?: boolean
          is_default?: boolean
          knowledge_priority?: string
          linked_schedule_id?: string | null
          max_message_chars?: number
          max_tokens?: number | null
          message_limit?: number | null
          model?: string | null
          multimedia_provider_config_id?: string | null
          name?: string
          notification_phone?: string | null
          objections?: string | null
          personality?: string | null
          pipeline_id?: string | null
          reply_to_audio_with_audio?: boolean
          respond_in_groups?: boolean
          response_delay_seconds?: number | null
          routing_rules?: NonNullable<Json>
          rules?: string | null
          schedule_can_book?: boolean
          schedule_can_query?: boolean
          schedule_keywords?: string | null
          simulate_recording?: boolean
          simulate_typing?: boolean
          split_long_messages?: boolean
          stage_id?: string | null
          stop_words?: string | null
          store_tools?: NonNullable<Json>
          style?: string | null
          system_prompt?: string
          timezone?: string
          tone?: string | null
          total_tokens_used?: number | null
          transcribe_audio?: boolean
          type?: string
          understand_images?: boolean
          updated_at?: string
          user_id?: string
          vision_model?: string | null
          voice_enabled?: boolean
          voice_id?: string | null
          voice_provider?: string
        }
        Relationships: []
      }
      ai_contract_templates: {
        Row: {
          body: string
          category: string
          created_at: string
          id: string
          is_active: boolean
          name: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          body: string
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          owner_id: string
        }
        Update: {
          body?: string
          category?: string
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          owner_id?: string
        }
        Relationships: []
      }
      ai_document_certificate_authorizations: {
        Row: {
          authorized_at: string
          certificate_id: string
          consent_text: string
          content_hash: string
          document_id: string
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          authorized_at?: string
          certificate_id: string
          consent_text: string
          content_hash: string
          document_id: string
          owner_id: string
        }
        Update: {
          authorized_at?: string
          certificate_id?: string
          consent_text?: string
          content_hash?: string
          document_id?: string
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_document_certificate_authorizations_certificate_id_fkey"
            columns: ["certificate_id"]
            isOneToOne: false
            referencedRelation: "ai_document_certificates"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "ai_document_certificate_authorizations_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: true
            referencedRelation: "ai_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_document_certificates: {
        Row: {
          created_at: string
          encrypted_payload: string
          holder_name: string
          id: string
          issuer: string
          label: string
          owner_id: string
          valid_from: string
          valid_until: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          encrypted_payload: string
          holder_name: string
          id?: string
          issuer: string
          label: string
          owner_id: string
          valid_from: string
          valid_until: string
        }
        Update: {
          created_at?: string
          encrypted_payload?: string
          holder_name?: string
          id?: string
          issuer?: string
          label?: string
          owner_id?: string
          valid_from?: string
          valid_until?: string
        }
        Relationships: []
      }
      ai_document_events: {
        Row: {
          actor: string | null
          created_at: string
          document_id: string
          event_type: string
          id: string
          ip_address: string | null
          metadata: NonNullable<Json>
          owner_id: string
        }
        ComputedFields: never
        Insert: {
          actor?: string | null
          created_at?: string
          document_id: string
          event_type: string
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          owner_id: string
        }
        Update: {
          actor?: string | null
          created_at?: string
          document_id?: string
          event_type?: string
          id?: string
          ip_address?: string | null
          metadata?: NonNullable<Json>
          owner_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_document_events_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "ai_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_document_final_pdfs: {
        Row: {
          certificate_holder: string | null
          document_id: string
          owner_id: string
          pdf_base64: string
          pdf_sha256: string
          signed_at: string
        }
        ComputedFields: never
        Insert: {
          certificate_holder?: string | null
          document_id: string
          owner_id: string
          pdf_base64: string
          pdf_sha256: string
          signed_at?: string
        }
        Update: {
          certificate_holder?: string | null
          document_id?: string
          owner_id?: string
          pdf_base64?: string
          pdf_sha256?: string
          signed_at?: string
        }
        Relationships: [
          {
            foreignKeyName: "ai_document_final_pdfs_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: true
            referencedRelation: "ai_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_document_settings: {
        Row: {
          company_cnpj: string | null
          company_name: string | null
          enabled: boolean
          global_instructions: string
          logo_url: string | null
          monthly_limit: number
          owner_id: string
          primary_color: string | null
          provider_name: string
          tone: string
          updated_at: string
          whatsapp_message: string
        }
        ComputedFields: never
        Insert: {
          company_cnpj?: string | null
          company_name?: string | null
          enabled?: boolean
          global_instructions?: string
          logo_url?: string | null
          monthly_limit?: number
          owner_id: string
          primary_color?: string | null
          provider_name?: string
          tone?: string
          updated_at?: string
          whatsapp_message?: string
        }
        Update: {
          company_cnpj?: string | null
          company_name?: string | null
          enabled?: boolean
          global_instructions?: string
          logo_url?: string | null
          monthly_limit?: number
          owner_id?: string
          primary_color?: string | null
          provider_name?: string
          tone?: string
          updated_at?: string
          whatsapp_message?: string
        }
        Relationships: []
      }
      ai_document_signers: {
        Row: {
          consent_text: string | null
          content_hash: string | null
          cpf: string | null
          created_at: string
          document_id: string
          email: string | null
          id: string
          ip_address: string | null
          name: string
          order_index: number
          owner_id: string
          party_role: string
          signature_image: string | null
          signature_kind: string | null
          signed_at: string | null
          status: string
          user_agent: string | null
        }
        ComputedFields: never
        Insert: {
          consent_text?: string | null
          content_hash?: string | null
          cpf?: string | null
          created_at?: string
          document_id: string
          email?: string | null
          id?: string
          ip_address?: string | null
          name: string
          order_index?: number
          owner_id: string
          party_role?: string
          signature_image?: string | null
          signature_kind?: string | null
          signed_at?: string | null
          status?: string
          user_agent?: string | null
        }
        Update: {
          consent_text?: string | null
          content_hash?: string | null
          cpf?: string | null
          created_at?: string
          document_id?: string
          email?: string | null
          id?: string
          ip_address?: string | null
          name?: string
          order_index?: number
          owner_id?: string
          party_role?: string
          signature_image?: string | null
          signature_kind?: string | null
          signed_at?: string | null
          status?: string
          user_agent?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "ai_document_signers_document_id_fkey"
            columns: ["document_id"]
            isOneToOne: false
            referencedRelation: "ai_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_documents: {
        Row: {
          access_token: string
          ai_warnings: NonNullable<Json>
          amount: number
          approved_at: string | null
          branding: NonNullable<Json>
          client_company: string | null
          client_document: string | null
          client_email: string | null
          client_name: string | null
          client_phone: string | null
          content: string
          content_hash: string | null
          created_at: string
          decided_at: string | null
          decision_note: string | null
          doc_type: string
          expires_at: string | null
          first_viewed_at: string | null
          form_data: NonNullable<Json>
          id: string
          last_viewed_at: string | null
          link_active: boolean
          max_views: number | null
          number: string
          open_count: number
          owner_id: string
          previous_slugs: string[]
          public_theme: string
          sent_at: string | null
          service_type: string | null
          signed_at: string | null
          slug: string
          source_proposal_id: string | null
          status: string
          template_id: string | null
          title: string
          updated_at: string
          versions: NonNullable<Json>
          view_count: number
        }
        ComputedFields: never
        Insert: {
          access_token?: string
          ai_warnings?: NonNullable<Json>
          amount?: number
          approved_at?: string | null
          branding?: NonNullable<Json>
          client_company?: string | null
          client_document?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          content?: string
          content_hash?: string | null
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          doc_type?: string
          expires_at?: string | null
          first_viewed_at?: string | null
          form_data?: NonNullable<Json>
          id?: string
          last_viewed_at?: string | null
          link_active?: boolean
          max_views?: number | null
          number: string
          open_count?: number
          owner_id: string
          previous_slugs?: string[]
          public_theme?: string
          sent_at?: string | null
          service_type?: string | null
          signed_at?: string | null
          slug: string
          source_proposal_id?: string | null
          status?: string
          template_id?: string | null
          title?: string
          updated_at?: string
          versions?: NonNullable<Json>
          view_count?: number
        }
        Update: {
          access_token?: string
          ai_warnings?: NonNullable<Json>
          amount?: number
          approved_at?: string | null
          branding?: NonNullable<Json>
          client_company?: string | null
          client_document?: string | null
          client_email?: string | null
          client_name?: string | null
          client_phone?: string | null
          content?: string
          content_hash?: string | null
          created_at?: string
          decided_at?: string | null
          decision_note?: string | null
          doc_type?: string
          expires_at?: string | null
          first_viewed_at?: string | null
          form_data?: NonNullable<Json>
          id?: string
          last_viewed_at?: string | null
          link_active?: boolean
          max_views?: number | null
          number?: string
          open_count?: number
          owner_id?: string
          previous_slugs?: string[]
          public_theme?: string
          sent_at?: string | null
          service_type?: string | null
          signed_at?: string | null
          slug?: string
          source_proposal_id?: string | null
          status?: string
          template_id?: string | null
          title?: string
          updated_at?: string
          versions?: NonNullable<Json>
          view_count?: number
        }
        Relationships: [
          {
            foreignKeyName: "ai_documents_source_proposal_id_fkey"
            columns: ["source_proposal_id"]
            isOneToOne: false
            referencedRelation: "ai_documents"
            referencedColumns: ["id"]
          },
        ]
      }
      ai_provider_configs: {
        Row: {
          api_key_encrypted: string | null
          created_at: string
          default_model: string | null
          id: string
          is_active: boolean
          is_default: boolean
          label: string
          provider: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key_encrypted?: string | null
          created_at?: string
          default_model?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label: string
          provider?: string
          user_id?: string
        }
        Update: {
          api_key_encrypted?: string | null
          created_at?: string
          default_model?: string | null
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string
          provider?: string
          user_id?: string
        }
        Relationships: []
      }
      ai_saved_signatures: {
        Row: {
          cnpj: string | null
          company: string | null
          cpf: string | null
          created_at: string
          email: string | null
          holder_name: string
          id: string
          image: string
          kind: string
          label: string
          owner_id: string
          role_title: string | null
        }
        ComputedFields: never
        Insert: {
          cnpj?: string | null
          company?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          holder_name: string
          id?: string
          image: string
          kind?: string
          label: string
          owner_id: string
          role_title?: string | null
        }
        Update: {
          cnpj?: string | null
          company?: string | null
          cpf?: string | null
          created_at?: string
          email?: string | null
          holder_name?: string
          id?: string
          image?: string
          kind?: string
          label?: string
          owner_id?: string
          role_title?: string | null
        }
        Relationships: []
      }
      ai_triage_settings: {
        Row: {
          ad_auto_detect: boolean
          ad_delivery_message: string
          ad_keywords: string
          ad_match_mode: string
          ad_welcome_enabled: boolean
          ad_welcome_message: string
          direct_instructions: string
          direct_open_requests: boolean
          enabled: boolean
          ignore_known_clients: boolean
          keywords: string
          menu_enabled: boolean
          menu_message: string | null
          menu_only_new: boolean
          menu_options: NonNullable<Json>
          triage_message: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ad_auto_detect?: boolean
          ad_delivery_message?: string
          ad_keywords?: string
          ad_match_mode?: string
          ad_welcome_enabled?: boolean
          ad_welcome_message?: string
          direct_instructions?: string
          direct_open_requests?: boolean
          enabled?: boolean
          ignore_known_clients?: boolean
          keywords?: string
          menu_enabled?: boolean
          menu_message?: string | null
          menu_only_new?: boolean
          menu_options?: NonNullable<Json>
          triage_message?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          ad_auto_detect?: boolean
          ad_delivery_message?: string
          ad_keywords?: string
          ad_match_mode?: string
          ad_welcome_enabled?: boolean
          ad_welcome_message?: string
          direct_instructions?: string
          direct_open_requests?: boolean
          enabled?: boolean
          ignore_known_clients?: boolean
          keywords?: string
          menu_enabled?: boolean
          menu_message?: string | null
          menu_only_new?: boolean
          menu_options?: NonNullable<Json>
          triage_message?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      api_keys: {
        Row: {
          created_at: string
          id: string
          is_active: boolean
          key_hash: string
          key_preview: string | null
          label: string
          last_used_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_active?: boolean
          key_hash: string
          key_preview?: string | null
          label: string
          last_used_at?: string | null
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          is_active?: boolean
          key_hash?: string
          key_preview?: string | null
          label?: string
          last_used_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      appointments: {
        Row: {
          cancellation_token: string | null
          cancelled_at: string | null
          created_at: string
          date: string
          guest_email: string | null
          guest_name: string
          guest_phone: string | null
          id: string
          lead_id: string | null
          notes: string | null
          reminder_pin: string | null
          reminder_sent_at: string | null
          schedule_id: string
          status: string
          time: string
        }
        ComputedFields: never
        Insert: {
          cancellation_token?: string | null
          cancelled_at?: string | null
          created_at?: string
          date: string
          guest_email?: string | null
          guest_name: string
          guest_phone?: string | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          reminder_pin?: string | null
          reminder_sent_at?: string | null
          schedule_id: string
          status?: string
          time: string
        }
        Update: {
          cancellation_token?: string | null
          cancelled_at?: string | null
          created_at?: string
          date?: string
          guest_email?: string | null
          guest_name?: string
          guest_phone?: string | null
          id?: string
          lead_id?: string | null
          notes?: string | null
          reminder_pin?: string | null
          reminder_sent_at?: string | null
          schedule_id?: string
          status?: string
          time?: string
        }
        Relationships: [
          {
            foreignKeyName: "appointments_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "appointments_schedule_id_fkey"
            columns: ["schedule_id"]
            isOneToOne: false
            referencedRelation: "schedules"
            referencedColumns: ["id"]
          },
        ]
      }
      attribution_conversions: {
        Row: {
          appointment_id: string | null
          conversion_type: string
          converted_at: string
          id: string
          lead_id: string | null
          meta: NonNullable<Json>
          order_id: string | null
          touchpoint_id: string | null
          user_id: string
          value: number
        }
        ComputedFields: never
        Insert: {
          appointment_id?: string | null
          conversion_type?: string
          converted_at?: string
          id?: string
          lead_id?: string | null
          meta?: NonNullable<Json>
          order_id?: string | null
          touchpoint_id?: string | null
          user_id: string
          value?: number
        }
        Update: {
          appointment_id?: string | null
          conversion_type?: string
          converted_at?: string
          id?: string
          lead_id?: string | null
          meta?: NonNullable<Json>
          order_id?: string | null
          touchpoint_id?: string | null
          user_id?: string
          value?: number
        }
        Relationships: []
      }
      attribution_touchpoints: {
        Row: {
          campaign: string | null
          captured_at: string
          channel: string
          client_id: string | null
          content: string | null
          conversion_value: number
          ctwa_clid: string | null
          fbc: string | null
          fbclid: string | null
          fbp: string | null
          gclid: string | null
          id: string
          ip_address: string | null
          landing_url: string | null
          lead_id: string | null
          medium: string | null
          meta: NonNullable<Json>
          referrer: string | null
          source: string | null
          term: string | null
          ttclid: string | null
          user_agent: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign?: string | null
          captured_at?: string
          channel?: string
          client_id?: string | null
          content?: string | null
          conversion_value?: number
          ctwa_clid?: string | null
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          gclid?: string | null
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          medium?: string | null
          meta?: NonNullable<Json>
          referrer?: string | null
          source?: string | null
          term?: string | null
          ttclid?: string | null
          user_agent?: string | null
          user_id: string
        }
        Update: {
          campaign?: string | null
          captured_at?: string
          channel?: string
          client_id?: string | null
          content?: string | null
          conversion_value?: number
          ctwa_clid?: string | null
          fbc?: string | null
          fbclid?: string | null
          fbp?: string | null
          gclid?: string | null
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          medium?: string | null
          meta?: NonNullable<Json>
          referrer?: string | null
          source?: string | null
          term?: string | null
          ttclid?: string | null
          user_agent?: string | null
          user_id?: string
        }
        Relationships: []
      }
      audio_jobs: {
        Row: {
          attempts: number
          audio_original_url: string | null
          audio_response_url: string | null
          conversation_id: string | null
          created_at: string
          duration_ms: number | null
          error: string | null
          id: string
          message_id: string | null
          meta: NonNullable<Json>
          response_text: string | null
          stage: string
          status: string
          tenant_id: string | null
          transcript: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          audio_original_url?: string | null
          audio_response_url?: string | null
          conversation_id?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          message_id?: string | null
          meta?: NonNullable<Json>
          response_text?: string | null
          stage?: string
          status?: string
          tenant_id?: string | null
          transcript?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          audio_original_url?: string | null
          audio_response_url?: string | null
          conversation_id?: string | null
          created_at?: string
          duration_ms?: number | null
          error?: string | null
          id?: string
          message_id?: string | null
          meta?: NonNullable<Json>
          response_text?: string | null
          stage?: string
          status?: string
          tenant_id?: string | null
          transcript?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      audit_log: {
        Row: {
          action: string
          actor_id: string | null
          created_at: string
          diff: Json | null
          entity: string
          entity_id: string | null
          id: number
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          action: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity: string
          entity_id?: string | null
          id?: number
          tenant_id?: string | null
        }
        Update: {
          action?: string
          actor_id?: string | null
          created_at?: string
          diff?: Json | null
          entity?: string
          entity_id?: string | null
          id?: number
          tenant_id?: string | null
        }
        Relationships: []
      }
      bookings: {
        Row: {
          created_at: string
          date: string
          description: string | null
          duration: number | null
          guest_email: string | null
          guest_name: string | null
          id: string
          lead_id: string | null
          status: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          date: string
          description?: string | null
          duration?: number | null
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          lead_id?: string | null
          status?: string
          title: string
          user_id: string
        }
        Update: {
          created_at?: string
          date?: string
          description?: string | null
          duration?: number | null
          guest_email?: string | null
          guest_name?: string | null
          id?: string
          lead_id?: string | null
          status?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "bookings_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      campaign_contacts: {
        Row: {
          campaign_id: string
          client_id: string | null
          converted_at: string | null
          created_at: string
          email: string | null
          failure_reason: string | null
          follow_ups_sent: number | null
          id: string
          last_message_at: string | null
          lead_id: string | null
          metadata: Json | null
          name: string | null
          phone: string
          replied_at: string | null
          sent_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          campaign_id: string
          client_id?: string | null
          converted_at?: string | null
          created_at?: string
          email?: string | null
          failure_reason?: string | null
          follow_ups_sent?: number | null
          id?: string
          last_message_at?: string | null
          lead_id?: string | null
          metadata?: Json | null
          name?: string | null
          phone: string
          replied_at?: string | null
          sent_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          campaign_id?: string
          client_id?: string | null
          converted_at?: string | null
          created_at?: string
          email?: string | null
          failure_reason?: string | null
          follow_ups_sent?: number | null
          id?: string
          last_message_at?: string | null
          lead_id?: string | null
          metadata?: Json | null
          name?: string | null
          phone?: string
          replied_at?: string | null
          sent_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_automations: {
        Row: {
          actions: NonNullable<Json>
          created_at: string
          id: string
          is_active: boolean
          name: string
          priority: number | null
          total_triggered: number | null
          trigger_type: string
          trigger_value: Json | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          actions?: NonNullable<Json>
          created_at?: string
          id?: string
          is_active?: boolean
          name: string
          priority?: number | null
          total_triggered?: number | null
          trigger_type: string
          trigger_value?: Json | null
          updated_at?: string
          user_id?: string
        }
        Update: {
          actions?: NonNullable<Json>
          created_at?: string
          id?: string
          is_active?: boolean
          name?: string
          priority?: number | null
          total_triggered?: number | null
          trigger_type?: string
          trigger_value?: Json | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      chat_clients: {
        Row: {
          avatar_url: string | null
          created_at: string
          email: string | null
          id: string
          last_inbound_at: string | null
          last_outbound_at: string | null
          last_score_at: string | null
          lead_id: string | null
          lead_score: number
          metadata: Json | null
          name: string | null
          phone: string | null
          score_label: string | null
          source: string | null
          tags: string[] | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_inbound_at?: string | null
          last_outbound_at?: string | null
          last_score_at?: string | null
          lead_id?: string | null
          lead_score?: number
          metadata?: Json | null
          name?: string | null
          phone?: string | null
          score_label?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          email?: string | null
          id?: string
          last_inbound_at?: string | null
          last_outbound_at?: string | null
          last_score_at?: string | null
          lead_id?: string | null
          lead_score?: number
          metadata?: Json | null
          name?: string | null
          phone?: string | null
          score_label?: string | null
          source?: string | null
          tags?: string[] | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      checkouts: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_published: boolean
          items: NonNullable<Json>
          slug: string
          style: NonNullable<Json>
          title: string
          user_id: string
          whatsapp_number: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          items?: NonNullable<Json>
          slug: string
          style?: NonNullable<Json>
          title: string
          user_id?: string
          whatsapp_number?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean
          items?: NonNullable<Json>
          slug?: string
          style?: NonNullable<Json>
          title?: string
          user_id?: string
          whatsapp_number?: string | null
        }
        Relationships: []
      }
      conversation_flow_sessions: {
        Row: {
          client_id: string
          current_node_id: string | null
          flow_id: string
          id: string
          started_at: string
          status: string
          updated_at: string
          user_id: string
          variables: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          client_id: string
          current_node_id?: string | null
          flow_id: string
          id?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id: string
          variables?: NonNullable<Json>
        }
        Update: {
          client_id?: string
          current_node_id?: string | null
          flow_id?: string
          id?: string
          started_at?: string
          status?: string
          updated_at?: string
          user_id?: string
          variables?: NonNullable<Json>
        }
        Relationships: []
      }
      conversation_flows: {
        Row: {
          agent_id: string | null
          created_at: string
          description: string | null
          edges: NonNullable<Json>
          id: string
          is_active: boolean
          name: string
          nodes: NonNullable<Json>
          trigger_keywords: string | null
          trigger_mode: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          created_at?: string
          description?: string | null
          edges?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name: string
          nodes?: NonNullable<Json>
          trigger_keywords?: string | null
          trigger_mode?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          description?: string | null
          edges?: NonNullable<Json>
          id?: string
          is_active?: boolean
          name?: string
          nodes?: NonNullable<Json>
          trigger_keywords?: string | null
          trigger_mode?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      conversation_locks: {
        Row: {
          conversation_id: string
          expires_at: string
          locked_at: string
          locked_by: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          conversation_id: string
          expires_at: string
          locked_at?: string
          locked_by: string
          tenant_id?: string | null
        }
        Update: {
          conversation_id?: string
          expires_at?: string
          locked_at?: string
          locked_by?: string
          tenant_id?: string | null
        }
        Relationships: []
      }
      conversation_state: {
        Row: {
          ai_active: boolean
          assigned_agent_id: string | null
          assigned_user_id: string | null
          client_id: string
          handoff_resume_at: string | null
          id: string
          last_human_reply_at: string | null
          marked_unread: boolean
          mode: string
          pinned: boolean
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          ai_active?: boolean
          assigned_agent_id?: string | null
          assigned_user_id?: string | null
          client_id: string
          handoff_resume_at?: string | null
          id?: string
          last_human_reply_at?: string | null
          marked_unread?: boolean
          mode?: string
          pinned?: boolean
          updated_at?: string
          user_id: string
        }
        Update: {
          ai_active?: boolean
          assigned_agent_id?: string | null
          assigned_user_id?: string | null
          client_id?: string
          handoff_resume_at?: string | null
          id?: string
          last_human_reply_at?: string | null
          marked_unread?: boolean
          mode?: string
          pinned?: boolean
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      coupons: {
        Row: {
          checkout_id: string | null
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          used_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          checkout_id?: string | null
          code: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
          user_id?: string
        }
        Update: {
          checkout_id?: string | null
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          used_count?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "coupons_checkout_id_fkey"
            columns: ["checkout_id"]
            isOneToOne: false
            referencedRelation: "checkouts"
            referencedColumns: ["id"]
          },
        ]
      }
      credit_costs: {
        Row: {
          action: string
          created_at: string
          credits_per_unit: number
          id: string
          label: string
          markup_multiplier: number
          notes: string | null
          provider_cost_estimate: number
          unit: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          action: string
          created_at?: string
          credits_per_unit?: number
          id?: string
          label: string
          markup_multiplier?: number
          notes?: string | null
          provider_cost_estimate?: number
          unit?: string
          updated_at?: string
        }
        Update: {
          action?: string
          created_at?: string
          credits_per_unit?: number
          id?: string
          label?: string
          markup_multiplier?: number
          notes?: string | null
          provider_cost_estimate?: number
          unit?: string
          updated_at?: string
        }
        Relationships: []
      }
      credit_requests: {
        Row: {
          amount: number
          created_at: string
          id: string
          message: string | null
          reviewed_at: string | null
          reviewed_by: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          message?: string | null
          reviewed_at?: string | null
          reviewed_by?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      credit_transactions: {
        Row: {
          amount: number
          created_at: string
          id: string
          kind: string
          metadata: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          id?: string
          kind: string
          metadata?: NonNullable<Json>
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          id?: string
          kind?: string
          metadata?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      custom_domains: {
        Row: {
          cf_error: string | null
          cf_hostname_id: string | null
          created_at: string
          domain: string
          id: string
          is_active: boolean
          project_id: string | null
          project_type: string
          ssl_status: string | null
          status: string
          updated_at: string
          user_id: string
          verified_at: string | null
        }
        ComputedFields: never
        Insert: {
          cf_error?: string | null
          cf_hostname_id?: string | null
          created_at?: string
          domain: string
          id?: string
          is_active?: boolean
          project_id?: string | null
          project_type?: string
          ssl_status?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Update: {
          cf_error?: string | null
          cf_hostname_id?: string | null
          created_at?: string
          domain?: string
          id?: string
          is_active?: boolean
          project_id?: string | null
          project_type?: string
          ssl_status?: string | null
          status?: string
          updated_at?: string
          user_id?: string
          verified_at?: string | null
        }
        Relationships: []
      }
      external_tool_credentials: {
        Row: {
          headers: NonNullable<Json>
          tool_id: string
        }
        ComputedFields: never
        Insert: {
          headers?: NonNullable<Json>
          tool_id: string
        }
        Update: {
          headers?: NonNullable<Json>
          tool_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "external_tool_credentials_tool_id_fkey"
            columns: ["tool_id"]
            isOneToOne: true
            referencedRelation: "external_tools"
            referencedColumns: ["id"]
          },
        ]
      }
      external_tools: {
        Row: {
          active: boolean
          agent_id: string | null
          auth_header: string
          auth_type: string
          created_at: string
          credential_configured: boolean
          description: string
          headers: NonNullable<Json>
          id: string
          kind: string
          last_test_at: string | null
          last_test_status: number | null
          method: string
          name: string
          params: NonNullable<Json>
          updated_at: string
          url: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          active?: boolean
          agent_id?: string | null
          auth_header?: string
          auth_type?: string
          created_at?: string
          credential_configured?: boolean
          description?: string
          headers?: NonNullable<Json>
          id?: string
          kind?: string
          last_test_at?: string | null
          last_test_status?: number | null
          method?: string
          name: string
          params?: NonNullable<Json>
          updated_at?: string
          url: string
          user_id: string
        }
        Update: {
          active?: boolean
          agent_id?: string | null
          auth_header?: string
          auth_type?: string
          created_at?: string
          credential_configured?: boolean
          description?: string
          headers?: NonNullable<Json>
          id?: string
          kind?: string
          last_test_at?: string | null
          last_test_status?: number | null
          method?: string
          name?: string
          params?: NonNullable<Json>
          updated_at?: string
          url?: string
          user_id?: string
        }
        Relationships: []
      }
      followup_global_templates: {
        Row: {
          created_at: string
          enabled: boolean
          id: string
          steps: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          enabled?: boolean
          id?: string
          steps?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          enabled?: boolean
          id?: string
          steps?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      followup_tracking: {
        Row: {
          agent_id: string
          attempts_sent: number
          client_id: string
          created_at: string
          current_step: number
          id: string
          last_attempt_at: string | null
          last_message: string | null
          next_attempt_at: string | null
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id: string
          attempts_sent?: number
          client_id: string
          created_at?: string
          current_step?: number
          id?: string
          last_attempt_at?: string | null
          last_message?: string | null
          next_attempt_at?: string | null
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string
          attempts_sent?: number
          client_id?: string
          created_at?: string
          current_step?: number
          id?: string
          last_attempt_at?: string | null
          last_message?: string | null
          next_attempt_at?: string | null
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      form_kanban_columns: {
        Row: {
          color: string
          created_at: string
          form_id: string
          id: string
          name: string
          position: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          form_id: string
          id?: string
          name: string
          position?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          form_id?: string
          id?: string
          name?: string
          position?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "form_kanban_columns_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
        ]
      }
      form_responses: {
        Row: {
          completed_at: string
          form_id: string
          id: string
          lead_id: string | null
          responses: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          form_id: string
          id?: string
          lead_id?: string | null
          responses?: NonNullable<Json>
        }
        Update: {
          completed_at?: string
          form_id?: string
          id?: string
          lead_id?: string | null
          responses?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "form_responses_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_responses_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      form_submissions: {
        Row: {
          created_at: string
          device_type: string | null
          form_id: string
          id: string
          ip_address: string | null
          landing_url: string | null
          lead_id: string | null
          payload: NonNullable<Json>
          referrer: string | null
          submitted_at: string
          user_agent: string | null
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          form_id: string
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          referrer?: string | null
          submitted_at?: string
          user_agent?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          form_id?: string
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          referrer?: string | null
          submitted_at?: string
          user_agent?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "form_submissions_form_id_fkey"
            columns: ["form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "form_submissions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      forms: {
        Row: {
          created_at: string
          description: string | null
          fields: NonNullable<Json>
          id: string
          is_active: boolean
          is_published: boolean
          meta_event_currency: string | null
          meta_event_name: string | null
          meta_event_value: number | null
          notification_email: string | null
          owner_alert: NonNullable<Json>
          pipeline_id: string | null
          pixel_config: NonNullable<Json>
          post_submit: NonNullable<Json>
          settings: NonNullable<Json>
          slug: string
          stage_id: string | null
          style: NonNullable<Json>
          title: string
          updated_at: string
          user_id: string
          webhook_url: string | null
          whatsapp_auto_delay_seconds: number
          whatsapp_auto_message: string | null
          whatsapp_auto_send: boolean
          whatsapp_message: string | null
          whatsapp_redirect: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          fields?: NonNullable<Json>
          id?: string
          is_active?: boolean
          is_published?: boolean
          meta_event_currency?: string | null
          meta_event_name?: string | null
          meta_event_value?: number | null
          notification_email?: string | null
          owner_alert?: NonNullable<Json>
          pipeline_id?: string | null
          pixel_config?: NonNullable<Json>
          post_submit?: NonNullable<Json>
          settings?: NonNullable<Json>
          slug: string
          stage_id?: string | null
          style?: NonNullable<Json>
          title: string
          updated_at?: string
          user_id?: string
          webhook_url?: string | null
          whatsapp_auto_delay_seconds?: number
          whatsapp_auto_message?: string | null
          whatsapp_auto_send?: boolean
          whatsapp_message?: string | null
          whatsapp_redirect?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          fields?: NonNullable<Json>
          id?: string
          is_active?: boolean
          is_published?: boolean
          meta_event_currency?: string | null
          meta_event_name?: string | null
          meta_event_value?: number | null
          notification_email?: string | null
          owner_alert?: NonNullable<Json>
          pipeline_id?: string | null
          pixel_config?: NonNullable<Json>
          post_submit?: NonNullable<Json>
          settings?: NonNullable<Json>
          slug?: string
          stage_id?: string | null
          style?: NonNullable<Json>
          title?: string
          updated_at?: string
          user_id?: string
          webhook_url?: string | null
          whatsapp_auto_delay_seconds?: number
          whatsapp_auto_message?: string | null
          whatsapp_auto_send?: boolean
          whatsapp_message?: string | null
          whatsapp_redirect?: string | null
        }
        Relationships: []
      }
      funnel_events: {
        Row: {
          created_at: string
          event_type: string
          fbclid: string | null
          gclid: string | null
          id: string
          landing_url: string | null
          meta: NonNullable<Json>
          referrer: string | null
          session_id: string
          source_id: string
          source_type: string
          step_index: number | null
          step_label: string | null
          ttclid: string | null
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          event_type: string
          fbclid?: string | null
          gclid?: string | null
          id?: string
          landing_url?: string | null
          meta?: NonNullable<Json>
          referrer?: string | null
          session_id: string
          source_id: string
          source_type: string
          step_index?: number | null
          step_label?: string | null
          ttclid?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          created_at?: string
          event_type?: string
          fbclid?: string | null
          gclid?: string | null
          id?: string
          landing_url?: string | null
          meta?: NonNullable<Json>
          referrer?: string | null
          session_id?: string
          source_id?: string
          source_type?: string
          step_index?: number | null
          step_label?: string | null
          ttclid?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: []
      }
      imported_contacts: {
        Row: {
          created_at: string
          email: string | null
          id: string
          lead_id: string | null
          list_id: string
          metadata: NonNullable<Json>
          name: string | null
          phone: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          email?: string | null
          id?: string
          lead_id?: string | null
          list_id: string
          metadata?: NonNullable<Json>
          name?: string | null
          phone?: string | null
          status?: string
          user_id?: string
        }
        Update: {
          created_at?: string
          email?: string | null
          id?: string
          lead_id?: string | null
          list_id?: string
          metadata?: NonNullable<Json>
          name?: string | null
          phone?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      imported_lists: {
        Row: {
          created_at: string
          id: string
          list_type: string
          name: string
          tag: string | null
          total_contacts: number
          total_converted: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          list_type?: string
          name: string
          tag?: string | null
          total_contacts?: number
          total_converted?: number
          user_id?: string
        }
        Update: {
          created_at?: string
          id?: string
          list_type?: string
          name?: string
          tag?: string | null
          total_contacts?: number
          total_converted?: number
          user_id?: string
        }
        Relationships: []
      }
      job_dead_letter: {
        Row: {
          attempts: number | null
          failed_at: string
          id: string
          kind: string
          last_error: string | null
          original_job_id: string | null
          payload: Json | null
          reason: string | null
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number | null
          failed_at?: string
          id?: string
          kind: string
          last_error?: string | null
          original_job_id?: string | null
          payload?: Json | null
          reason?: string | null
          tenant_id?: string | null
        }
        Update: {
          attempts?: number | null
          failed_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          original_job_id?: string | null
          payload?: Json | null
          reason?: string | null
          tenant_id?: string | null
        }
        Relationships: []
      }
      job_queue: {
        Row: {
          attempts: number
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          payload: NonNullable<Json>
          priority: number
          run_at: string
          status: string
          tenant_id: string | null
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          id?: string
          kind: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          payload?: NonNullable<Json>
          priority?: number
          run_at?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Update: {
          attempts?: number
          created_at?: string
          id?: string
          kind?: string
          last_error?: string | null
          locked_at?: string | null
          locked_by?: string | null
          max_attempts?: number
          payload?: NonNullable<Json>
          priority?: number
          run_at?: string
          status?: string
          tenant_id?: string | null
          updated_at?: string
        }
        Relationships: []
      }
      lead_tags: {
        Row: {
          color: string
          created_at: string
          emoji: string | null
          id: string
          is_active: boolean
          name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          emoji?: string | null
          id?: string
          is_active?: boolean
          name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          emoji?: string | null
          id?: string
          is_active?: boolean
          name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      leads: {
        Row: {
          archived: boolean
          click_id: string | null
          company: string | null
          contract_months: number | null
          created_at: string
          email: string | null
          facebook: string | null
          fbc: string | null
          fbp: string | null
          id: string
          instagram: string | null
          ip_address: string | null
          landing_url: string | null
          linkedin: string | null
          meta_adset: string | null
          meta_campaign: string | null
          meta_creative: string | null
          monthly_value: number | null
          name: string
          notes: string | null
          phone: string | null
          pipeline_id: string | null
          position: number
          priority: string | null
          probability: number | null
          referrer: string | null
          referring_url: string | null
          revenue_type: string | null
          source: string | null
          source_form_id: string | null
          source_quiz_id: string | null
          stage_id: string | null
          status: string
          tags: string[] | null
          ttclid: string | null
          updated_at: string
          urgency: string | null
          user_agent: string | null
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
          value: number | null
          website: string | null
        }
        ComputedFields: never
        Insert: {
          archived?: boolean
          click_id?: string | null
          company?: string | null
          contract_months?: number | null
          created_at?: string
          email?: string | null
          facebook?: string | null
          fbc?: string | null
          fbp?: string | null
          id?: string
          instagram?: string | null
          ip_address?: string | null
          landing_url?: string | null
          linkedin?: string | null
          meta_adset?: string | null
          meta_campaign?: string | null
          meta_creative?: string | null
          monthly_value?: number | null
          name: string
          notes?: string | null
          phone?: string | null
          pipeline_id?: string | null
          position?: number
          priority?: string | null
          probability?: number | null
          referrer?: string | null
          referring_url?: string | null
          revenue_type?: string | null
          source?: string | null
          source_form_id?: string | null
          source_quiz_id?: string | null
          stage_id?: string | null
          status?: string
          tags?: string[] | null
          ttclid?: string | null
          updated_at?: string
          urgency?: string | null
          user_agent?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          value?: number | null
          website?: string | null
        }
        Update: {
          archived?: boolean
          click_id?: string | null
          company?: string | null
          contract_months?: number | null
          created_at?: string
          email?: string | null
          facebook?: string | null
          fbc?: string | null
          fbp?: string | null
          id?: string
          instagram?: string | null
          ip_address?: string | null
          landing_url?: string | null
          linkedin?: string | null
          meta_adset?: string | null
          meta_campaign?: string | null
          meta_creative?: string | null
          monthly_value?: number | null
          name?: string
          notes?: string | null
          phone?: string | null
          pipeline_id?: string | null
          position?: number
          priority?: string | null
          probability?: number | null
          referrer?: string | null
          referring_url?: string | null
          revenue_type?: string | null
          source?: string | null
          source_form_id?: string | null
          source_quiz_id?: string | null
          stage_id?: string | null
          status?: string
          tags?: string[] | null
          ttclid?: string | null
          updated_at?: string
          urgency?: string | null
          user_agent?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
          value?: number | null
          website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "leads_source_form_id_fkey"
            columns: ["source_form_id"]
            isOneToOne: false
            referencedRelation: "forms"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_source_quiz_id_fkey"
            columns: ["source_quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "leads_stage_id_fkey"
            columns: ["stage_id"]
            isOneToOne: false
            referencedRelation: "pipeline_stages"
            referencedColumns: ["id"]
          },
        ]
      }
      llm_usage: {
        Row: {
          agent_id: string | null
          created_at: string
          duration_ms: number | null
          estimated_cost_usd: number
          id: string
          input_tokens: number
          meta: NonNullable<Json>
          model: string
          output_tokens: number
          provider: string
          request_id: string | null
          tenant_id: string | null
          total_tokens: number
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          created_at?: string
          duration_ms?: number | null
          estimated_cost_usd?: number
          id?: string
          input_tokens?: number
          meta?: NonNullable<Json>
          model: string
          output_tokens?: number
          provider: string
          request_id?: string | null
          tenant_id?: string | null
          total_tokens?: number
        }
        Update: {
          agent_id?: string | null
          created_at?: string
          duration_ms?: number | null
          estimated_cost_usd?: number
          id?: string
          input_tokens?: number
          meta?: NonNullable<Json>
          model?: string
          output_tokens?: number
          provider?: string
          request_id?: string | null
          tenant_id?: string | null
          total_tokens?: number
        }
        Relationships: []
      }
      managed_users: {
        Row: {
          ai_credits: number
          created_at: string
          created_by: string | null
          credits_balance: number
          credits_monthly: number
          email: string
          full_name: string | null
          id: string
          is_active: boolean
          max_whatsapp_instances: number
          permissions: NonNullable<Json>
          plan: string
          tier: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          ai_credits?: number
          created_at?: string
          created_by?: string | null
          credits_balance?: number
          credits_monthly?: number
          email: string
          full_name?: string | null
          id?: string
          is_active?: boolean
          max_whatsapp_instances?: number
          permissions?: NonNullable<Json>
          plan?: string
          tier?: string
          user_id?: string | null
        }
        Update: {
          ai_credits?: number
          created_at?: string
          created_by?: string | null
          credits_balance?: number
          credits_monthly?: number
          email?: string
          full_name?: string | null
          id?: string
          is_active?: boolean
          max_whatsapp_instances?: number
          permissions?: NonNullable<Json>
          plan?: string
          tier?: string
          user_id?: string | null
        }
        Relationships: []
      }
      member_access: {
        Row: {
          created_at: string
          customer_email: string | null
          customer_name: string | null
          customer_phone: string | null
          id: string
          order_id: string | null
          product_id: string
          sent_at: string | null
          token: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          order_id?: string | null
          product_id: string
          sent_at?: string | null
          token?: string
          user_id: string
        }
        Update: {
          created_at?: string
          customer_email?: string | null
          customer_name?: string | null
          customer_phone?: string | null
          id?: string
          order_id?: string | null
          product_id?: string
          sent_at?: string | null
          token?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_access_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_services"
            referencedColumns: ["id"]
          },
        ]
      }
      member_lessons: {
        Row: {
          content_type: string
          created_at: string
          description: string | null
          file_url: string | null
          id: string
          module_id: string | null
          position: number
          product_id: string
          title: string
          user_id: string
          video_url: string | null
        }
        ComputedFields: never
        Insert: {
          content_type?: string
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          module_id?: string | null
          position?: number
          product_id: string
          title: string
          user_id: string
          video_url?: string | null
        }
        Update: {
          content_type?: string
          created_at?: string
          description?: string | null
          file_url?: string | null
          id?: string
          module_id?: string | null
          position?: number
          product_id?: string
          title?: string
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "member_lessons_module_id_fkey"
            columns: ["module_id"]
            isOneToOne: false
            referencedRelation: "member_modules"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "member_lessons_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_services"
            referencedColumns: ["id"]
          },
        ]
      }
      member_login_codes: {
        Row: {
          attempts: number
          code_hash: string
          created_at: string
          email: string
          expires_at: string
          id: string
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          code_hash: string
          created_at?: string
          email: string
          expires_at: string
          id?: string
        }
        Update: {
          attempts?: number
          code_hash?: string
          created_at?: string
          email?: string
          expires_at?: string
          id?: string
        }
        Relationships: []
      }
      member_modules: {
        Row: {
          cover_url: string | null
          created_at: string
          id: string
          position: number
          product_id: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          cover_url?: string | null
          created_at?: string
          id?: string
          position?: number
          product_id: string
          title: string
          user_id: string
        }
        Update: {
          cover_url?: string | null
          created_at?: string
          id?: string
          position?: number
          product_id?: string
          title?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "member_modules_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_services"
            referencedColumns: ["id"]
          },
        ]
      }
      message_debounce_queue: {
        Row: {
          agent_id: string | null
          attempts: number
          buffered_messages: NonNullable<Json>
          client_id: string
          created_at: string
          id: string
          last_error: string | null
          process_after: string
          status: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          attempts?: number
          buffered_messages?: NonNullable<Json>
          client_id: string
          created_at?: string
          id?: string
          last_error?: string | null
          process_after: string
          status?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          agent_id?: string | null
          attempts?: number
          buffered_messages?: NonNullable<Json>
          client_id?: string
          created_at?: string
          id?: string
          last_error?: string | null
          process_after?: string
          status?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      messages: {
        Row: {
          agent_id: string | null
          campaign_id: string | null
          channel: string
          client_id: string | null
          content: string | null
          created_at: string
          direction: string
          external_message_id: string | null
          id: string
          is_internal_note: boolean
          is_read: boolean
          lead_id: string | null
          media_type: string | null
          media_url: string | null
          metadata: Json | null
          sender_name: string | null
          sender_phone: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          campaign_id?: string | null
          channel?: string
          client_id?: string | null
          content?: string | null
          created_at?: string
          direction?: string
          external_message_id?: string | null
          id?: string
          is_internal_note?: boolean
          is_read?: boolean
          lead_id?: string | null
          media_type?: string | null
          media_url?: string | null
          metadata?: Json | null
          sender_name?: string | null
          sender_phone?: string | null
          status?: string
          user_id: string
        }
        Update: {
          agent_id?: string | null
          campaign_id?: string | null
          channel?: string
          client_id?: string | null
          content?: string | null
          created_at?: string
          direction?: string
          external_message_id?: string | null
          id?: string
          is_internal_note?: boolean
          is_read?: boolean
          lead_id?: string | null
          media_type?: string | null
          media_url?: string | null
          metadata?: Json | null
          sender_name?: string | null
          sender_phone?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      meta_ads_configs: {
        Row: {
          access_token: string | null
          ad_account_id: string | null
          capi_access_token: string | null
          capi_enabled: boolean
          created_at: string
          id: string
          is_active: boolean
          last_sync_error: string | null
          last_sync_status: string | null
          last_synced_at: string | null
          pixel_enabled: boolean
          pixel_id: string | null
          test_event_code: string | null
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          access_token?: string | null
          ad_account_id?: string | null
          capi_access_token?: string | null
          capi_enabled?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_sync_error?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          pixel_enabled?: boolean
          pixel_id?: string | null
          test_event_code?: string | null
          updated_at?: string
          user_id: string
        }
        Update: {
          access_token?: string | null
          ad_account_id?: string | null
          capi_access_token?: string | null
          capi_enabled?: boolean
          created_at?: string
          id?: string
          is_active?: boolean
          last_sync_error?: string | null
          last_sync_status?: string | null
          last_synced_at?: string | null
          pixel_enabled?: boolean
          pixel_id?: string | null
          test_event_code?: string | null
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      meta_event_log: {
        Row: {
          created_at: string
          error: string | null
          event_id: string | null
          event_name: string
          http_status: number | null
          id: string
          is_test: boolean
          lead_id: string | null
          payload: Json | null
          pixel_id: string | null
          response: Json | null
          source_id: string | null
          source_type: string | null
          stage_id: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_name: string
          http_status?: number | null
          id?: string
          is_test?: boolean
          lead_id?: string | null
          payload?: Json | null
          pixel_id?: string | null
          response?: Json | null
          source_id?: string | null
          source_type?: string | null
          stage_id?: string | null
          status?: string
          user_id: string
        }
        Update: {
          created_at?: string
          error?: string | null
          event_id?: string | null
          event_name?: string
          http_status?: number | null
          id?: string
          is_test?: boolean
          lead_id?: string | null
          payload?: Json | null
          pixel_id?: string | null
          response?: Json | null
          source_id?: string | null
          source_type?: string | null
          stage_id?: string | null
          status?: string
          user_id?: string
        }
        Relationships: []
      }
      model_credit_costs: {
        Row: {
          created_at: string
          credits_per_message: number
          id: string
          is_active: boolean
          label: string
          model: string
          notes: string | null
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          credits_per_message?: number
          id?: string
          is_active?: boolean
          label: string
          model: string
          notes?: string | null
          provider: string
          updated_at?: string
        }
        Update: {
          created_at?: string
          credits_per_message?: number
          id?: string
          is_active?: boolean
          label?: string
          model?: string
          notes?: string | null
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      notifications: {
        Row: {
          created_at: string
          id: string
          is_read: boolean
          message: string | null
          metadata: Json | null
          related_id: string | null
          title: string
          type: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          metadata?: Json | null
          related_id?: string | null
          title: string
          type?: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          is_read?: boolean
          message?: string | null
          metadata?: Json | null
          related_id?: string | null
          title?: string
          type?: string
          user_id?: string
        }
        Relationships: []
      }
      orders: {
        Row: {
          checkout_id: string
          coupon_code: string | null
          created_at: string
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          discount_amount: number
          id: string
          items: NonNullable<Json>
          lead_id: string | null
          notes: string | null
          status: string
          total: number
        }
        ComputedFields: never
        Insert: {
          checkout_id: string
          coupon_code?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          discount_amount?: number
          id?: string
          items?: NonNullable<Json>
          lead_id?: string | null
          notes?: string | null
          status?: string
          total?: number
        }
        Update: {
          checkout_id?: string
          coupon_code?: string | null
          created_at?: string
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          discount_amount?: number
          id?: string
          items?: NonNullable<Json>
          lead_id?: string | null
          notes?: string | null
          status?: string
          total?: number
        }
        Relationships: [
          {
            foreignKeyName: "orders_checkout_id_fkey"
            columns: ["checkout_id"]
            isOneToOne: false
            referencedRelation: "checkouts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "orders_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
        ]
      }
      pipeline_stages: {
        Row: {
          capi_currency: string
          capi_event_active: boolean
          capi_event_name: string | null
          capi_event_value: number | null
          color: string | null
          created_at: string
          id: string
          name: string
          pipeline_id: string | null
          position: number
          send_advanced_emq: boolean
          user_id: string
        }
        ComputedFields: never
        Insert: {
          capi_currency?: string
          capi_event_active?: boolean
          capi_event_name?: string | null
          capi_event_value?: number | null
          color?: string | null
          created_at?: string
          id?: string
          name: string
          pipeline_id?: string | null
          position?: number
          send_advanced_emq?: boolean
          user_id: string
        }
        Update: {
          capi_currency?: string
          capi_event_active?: boolean
          capi_event_name?: string | null
          capi_event_value?: number | null
          color?: string | null
          created_at?: string
          id?: string
          name?: string
          pipeline_id?: string | null
          position?: number
          send_advanced_emq?: boolean
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "pipeline_stages_pipeline_id_fkey"
            columns: ["pipeline_id"]
            isOneToOne: false
            referencedRelation: "pipelines"
            referencedColumns: ["id"]
          },
        ]
      }
      pipelines: {
        Row: {
          created_at: string
          id: string
          meta_access_token: string | null
          meta_pixel_id: string | null
          meta_test_event_code: string | null
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          meta_access_token?: string | null
          meta_pixel_id?: string | null
          meta_test_event_code?: string | null
          name: string
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          meta_access_token?: string | null
          meta_pixel_id?: string | null
          meta_test_event_code?: string | null
          name?: string
          user_id?: string
        }
        Relationships: []
      }
      platform_alerts: {
        Row: {
          category: string
          created_at: string
          id: string
          level: string
          message: string | null
          metadata: NonNullable<Json>
          resolved: boolean
          resolved_at: string | null
          title: string
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          category: string
          created_at?: string
          id?: string
          level?: string
          message?: string | null
          metadata?: NonNullable<Json>
          resolved?: boolean
          resolved_at?: string | null
          title: string
          user_id?: string | null
        }
        Update: {
          category?: string
          created_at?: string
          id?: string
          level?: string
          message?: string | null
          metadata?: NonNullable<Json>
          resolved?: boolean
          resolved_at?: string | null
          title?: string
          user_id?: string | null
        }
        Relationships: []
      }
      processed_messages: {
        Row: {
          message_id: string
          processed_at: string
          provider: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          message_id: string
          processed_at?: string
          provider: string
          tenant_id?: string | null
        }
        Update: {
          message_id?: string
          processed_at?: string
          provider?: string
          tenant_id?: string | null
        }
        Relationships: []
      }
      products_services: {
        Row: {
          ad_identifiers: string[] | null
          ad_source: string | null
          agent_id: string | null
          barcode: string | null
          benefits: string | null
          brand: string | null
          categories: string[] | null
          category: string | null
          cfop: string | null
          conditions: string | null
          cost_price: number | null
          created_at: string
          csosn: string | null
          cst: string | null
          delivery_type: string
          description: string | null
          differentials: string | null
          external_links: Json | null
          features: string | null
          fiscal_origin: string | null
          id: string
          images: string[] | null
          is_active: boolean
          item_type: string
          keywords: string[] | null
          low_stock_threshold: number
          members_external_url: string | null
          metadata: Json | null
          name: string
          ncm: string | null
          niche: string | null
          notes: string | null
          price: number | null
          price_label: string | null
          segment: string | null
          show_in_catalog: boolean
          sku: string | null
          stock_qty: number
          unit: string
          updated_at: string
          user_id: string
          warranties: string | null
          wholesale_min_qty: number | null
          wholesale_price: number | null
        }
        ComputedFields: never
        Insert: {
          ad_identifiers?: string[] | null
          ad_source?: string | null
          agent_id?: string | null
          barcode?: string | null
          benefits?: string | null
          brand?: string | null
          categories?: string[] | null
          category?: string | null
          cfop?: string | null
          conditions?: string | null
          cost_price?: number | null
          created_at?: string
          csosn?: string | null
          cst?: string | null
          delivery_type?: string
          description?: string | null
          differentials?: string | null
          external_links?: Json | null
          features?: string | null
          fiscal_origin?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          item_type?: string
          keywords?: string[] | null
          low_stock_threshold?: number
          members_external_url?: string | null
          metadata?: Json | null
          name: string
          ncm?: string | null
          niche?: string | null
          notes?: string | null
          price?: number | null
          price_label?: string | null
          segment?: string | null
          show_in_catalog?: boolean
          sku?: string | null
          stock_qty?: number
          unit?: string
          updated_at?: string
          user_id: string
          warranties?: string | null
          wholesale_min_qty?: number | null
          wholesale_price?: number | null
        }
        Update: {
          ad_identifiers?: string[] | null
          ad_source?: string | null
          agent_id?: string | null
          barcode?: string | null
          benefits?: string | null
          brand?: string | null
          categories?: string[] | null
          category?: string | null
          cfop?: string | null
          conditions?: string | null
          cost_price?: number | null
          created_at?: string
          csosn?: string | null
          cst?: string | null
          delivery_type?: string
          description?: string | null
          differentials?: string | null
          external_links?: Json | null
          features?: string | null
          fiscal_origin?: string | null
          id?: string
          images?: string[] | null
          is_active?: boolean
          item_type?: string
          keywords?: string[] | null
          low_stock_threshold?: number
          members_external_url?: string | null
          metadata?: Json | null
          name?: string
          ncm?: string | null
          niche?: string | null
          notes?: string | null
          price?: number | null
          price_label?: string | null
          segment?: string | null
          show_in_catalog?: boolean
          sku?: string | null
          stock_qty?: number
          unit?: string
          updated_at?: string
          user_id?: string
          warranties?: string | null
          wholesale_min_qty?: number | null
          wholesale_price?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "products_services_agent_id_fkey"
            columns: ["agent_id"]
            isOneToOne: false
            referencedRelation: "ai_agents"
            referencedColumns: ["id"]
          },
        ]
      }
      profiles: {
        Row: {
          avatar_url: string | null
          created_at: string
          credits_balance: number
          credits_monthly: number
          credits_used: number
          full_name: string | null
          id: string
          plan: string
          plan_renewed_at: string
          team_seats: number
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          avatar_url?: string | null
          created_at?: string
          credits_balance?: number
          credits_monthly?: number
          credits_used?: number
          full_name?: string | null
          id?: string
          plan?: string
          plan_renewed_at?: string
          team_seats?: number
          updated_at?: string
          user_id: string
        }
        Update: {
          avatar_url?: string | null
          created_at?: string
          credits_balance?: number
          credits_monthly?: number
          credits_used?: number
          full_name?: string | null
          id?: string
          plan?: string
          plan_renewed_at?: string
          team_seats?: number
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      prospecting_campaigns: {
        Row: {
          agent_id: string | null
          audience_limit: number | null
          audience_mode: string
          business_hours: Json | null
          channel: string
          created_at: string
          daily_limit: number | null
          delay_max_seconds: number | null
          delay_min_seconds: number | null
          description: string | null
          flow_id: string | null
          follow_up_delay_hours: number | null
          follow_up_enabled: boolean | null
          id: string
          max_follow_ups: number | null
          media_name: string | null
          media_type: string | null
          media_url: string | null
          message_template: string | null
          name: string
          next_send_at: string | null
          pipeline_id: string | null
          post_send_action: string
          post_send_pipeline_id: string | null
          post_send_stage_id: string | null
          source_pipelines: NonNullable<Json>
          stage_id: string | null
          status: string
          target_pipeline_id: string | null
          target_stage_id: string | null
          total_converted: number | null
          total_replied: number | null
          total_sent: number | null
          trigger_type: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          agent_id?: string | null
          audience_limit?: number | null
          audience_mode?: string
          business_hours?: Json | null
          channel?: string
          created_at?: string
          daily_limit?: number | null
          delay_max_seconds?: number | null
          delay_min_seconds?: number | null
          description?: string | null
          flow_id?: string | null
          follow_up_delay_hours?: number | null
          follow_up_enabled?: boolean | null
          id?: string
          max_follow_ups?: number | null
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          message_template?: string | null
          name: string
          next_send_at?: string | null
          pipeline_id?: string | null
          post_send_action?: string
          post_send_pipeline_id?: string | null
          post_send_stage_id?: string | null
          source_pipelines?: NonNullable<Json>
          stage_id?: string | null
          status?: string
          target_pipeline_id?: string | null
          target_stage_id?: string | null
          total_converted?: number | null
          total_replied?: number | null
          total_sent?: number | null
          trigger_type?: string
          updated_at?: string
          user_id?: string
        }
        Update: {
          agent_id?: string | null
          audience_limit?: number | null
          audience_mode?: string
          business_hours?: Json | null
          channel?: string
          created_at?: string
          daily_limit?: number | null
          delay_max_seconds?: number | null
          delay_min_seconds?: number | null
          description?: string | null
          flow_id?: string | null
          follow_up_delay_hours?: number | null
          follow_up_enabled?: boolean | null
          id?: string
          max_follow_ups?: number | null
          media_name?: string | null
          media_type?: string | null
          media_url?: string | null
          message_template?: string | null
          name?: string
          next_send_at?: string | null
          pipeline_id?: string | null
          post_send_action?: string
          post_send_pipeline_id?: string | null
          post_send_stage_id?: string | null
          source_pipelines?: NonNullable<Json>
          stage_id?: string | null
          status?: string
          target_pipeline_id?: string | null
          target_stage_id?: string | null
          total_converted?: number | null
          total_replied?: number | null
          total_sent?: number | null
          trigger_type?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      provider_circuit_state: {
        Row: {
          consecutive_failures: number
          last_error: string | null
          model: string
          next_retry_at: string | null
          opened_at: string | null
          provider: string
          state: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          consecutive_failures?: number
          last_error?: string | null
          model?: string
          next_retry_at?: string | null
          opened_at?: string | null
          provider: string
          state?: string
          updated_at?: string
        }
        Update: {
          consecutive_failures?: number
          last_error?: string | null
          model?: string
          next_retry_at?: string | null
          opened_at?: string | null
          provider?: string
          state?: string
          updated_at?: string
        }
        Relationships: []
      }
      provider_pricing: {
        Row: {
          input_per_1k: number
          model: string
          output_per_1k: number
          provider: string
          updated_at: string
        }
        ComputedFields: never
        Insert: {
          input_per_1k?: number
          model: string
          output_per_1k?: number
          provider: string
          updated_at?: string
        }
        Update: {
          input_per_1k?: number
          model?: string
          output_per_1k?: number
          provider?: string
          updated_at?: string
        }
        Relationships: []
      }
      quick_replies: {
        Row: {
          content: string
          created_at: string
          id: string
          shortcut: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          shortcut: string
          user_id?: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          shortcut?: string
          user_id?: string
        }
        Relationships: []
      }
      quiz_kanban_columns: {
        Row: {
          color: string
          created_at: string
          id: string
          name: string
          position: number
          quiz_id: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          color?: string
          created_at?: string
          id?: string
          name: string
          position?: number
          quiz_id: string
          updated_at?: string
          user_id: string
        }
        Update: {
          color?: string
          created_at?: string
          id?: string
          name?: string
          position?: number
          quiz_id?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "quiz_kanban_columns_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_responses: {
        Row: {
          completed_at: string
          id: string
          lead_id: string | null
          quiz_id: string
          responses: NonNullable<Json>
        }
        ComputedFields: never
        Insert: {
          completed_at?: string
          id?: string
          lead_id?: string | null
          quiz_id: string
          responses?: NonNullable<Json>
        }
        Update: {
          completed_at?: string
          id?: string
          lead_id?: string | null
          quiz_id?: string
          responses?: NonNullable<Json>
        }
        Relationships: [
          {
            foreignKeyName: "quiz_responses_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_responses_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quiz_submissions: {
        Row: {
          created_at: string
          device_type: string | null
          id: string
          ip_address: string | null
          landing_url: string | null
          lead_id: string | null
          payload: NonNullable<Json>
          quiz_id: string
          referrer: string | null
          result_label: string | null
          score: number | null
          submitted_at: string
          user_agent: string | null
          user_id: string
          utm_campaign: string | null
          utm_content: string | null
          utm_medium: string | null
          utm_source: string | null
          utm_term: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          quiz_id: string
          referrer?: string | null
          result_label?: string | null
          score?: number | null
          submitted_at?: string
          user_agent?: string | null
          user_id: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Update: {
          created_at?: string
          device_type?: string | null
          id?: string
          ip_address?: string | null
          landing_url?: string | null
          lead_id?: string | null
          payload?: NonNullable<Json>
          quiz_id?: string
          referrer?: string | null
          result_label?: string | null
          score?: number | null
          submitted_at?: string
          user_agent?: string | null
          user_id?: string
          utm_campaign?: string | null
          utm_content?: string | null
          utm_medium?: string | null
          utm_source?: string | null
          utm_term?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "quiz_submissions_lead_id_fkey"
            columns: ["lead_id"]
            isOneToOne: false
            referencedRelation: "leads"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "quiz_submissions_quiz_id_fkey"
            columns: ["quiz_id"]
            isOneToOne: false
            referencedRelation: "quizzes"
            referencedColumns: ["id"]
          },
        ]
      }
      quizzes: {
        Row: {
          created_at: string
          description: string | null
          id: string
          is_active: boolean
          is_published: boolean | null
          meta_event_currency: string | null
          meta_event_name: string | null
          meta_event_value: number | null
          owner_alert: NonNullable<Json>
          pipeline_id: string | null
          pixel_config: NonNullable<Json>
          post_submit: NonNullable<Json>
          questions: NonNullable<Json>
          settings: Json | null
          slug: string
          stage_id: string | null
          style: Json | null
          title: string
          user_id: string
          whatsapp_auto_delay_seconds: number
          whatsapp_auto_message: string | null
          whatsapp_auto_send: boolean
          whatsapp_message: string | null
          whatsapp_redirect: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean | null
          meta_event_currency?: string | null
          meta_event_name?: string | null
          meta_event_value?: number | null
          owner_alert?: NonNullable<Json>
          pipeline_id?: string | null
          pixel_config?: NonNullable<Json>
          post_submit?: NonNullable<Json>
          questions?: NonNullable<Json>
          settings?: Json | null
          slug: string
          stage_id?: string | null
          style?: Json | null
          title: string
          user_id?: string
          whatsapp_auto_delay_seconds?: number
          whatsapp_auto_message?: string | null
          whatsapp_auto_send?: boolean
          whatsapp_message?: string | null
          whatsapp_redirect?: string | null
        }
        Update: {
          created_at?: string
          description?: string | null
          id?: string
          is_active?: boolean
          is_published?: boolean | null
          meta_event_currency?: string | null
          meta_event_name?: string | null
          meta_event_value?: number | null
          owner_alert?: NonNullable<Json>
          pipeline_id?: string | null
          pixel_config?: NonNullable<Json>
          post_submit?: NonNullable<Json>
          questions?: NonNullable<Json>
          settings?: Json | null
          slug?: string
          stage_id?: string | null
          style?: Json | null
          title?: string
          user_id?: string
          whatsapp_auto_delay_seconds?: number
          whatsapp_auto_message?: string | null
          whatsapp_auto_send?: boolean
          whatsapp_message?: string | null
          whatsapp_redirect?: string | null
        }
        Relationships: []
      }
      rate_limit_buckets: {
        Row: {
          count: number
          scope: string
          tenant_id: string
          window_start: string
        }
        ComputedFields: never
        Insert: {
          count?: number
          scope: string
          tenant_id: string
          window_start: string
        }
        Update: {
          count?: number
          scope?: string
          tenant_id?: string
          window_start?: string
        }
        Relationships: []
      }
      schedules: {
        Row: {
          allow_cancellation: boolean
          available_days: NonNullable<Json>
          available_hours: NonNullable<Json>
          blocked_dates: NonNullable<Json>
          buffer_minutes: number
          created_at: string
          description: string | null
          duration: number
          id: string
          is_active: boolean
          is_published: boolean
          pipeline_id: string | null
          reminder_enabled: boolean
          reminder_message: string | null
          reminder_minutes_before: number
          slug: string
          stage_id: string | null
          style: NonNullable<Json>
          timezone: string
          title: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          allow_cancellation?: boolean
          available_days?: NonNullable<Json>
          available_hours?: NonNullable<Json>
          blocked_dates?: NonNullable<Json>
          buffer_minutes?: number
          created_at?: string
          description?: string | null
          duration?: number
          id?: string
          is_active?: boolean
          is_published?: boolean
          pipeline_id?: string | null
          reminder_enabled?: boolean
          reminder_message?: string | null
          reminder_minutes_before?: number
          slug: string
          stage_id?: string | null
          style?: NonNullable<Json>
          timezone?: string
          title: string
          user_id?: string
        }
        Update: {
          allow_cancellation?: boolean
          available_days?: NonNullable<Json>
          available_hours?: NonNullable<Json>
          blocked_dates?: NonNullable<Json>
          buffer_minutes?: number
          created_at?: string
          description?: string | null
          duration?: number
          id?: string
          is_active?: boolean
          is_published?: boolean
          pipeline_id?: string | null
          reminder_enabled?: boolean
          reminder_message?: string | null
          reminder_minutes_before?: number
          slug?: string
          stage_id?: string | null
          style?: NonNullable<Json>
          timezone?: string
          title?: string
          user_id?: string
        }
        Relationships: []
      }
      stage_triggers: {
        Row: {
          action_config: NonNullable<Json>
          action_type: string
          created_at: string
          id: string
          is_active: boolean
          stage_id: string
          trigger_event: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_config?: NonNullable<Json>
          action_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          stage_id: string
          trigger_event?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_config?: NonNullable<Json>
          action_type?: string
          created_at?: string
          id?: string
          is_active?: boolean
          stage_id?: string
          trigger_event?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      stock_movements: {
        Row: {
          balance_after: number | null
          created_at: string
          delta: number
          id: string
          movement_type: string
          note: string | null
          order_id: string | null
          product_id: string
          reason: string
          unit_cost: number | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          balance_after?: number | null
          created_at?: string
          delta: number
          id?: string
          movement_type?: string
          note?: string | null
          order_id?: string | null
          product_id: string
          reason?: string
          unit_cost?: number | null
          user_id: string
        }
        Update: {
          balance_after?: number | null
          created_at?: string
          delta?: number
          id?: string
          movement_type?: string
          note?: string | null
          order_id?: string | null
          product_id?: string
          reason?: string
          unit_cost?: number | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "stock_movements_product_id_fkey"
            columns: ["product_id"]
            isOneToOne: false
            referencedRelation: "products_services"
            referencedColumns: ["id"]
          },
        ]
      }
      store_abandoned_carts: {
        Row: {
          consent_at: string
          created_at: string
          customer_name: string
          id: string
          items: NonNullable<Json>
          last_activity_at: string
          last_error: string | null
          phone: string
          recovered_order_id: string | null
          sent_at: string | null
          status: string
          token: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          consent_at: string
          created_at?: string
          customer_name?: string
          id?: string
          items?: NonNullable<Json>
          last_activity_at?: string
          last_error?: string | null
          phone: string
          recovered_order_id?: string | null
          sent_at?: string | null
          status?: string
          token: string
          total?: number
          user_id: string
        }
        Update: {
          consent_at?: string
          created_at?: string
          customer_name?: string
          id?: string
          items?: NonNullable<Json>
          last_activity_at?: string
          last_error?: string | null
          phone?: string
          recovered_order_id?: string | null
          sent_at?: string | null
          status?: string
          token?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_abandoned_carts_recovered_order_id_fkey"
            columns: ["recovered_order_id"]
            isOneToOne: false
            referencedRelation: "store_orders"
            referencedColumns: ["id"]
          },
        ]
      }
      store_automation_locks: {
        Row: {
          locked_until: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          locked_until?: string
          user_id: string
        }
        Update: {
          locked_until?: string
          user_id?: string
        }
        Relationships: []
      }
      store_cash_sessions: {
        Row: {
          closed_at: string | null
          counted_amount: number | null
          expected_amount: number | null
          id: string
          notes: string | null
          opened_at: string
          opening_amount: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          closed_at?: string | null
          counted_amount?: number | null
          expected_amount?: number | null
          id?: string
          notes?: string | null
          opened_at?: string
          opening_amount?: number
          user_id: string
        }
        Update: {
          closed_at?: string | null
          counted_amount?: number | null
          expected_amount?: number | null
          id?: string
          notes?: string | null
          opened_at?: string
          opening_amount?: number
          user_id?: string
        }
        Relationships: []
      }
      store_commercial_runs: {
        Row: {
          contact_id: string
          created_at: string
          id: string
          period_key: string
          rule: string
          sent_at: string | null
          status: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          contact_id: string
          created_at?: string
          id?: string
          period_key: string
          rule: string
          sent_at?: string | null
          status?: string
          user_id: string
        }
        Update: {
          contact_id?: string
          created_at?: string
          id?: string
          period_key?: string
          rule?: string
          sent_at?: string | null
          status?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_commercial_runs_contact_id_fkey"
            columns: ["contact_id"]
            isOneToOne: false
            referencedRelation: "store_marketing_contacts"
            referencedColumns: ["id"]
          },
        ]
      }
      store_coupons: {
        Row: {
          code: string
          created_at: string
          discount_type: string
          discount_value: number
          expires_at: string | null
          id: string
          is_active: boolean
          max_uses: number | null
          min_order: number
          used_count: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          code: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order?: number
          used_count?: number
          user_id: string
        }
        Update: {
          code?: string
          created_at?: string
          discount_type?: string
          discount_value?: number
          expires_at?: string | null
          id?: string
          is_active?: boolean
          max_uses?: number | null
          min_order?: number
          used_count?: number
          user_id?: string
        }
        Relationships: []
      }
      store_couriers: {
        Row: {
          created_at: string
          delivery_rate: number
          id: string
          name: string
          phone: string | null
          pix_key: string | null
          plate: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          delivery_rate?: number
          id?: string
          name: string
          phone?: string | null
          pix_key?: string | null
          plate?: string | null
          user_id: string
        }
        Update: {
          created_at?: string
          delivery_rate?: number
          id?: string
          name?: string
          phone?: string | null
          pix_key?: string | null
          plate?: string | null
          user_id?: string
        }
        Relationships: []
      }
      store_financial_entries: {
        Row: {
          amount: number
          created_at: string
          description: string
          id: string
          kind: string
          occurred_at: string
          session_id: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          description: string
          id?: string
          kind: string
          occurred_at?: string
          session_id?: string | null
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          description?: string
          id?: string
          kind?: string
          occurred_at?: string
          session_id?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_financial_entries_session_id_fkey"
            columns: ["session_id"]
            isOneToOne: false
            referencedRelation: "store_cash_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      store_marketing_contacts: {
        Row: {
          birthday: string | null
          consent_at: string | null
          created_at: string
          customer_name: string | null
          id: string
          phone: string
          revoked_at: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          birthday?: string | null
          consent_at?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          phone: string
          revoked_at?: string | null
          user_id: string
        }
        Update: {
          birthday?: string | null
          consent_at?: string | null
          created_at?: string
          customer_name?: string | null
          id?: string
          phone?: string
          revoked_at?: string | null
          user_id?: string
        }
        Relationships: []
      }
      store_orders: {
        Row: {
          address: string | null
          cash_session_id: string | null
          channel: string
          coupon_code: string | null
          created_at: string
          customer_document: string | null
          customer_email: string | null
          customer_name: string
          customer_phone: string | null
          customer_type: string
          delivery_fee: number
          delivery_info: NonNullable<Json>
          discount: number
          fiscal_access_key: string | null
          fiscal_issued_at: string | null
          fiscal_number: string | null
          fiscal_protocol: string | null
          fiscal_qr_url: string | null
          fiscal_series: string | null
          id: string
          items: NonNullable<Json>
          notes: string | null
          order_no: string
          payment_invoice_slug: string | null
          payment_link: string | null
          payment_method: string | null
          payment_receipt_url: string | null
          payment_status: string
          payment_transaction_nsu: string | null
          shipping_method: string | null
          status: string
          status_history: NonNullable<Json>
          subtotal: number
          total: number
          tracking_token: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          cash_session_id?: string | null
          channel?: string
          coupon_code?: string | null
          created_at?: string
          customer_document?: string | null
          customer_email?: string | null
          customer_name: string
          customer_phone?: string | null
          customer_type?: string
          delivery_fee?: number
          delivery_info?: NonNullable<Json>
          discount?: number
          fiscal_access_key?: string | null
          fiscal_issued_at?: string | null
          fiscal_number?: string | null
          fiscal_protocol?: string | null
          fiscal_qr_url?: string | null
          fiscal_series?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          order_no: string
          payment_invoice_slug?: string | null
          payment_link?: string | null
          payment_method?: string | null
          payment_receipt_url?: string | null
          payment_status?: string
          payment_transaction_nsu?: string | null
          shipping_method?: string | null
          status?: string
          status_history?: NonNullable<Json>
          subtotal?: number
          total?: number
          tracking_token?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          address?: string | null
          cash_session_id?: string | null
          channel?: string
          coupon_code?: string | null
          created_at?: string
          customer_document?: string | null
          customer_email?: string | null
          customer_name?: string
          customer_phone?: string | null
          customer_type?: string
          delivery_fee?: number
          delivery_info?: NonNullable<Json>
          discount?: number
          fiscal_access_key?: string | null
          fiscal_issued_at?: string | null
          fiscal_number?: string | null
          fiscal_protocol?: string | null
          fiscal_qr_url?: string | null
          fiscal_series?: string | null
          id?: string
          items?: NonNullable<Json>
          notes?: string | null
          order_no?: string
          payment_invoice_slug?: string | null
          payment_link?: string | null
          payment_method?: string | null
          payment_receipt_url?: string | null
          payment_status?: string
          payment_transaction_nsu?: string | null
          shipping_method?: string | null
          status?: string
          status_history?: NonNullable<Json>
          subtotal?: number
          total?: number
          tracking_token?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_orders_cash_session_id_fkey"
            columns: ["cash_session_id"]
            isOneToOne: false
            referencedRelation: "store_cash_sessions"
            referencedColumns: ["id"]
          },
        ]
      }
      store_payables: {
        Row: {
          amount: number
          created_at: string
          due_date: string | null
          id: string
          paid_at: string | null
          purchase_id: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          amount: number
          created_at?: string
          due_date?: string | null
          id?: string
          paid_at?: string | null
          purchase_id: string
          user_id: string
        }
        Update: {
          amount?: number
          created_at?: string
          due_date?: string | null
          id?: string
          paid_at?: string | null
          purchase_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_payables_purchase_id_fkey"
            columns: ["purchase_id"]
            isOneToOne: true
            referencedRelation: "store_purchases"
            referencedColumns: ["id"]
          },
        ]
      }
      store_purchases: {
        Row: {
          created_at: string
          id: string
          invoice_number: string | null
          items: NonNullable<Json>
          supplier_id: string
          total: number
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          id?: string
          invoice_number?: string | null
          items: NonNullable<Json>
          supplier_id: string
          total: number
          user_id: string
        }
        Update: {
          created_at?: string
          id?: string
          invoice_number?: string | null
          items?: NonNullable<Json>
          supplier_id?: string
          total?: number
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "store_purchases_supplier_id_fkey"
            columns: ["supplier_id"]
            isOneToOne: false
            referencedRelation: "store_suppliers"
            referencedColumns: ["id"]
          },
        ]
      }
      store_push_credentials: {
        Row: {
          dispatch_url: string
          private_key: string
          public_key: string
          singleton: boolean
        }
        ComputedFields: never
        Insert: {
          dispatch_url: string
          private_key: string
          public_key: string
          singleton?: boolean
        }
        Update: {
          dispatch_url?: string
          private_key?: string
          public_key?: string
          singleton?: boolean
        }
        Relationships: []
      }
      store_settings: {
        Row: {
          banner_url: string | null
          created_at: string
          custom_domain: string | null
          delivery_fee: number | null
          id: string
          infinitepay_enabled: boolean
          infinitepay_handle: string | null
          is_published: boolean
          logo_url: string | null
          min_order: number | null
          opening_hours: string | null
          primary_color: string | null
          slug: string
          store_bg_color: string | null
          store_name: string
          store_theme: string
          storefront_config: NonNullable<Json>
          updated_at: string
          user_id: string
          welcome_text: string | null
          whatsapp: string | null
        }
        ComputedFields: never
        Insert: {
          banner_url?: string | null
          created_at?: string
          custom_domain?: string | null
          delivery_fee?: number | null
          id?: string
          infinitepay_enabled?: boolean
          infinitepay_handle?: string | null
          is_published?: boolean
          logo_url?: string | null
          min_order?: number | null
          opening_hours?: string | null
          primary_color?: string | null
          slug: string
          store_bg_color?: string | null
          store_name?: string
          store_theme?: string
          storefront_config?: NonNullable<Json>
          updated_at?: string
          user_id: string
          welcome_text?: string | null
          whatsapp?: string | null
        }
        Update: {
          banner_url?: string | null
          created_at?: string
          custom_domain?: string | null
          delivery_fee?: number | null
          id?: string
          infinitepay_enabled?: boolean
          infinitepay_handle?: string | null
          is_published?: boolean
          logo_url?: string | null
          min_order?: number | null
          opening_hours?: string | null
          primary_color?: string | null
          slug?: string
          store_bg_color?: string | null
          store_name?: string
          store_theme?: string
          storefront_config?: NonNullable<Json>
          updated_at?: string
          user_id?: string
          welcome_text?: string | null
          whatsapp?: string | null
        }
        Relationships: []
      }
      store_suppliers: {
        Row: {
          address: string | null
          created_at: string
          document: string | null
          email: string | null
          id: string
          name: string
          phone: string | null
          user_id: string
        }
        ComputedFields: never
        Insert: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name: string
          phone?: string | null
          user_id: string
        }
        Update: {
          address?: string | null
          created_at?: string
          document?: string | null
          email?: string | null
          id?: string
          name?: string
          phone?: string | null
          user_id?: string
        }
        Relationships: []
      }
      structured_logs: {
        Row: {
          category: string | null
          created_at: string
          id: number
          level: string
          message: string | null
          meta: NonNullable<Json>
          tenant_id: string | null
          trace_id: string | null
        }
        ComputedFields: never
        Insert: {
          category?: string | null
          created_at?: string
          id?: number
          level?: string
          message?: string | null
          meta?: NonNullable<Json>
          tenant_id?: string | null
          trace_id?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string
          id?: number
          level?: string
          message?: string | null
          meta?: NonNullable<Json>
          tenant_id?: string | null
          trace_id?: string | null
        }
        Relationships: []
      }
      tag_triggers: {
        Row: {
          action_config: NonNullable<Json>
          action_type: string
          created_at: string
          event: string
          id: string
          is_active: boolean
          tag_name: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          action_config?: NonNullable<Json>
          action_type: string
          created_at?: string
          event?: string
          id?: string
          is_active?: boolean
          tag_name: string
          updated_at?: string
          user_id: string
        }
        Update: {
          action_config?: NonNullable<Json>
          action_type?: string
          created_at?: string
          event?: string
          id?: string
          is_active?: boolean
          tag_name?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_alerts_config: {
        Row: {
          created_at: string
          events: NonNullable<Json>
          is_enabled: boolean
          phones: NonNullable<Json>
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          events?: NonNullable<Json>
          is_enabled?: boolean
          phones?: NonNullable<Json>
          updated_at?: string
          user_id: string
        }
        Update: {
          created_at?: string
          events?: NonNullable<Json>
          is_enabled?: boolean
          phones?: NonNullable<Json>
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      team_members: {
        Row: {
          created_at: string
          created_by: string | null
          full_name: string | null
          hierarchy: string
          id: string
          is_active: boolean
          member_email: string
          member_user_id: string | null
          owner_user_id: string
          permissions: NonNullable<Json>
          role: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          created_by?: string | null
          full_name?: string | null
          hierarchy?: string
          id?: string
          is_active?: boolean
          member_email: string
          member_user_id?: string | null
          owner_user_id: string
          permissions?: NonNullable<Json>
          role?: string
        }
        Update: {
          created_at?: string
          created_by?: string | null
          full_name?: string | null
          hierarchy?: string
          id?: string
          is_active?: boolean
          member_email?: string
          member_user_id?: string | null
          owner_user_id?: string
          permissions?: NonNullable<Json>
          role?: string
        }
        Relationships: []
      }
      user_api_keys: {
        Row: {
          api_key: string
          created_at: string
          id: string
          is_active: boolean
          is_default: boolean
          label: string | null
          metadata: NonNullable<Json>
          provider: string
          scope: string
          updated_at: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          api_key: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string | null
          metadata?: NonNullable<Json>
          provider: string
          scope?: string
          updated_at?: string
          user_id: string
        }
        Update: {
          api_key?: string
          created_at?: string
          id?: string
          is_active?: boolean
          is_default?: boolean
          label?: string | null
          metadata?: NonNullable<Json>
          provider?: string
          scope?: string
          updated_at?: string
          user_id?: string
        }
        Relationships: []
      }
      user_push_subscriptions: {
        Row: {
          created_at: string
          endpoint: string
          id: string
          subscription: NonNullable<Json>
          user_id: string
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          endpoint: string
          id?: string
          subscription: NonNullable<Json>
          user_id: string
        }
        Update: {
          created_at?: string
          endpoint?: string
          id?: string
          subscription?: NonNullable<Json>
          user_id?: string
        }
        Relationships: []
      }
      user_roles: {
        Row: {
          id: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        ComputedFields: never
        Insert: {
          id?: string
          role: Database["public"]["Enums"]["app_role"]
          user_id: string
        }
        Update: {
          id?: string
          role?: Database["public"]["Enums"]["app_role"]
          user_id?: string
        }
        Relationships: []
      }
      webhook_events: {
        Row: {
          attempts: number
          created_at: string
          error: string | null
          event_id: string | null
          id: string
          payload: NonNullable<Json>
          processed_at: string | null
          provider: string
          status: string
          tenant_id: string | null
        }
        ComputedFields: never
        Insert: {
          attempts?: number
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          payload: NonNullable<Json>
          processed_at?: string | null
          provider: string
          status?: string
          tenant_id?: string | null
        }
        Update: {
          attempts?: number
          created_at?: string
          error?: string | null
          event_id?: string | null
          id?: string
          payload?: NonNullable<Json>
          processed_at?: string | null
          provider?: string
          status?: string
          tenant_id?: string | null
        }
        Relationships: []
      }
      webhook_logs: {
        Row: {
          created_at: string
          direction: string
          error: string | null
          event: string | null
          id: string
          payload: Json | null
          source: string | null
          status_code: number | null
          user_id: string | null
        }
        ComputedFields: never
        Insert: {
          created_at?: string
          direction?: string
          error?: string | null
          event?: string | null
          id?: string
          payload?: Json | null
          source?: string | null
          status_code?: number | null
          user_id?: string | null
        }
        Update: {
          created_at?: string
          direction?: string
          error?: string | null
          event?: string | null
          id?: string
          payload?: Json | null
          source?: string | null
          status_code?: number | null
          user_id?: string | null
        }
        Relationships: []
      }
      whatsapp_configs: {
        Row: {
          ai_auto_reply: boolean
          api_token: string | null
          api_type: string
          auto_create_lead: boolean
          base_url: string | null
          created_at: string
          default_agent_id: string | null
          default_pipeline_id: string | null
          default_stage_id: string | null
          extra_headers: Json | null
          hide_group_messages: boolean
          id: string
          instance_id: string | null
          is_active: boolean
          label: string | null
          updated_at: string
          user_id: string
          webhook_instance_ids: string[]
        }
        ComputedFields: never
        Insert: {
          ai_auto_reply?: boolean
          api_token?: string | null
          api_type?: string
          auto_create_lead?: boolean
          base_url?: string | null
          created_at?: string
          default_agent_id?: string | null
          default_pipeline_id?: string | null
          default_stage_id?: string | null
          extra_headers?: Json | null
          hide_group_messages?: boolean
          id?: string
          instance_id?: string | null
          is_active?: boolean
          label?: string | null
          updated_at?: string
          user_id?: string
          webhook_instance_ids?: string[]
        }
        Update: {
          ai_auto_reply?: boolean
          api_token?: string | null
          api_type?: string
          auto_create_lead?: boolean
          base_url?: string | null
          created_at?: string
          default_agent_id?: string | null
          default_pipeline_id?: string | null
          default_stage_id?: string | null
          extra_headers?: Json | null
          hide_group_messages?: boolean
          id?: string
          instance_id?: string | null
          is_active?: boolean
          label?: string | null
          updated_at?: string
          user_id?: string
          webhook_instance_ids?: string[]
        }
        Relationships: []
      }
      whatsapp_templates: {
        Row: {
          content: string
          created_at: string
          id: string
          name: string
          user_id: string
        }
        ComputedFields: never
        Insert: {
          content: string
          created_at?: string
          id?: string
          name: string
          user_id: string
        }
        Update: {
          content?: string
          created_at?: string
          id?: string
          name?: string
          user_id?: string
        }
        Relationships: []
      }
    }
    Views: {
      [_ in never]: never
    }
    Functions: {
      apply_coupon: { Args: { _coupon_id: string }; Returns: Json }
      apply_lead_score: {
        Args: { _client_id: string; _delta: number; _reason?: string }
        Returns: Json
      }
      apply_stock_inventory: {
        Args: { _items: Json; _note?: string }
        Returns: Json
      }
      approve_credit_request: { Args: { _request_id: string }; Returns: Json }
      authorize_ai_document_a1: {
        Args: {
          p_certificate_id: string
          p_consent: string
          p_content: string
          p_document_id: string
          p_hash: string
          p_ip: string
          p_owner_id: string
          p_user_agent: string
        }
        Returns: undefined
      }
      cancel_appointment: { Args: { _token: string }; Returns: Json }
      check_rate_limit: {
        Args: {
          _limit: number
          _scope: string
          _tenant: string
          _window_seconds?: number
        }
        Returns: boolean
      }
      circuit_record_result: {
        Args: {
          _error?: string
          _model: string
          _ok: boolean
          _provider: string
        }
        Returns: undefined
      }
      circuit_should_skip: {
        Args: { _model?: string; _provider: string }
        Returns: boolean
      }
      claim_jobs: {
        Args: { _limit?: number; _worker: string }
        Returns: {
          attempts: number
          created_at: string
          id: string
          kind: string
          last_error: string | null
          locked_at: string | null
          locked_by: string | null
          max_attempts: number
          payload: NonNullable<Json>
          priority: number
          run_at: string
          status: string
          tenant_id: string | null
          updated_at: string
        }[]
        SetofOptions: {
          from: "*"
          to: "job_queue"
          isOneToOne: false
          isSetofReturn: true
        }
      }
      claim_store_automation: { Args: { p_user: string }; Returns: boolean }
      cleanup_event_tables: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      complete_job: {
        Args: { _error?: string; _id: string; _ok: boolean }
        Returns: undefined
      }
      create_sales_pipeline: { Args: { _name?: string }; Returns: string }
      deduct_credits: {
        Args: {
          _amount: number
          _kind: string
          _metadata?: Json
          _user_id: string
        }
        Returns: boolean
      }
      deduct_credits_by_action: {
        Args: {
          _action: string
          _metadata?: Json
          _quantity?: number
          _user_id: string
        }
        Returns: Json
      }
      dispatch_store_orders: {
        Args: { p_courier: string; p_orders: string[] }
        Returns: number
      }
      enqueue_debounced_message: {
        Args: {
          _agent_id: string
          _client_id: string
          _entry: Json
          _process_after: string
          _user_id: string
        }
        Returns: string
      }
      enqueue_job: {
        Args: {
          _kind: string
          _max_attempts?: number
          _payload?: Json
          _priority?: number
          _run_at?: string
          _tenant?: string
        }
        Returns: string
      }
      ensure_followup_template: { Args: { _user_id: string }; Returns: Json }
      get_credit_cost: {
        Args: { _action: string }
        Returns: {
          credits_per_unit: number
          label: string
        }[]
      }
      has_role: {
        Args: {
          _role: Database["public"]["Enums"]["app_role"]
          _user_id: string
        }
        Returns: boolean
      }
      notify_checkout_owner: {
        Args: {
          _checkout_id: string
          _message: string
          _metadata?: Json
          _title: string
        }
        Returns: undefined
      }
      notify_team_event: {
        Args: { _event: string; _payload: Json; _user_id: string }
        Returns: undefined
      }
      pay_store_purchase: { Args: { p_payable: string }; Returns: undefined }
      platform_health_snapshot: {
        Args: Record<PropertyKey, never>
        Returns: Json
      }
      receive_store_purchase: {
        Args: {
          p_due: string
          p_invoice: string
          p_items: Json
          p_reference: string
          p_supplier: string
        }
        Returns: Json
      }
      record_llm_usage: {
        Args: {
          _agent: string
          _duration_ms?: number
          _in_tok: number
          _meta?: Json
          _model: string
          _out_tok: number
          _provider: string
          _request_id?: string
          _tenant: string
        }
        Returns: string
      }
      redeem_store_coupon: {
        Args: { _code: string; _user: string }
        Returns: boolean
      }
      release_conversation_lock: {
        Args: { _conv: string; _worker: string }
        Returns: undefined
      }
      reopen_ai_document_for_edit: {
        Args: { p_document_id: string }
        Returns: undefined
      }
      resume_expired_handoffs: {
        Args: Record<PropertyKey, never>
        Returns: number
      }
      schedule_handoff_resume: {
        Args: { _client_id: string }
        Returns: undefined
      }
      settle_store_delivery: { Args: { p_order: string }; Returns: undefined }
      store_cash_action: {
        Args: {
          p_action: string
          p_amount?: number
          p_description?: string
          p_kind?: string
        }
        Returns: Json
      }
      sync_super_admin_entitlements: {
        Args: Record<PropertyKey, never>
        Returns: undefined
      }
      try_conversation_lock: {
        Args: {
          _conv: string
          _tenant: string
          _ttl_seconds?: number
          _worker: string
        }
        Returns: boolean
      }
      user_usage_stats: { Args: { _user_id: string }; Returns: Json }
      valid_public_checkout_order: {
        Args: {
          _checkout: string
          _coupon: string
          _discount: number
          _items: Json
          _total: number
        }
        Returns: boolean
      }
      validate_coupon: {
        Args: { _checkout_id: string; _code: string }
        Returns: Json
      }
    }
    Enums: {
      app_role: "super_admin" | "admin" | "user" | "professional" | "basic"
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
    Enums: {
      app_role: ["super_admin", "admin", "user", "professional", "basic"],
    },
  },
} as const

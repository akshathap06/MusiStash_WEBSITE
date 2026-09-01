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
    PostgrestVersion: "12.2.3 (519615d)"
  }
  public: {
    Tables: {
      agentic_email_drafts: {
        Row: {
          artist_id: string | null
          body: string | null
          created_at: string | null
          draft_type: string | null
          id: string
          sent: boolean | null
          sent_at: string | null
          subject: string | null
          updated_at: string | null
        }
        Insert: {
          artist_id?: string | null
          body?: string | null
          created_at?: string | null
          draft_type?: string | null
          id?: string
          sent?: boolean | null
          sent_at?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Update: {
          artist_id?: string | null
          body?: string | null
          created_at?: string | null
          draft_type?: string | null
          id?: string
          sent?: boolean | null
          sent_at?: string | null
          subject?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agentic_email_drafts_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agentic_email_drafts_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      agentic_manager_profiles: {
        Row: {
          artist_id: string | null
          career_stage: string | null
          created_at: string | null
          genre: string | null
          goals: string | null
          id: string
          instagram_handle: string | null
          location: string | null
          twitter_handle: string | null
          updated_at: string | null
          youtube_channel: string | null
        }
        Insert: {
          artist_id?: string | null
          career_stage?: string | null
          created_at?: string | null
          genre?: string | null
          goals?: string | null
          id?: string
          instagram_handle?: string | null
          location?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          youtube_channel?: string | null
        }
        Update: {
          artist_id?: string | null
          career_stage?: string | null
          created_at?: string | null
          genre?: string | null
          goals?: string | null
          id?: string
          instagram_handle?: string | null
          location?: string | null
          twitter_handle?: string | null
          updated_at?: string | null
          youtube_channel?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "agentic_manager_profiles_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "agentic_manager_profiles_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: true
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_comparisons: {
        Row: {
          ai_insights: string[] | null
          artist1_id: string | null
          artist2_id: string | null
          audience_similarity: number | null
          created_at: string | null
          feature_importance: Json | null
          genre_similarity: number | null
          id: string
          overall_similarity: number | null
          popularity_similarity: number | null
          predicted_resonance_score: number | null
          prediction_confidence: number | null
          risk_factors: string[] | null
          success_drivers: string[] | null
        }
        Insert: {
          ai_insights?: string[] | null
          artist1_id?: string | null
          artist2_id?: string | null
          audience_similarity?: number | null
          created_at?: string | null
          feature_importance?: Json | null
          genre_similarity?: number | null
          id?: string
          overall_similarity?: number | null
          popularity_similarity?: number | null
          predicted_resonance_score?: number | null
          prediction_confidence?: number | null
          risk_factors?: string[] | null
          success_drivers?: string[] | null
        }
        Update: {
          ai_insights?: string[] | null
          artist1_id?: string | null
          artist2_id?: string | null
          audience_similarity?: number | null
          created_at?: string | null
          feature_importance?: Json | null
          genre_similarity?: number | null
          id?: string
          overall_similarity?: number | null
          popularity_similarity?: number | null
          predicted_resonance_score?: number | null
          prediction_confidence?: number | null
          risk_factors?: string[] | null
          success_drivers?: string[] | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_comparisons_artist1_id_fkey"
            columns: ["artist1_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_comparisons_artist1_id_fkey"
            columns: ["artist1_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_comparisons_artist2_id_fkey"
            columns: ["artist2_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_comparisons_artist2_id_fkey"
            columns: ["artist2_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_profiles: {
        Row: {
          accent_color: string | null
          approval_notes: string | null
          approved: boolean
          approved_at: string | null
          approved_by: string | null
          artist_id: string | null
          artist_name: string | null
          avg_similarity: number | null
          band_members: string[] | null
          band_type: string | null
          banner_photo: string | null
          banner_photo_url: string | null
          bio: string | null
          biography: string | null
          card_gradient_end: string | null
          card_gradient_middle: string | null
          card_gradient_start: string | null
          career_highlights: string[] | null
          created_at: string | null
          email: string | null
          future_releases: Json | null
          genre: string[] | null
          id: string
          influences: string | null
          instagram_handle: string | null
          is_approved: boolean | null
          is_band: boolean | null
          is_verified: boolean | null
          location: string | null
          monthly_listeners: number | null
          musical_style: string | null
          name: string | null
          primary_artist_name: string | null
          profile_photo: string | null
          profile_photo_url: string | null
          pyaudio_beats_confidence: number | null
          pyaudio_bpm: number | null
          pyaudio_chroma_vector: Json | null
          pyaudio_dissonance: number | null
          pyaudio_key: string | null
          pyaudio_key_confidence: number | null
          pyaudio_mfcc_features: Json | null
          pyaudio_rhythm_clarity: number | null
          pyaudio_scale: string | null
          pyaudio_spectral_centroid: number | null
          pyaudio_spectral_contrast: number | null
          pyaudio_spectral_flux: number | null
          pyaudio_spectral_rolloff: number | null
          social_links: Json | null
          spotify_artist_id: string | null
          spotify_data: Json | null
          spotify_embed_urls: Json | null
          spotify_id: string | null
          spotify_profile_url: string | null
          status: string | null
          success_rate: number | null
          text_color: string | null
          total_streams: number | null
          twitter_handle: string | null
          updated_at: string | null
          user_id: string | null
          verified_status: boolean | null
          website_url: string | null
          youtube_avg_views_per_video: number | null
          youtube_channel_id: string | null
          youtube_engagement_rate: number | null
          youtube_subscriber_view_ratio: number | null
        }
        Insert: {
          accent_color?: string | null
          approval_notes?: string | null
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          artist_id?: string | null
          artist_name?: string | null
          avg_similarity?: number | null
          band_members?: string[] | null
          band_type?: string | null
          banner_photo?: string | null
          banner_photo_url?: string | null
          bio?: string | null
          biography?: string | null
          card_gradient_end?: string | null
          card_gradient_middle?: string | null
          card_gradient_start?: string | null
          career_highlights?: string[] | null
          created_at?: string | null
          email?: string | null
          future_releases?: Json | null
          genre?: string[] | null
          id?: string
          influences?: string | null
          instagram_handle?: string | null
          is_approved?: boolean | null
          is_band?: boolean | null
          is_verified?: boolean | null
          location?: string | null
          monthly_listeners?: number | null
          musical_style?: string | null
          name?: string | null
          primary_artist_name?: string | null
          profile_photo?: string | null
          profile_photo_url?: string | null
          pyaudio_beats_confidence?: number | null
          pyaudio_bpm?: number | null
          pyaudio_chroma_vector?: Json | null
          pyaudio_dissonance?: number | null
          pyaudio_key?: string | null
          pyaudio_key_confidence?: number | null
          pyaudio_mfcc_features?: Json | null
          pyaudio_rhythm_clarity?: number | null
          pyaudio_scale?: string | null
          pyaudio_spectral_centroid?: number | null
          pyaudio_spectral_contrast?: number | null
          pyaudio_spectral_flux?: number | null
          pyaudio_spectral_rolloff?: number | null
          social_links?: Json | null
          spotify_artist_id?: string | null
          spotify_data?: Json | null
          spotify_embed_urls?: Json | null
          spotify_id?: string | null
          spotify_profile_url?: string | null
          status?: string | null
          success_rate?: number | null
          text_color?: string | null
          total_streams?: number | null
          twitter_handle?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified_status?: boolean | null
          website_url?: string | null
          youtube_avg_views_per_video?: number | null
          youtube_channel_id?: string | null
          youtube_engagement_rate?: number | null
          youtube_subscriber_view_ratio?: number | null
        }
        Update: {
          accent_color?: string | null
          approval_notes?: string | null
          approved?: boolean
          approved_at?: string | null
          approved_by?: string | null
          artist_id?: string | null
          artist_name?: string | null
          avg_similarity?: number | null
          band_members?: string[] | null
          band_type?: string | null
          banner_photo?: string | null
          banner_photo_url?: string | null
          bio?: string | null
          biography?: string | null
          card_gradient_end?: string | null
          card_gradient_middle?: string | null
          card_gradient_start?: string | null
          career_highlights?: string[] | null
          created_at?: string | null
          email?: string | null
          future_releases?: Json | null
          genre?: string[] | null
          id?: string
          influences?: string | null
          instagram_handle?: string | null
          is_approved?: boolean | null
          is_band?: boolean | null
          is_verified?: boolean | null
          location?: string | null
          monthly_listeners?: number | null
          musical_style?: string | null
          name?: string | null
          primary_artist_name?: string | null
          profile_photo?: string | null
          profile_photo_url?: string | null
          pyaudio_beats_confidence?: number | null
          pyaudio_bpm?: number | null
          pyaudio_chroma_vector?: Json | null
          pyaudio_dissonance?: number | null
          pyaudio_key?: string | null
          pyaudio_key_confidence?: number | null
          pyaudio_mfcc_features?: Json | null
          pyaudio_rhythm_clarity?: number | null
          pyaudio_scale?: string | null
          pyaudio_spectral_centroid?: number | null
          pyaudio_spectral_contrast?: number | null
          pyaudio_spectral_flux?: number | null
          pyaudio_spectral_rolloff?: number | null
          social_links?: Json | null
          spotify_artist_id?: string | null
          spotify_data?: Json | null
          spotify_embed_urls?: Json | null
          spotify_id?: string | null
          spotify_profile_url?: string | null
          status?: string | null
          success_rate?: number | null
          text_color?: string | null
          total_streams?: number | null
          twitter_handle?: string | null
          updated_at?: string | null
          user_id?: string | null
          verified_status?: boolean | null
          website_url?: string | null
          youtube_avg_views_per_video?: number | null
          youtube_channel_id?: string | null
          youtube_engagement_rate?: number | null
          youtube_subscriber_view_ratio?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      artist_snapshots: {
        Row: {
          artist_id: string | null
          created_at: string | null
          id: string
          instagram_followers: number | null
          monthly_growth_rate: number | null
          snapshot_date: string
          spotify_followers: number | null
          spotify_popularity: number | null
          youtube_subscribers: number | null
        }
        Insert: {
          artist_id?: string | null
          created_at?: string | null
          id?: string
          instagram_followers?: number | null
          monthly_growth_rate?: number | null
          snapshot_date: string
          spotify_followers?: number | null
          spotify_popularity?: number | null
          youtube_subscribers?: number | null
        }
        Update: {
          artist_id?: string | null
          created_at?: string | null
          id?: string
          instagram_followers?: number | null
          monthly_growth_rate?: number | null
          snapshot_date?: string
          spotify_followers?: number | null
          spotify_popularity?: number | null
          youtube_subscribers?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_snapshots_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "artist_snapshots_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      blocked_users: {
        Row: {
          blocked_user_id: string
          blocker_id: string
          created_at: string | null
          id: string
        }
        Insert: {
          blocked_user_id: string
          blocker_id: string
          created_at?: string | null
          id?: string
        }
        Update: {
          blocked_user_id?: string
          blocker_id?: string
          created_at?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "blocked_users_blocked_user_id_fkey"
            columns: ["blocked_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "blocked_users_blocker_id_fkey"
            columns: ["blocker_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      bookings: {
        Row: {
          agreed_price: number
          client_id: string
          conversation_id: string | null
          created_at: string | null
          currency: string | null
          deadline_date: string | null
          id: string
          max_revisions: number | null
          notes: string | null
          payment_status: string | null
          post_id: string
          provider_id: string
          revision_count: number | null
          service_details: Json
          status: string | null
          timeline_days: number
          updated_at: string | null
        }
        Insert: {
          agreed_price: number
          client_id: string
          conversation_id?: string | null
          created_at?: string | null
          currency?: string | null
          deadline_date?: string | null
          id?: string
          max_revisions?: number | null
          notes?: string | null
          payment_status?: string | null
          post_id: string
          provider_id: string
          revision_count?: number | null
          service_details: Json
          status?: string | null
          timeline_days: number
          updated_at?: string | null
        }
        Update: {
          agreed_price?: number
          client_id?: string
          conversation_id?: string | null
          created_at?: string | null
          currency?: string | null
          deadline_date?: string | null
          id?: string
          max_revisions?: number | null
          notes?: string | null
          payment_status?: string | null
          post_id?: string
          provider_id?: string
          revision_count?: number | null
          service_details?: Json
          status?: string | null
          timeline_days?: number
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "bookings_client_id_fkey"
            columns: ["client_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_combined_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "bookings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      career_highlights: {
        Row: {
          artist_profile_id: string
          created_at: string | null
          description: string | null
          id: string
          title: string
          updated_at: string | null
          year: string
        }
        Insert: {
          artist_profile_id: string
          created_at?: string | null
          description?: string | null
          id?: string
          title: string
          updated_at?: string | null
          year: string
        }
        Update: {
          artist_profile_id?: string
          created_at?: string | null
          description?: string | null
          id?: string
          title?: string
          updated_at?: string | null
          year?: string
        }
        Relationships: [
          {
            foreignKeyName: "career_highlights_artist_profile_id_fkey"
            columns: ["artist_profile_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "career_highlights_artist_profile_id_fkey"
            columns: ["artist_profile_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      comment_likes: {
        Row: {
          comment_id: string
          created_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          comment_id: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          comment_id?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      comments: {
        Row: {
          comment_status: Database["public"]["Enums"]["comment_status"]
          content: string
          created_at: string | null
          id: string
          is_active: boolean | null
          parent_comment_id: string | null
          post_id: string
          updated_at: string | null
          user_id: string
        }
        Insert: {
          comment_status?: Database["public"]["Enums"]["comment_status"]
          content: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_comment_id?: string | null
          post_id: string
          updated_at?: string | null
          user_id: string
        }
        Update: {
          comment_status?: Database["public"]["Enums"]["comment_status"]
          content?: string
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          parent_comment_id?: string | null
          post_id?: string
          updated_at?: string | null
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_combined_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      content_reports: {
        Row: {
          content_type: string
          created_at: string | null
          details: string | null
          id: string
          reason: string
          reported_content_id: string | null
          reported_user_id: string | null
          reporter_id: string
          resolution_notes: string | null
          resolved_at: string | null
          resolved_by: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          content_type: string
          created_at?: string | null
          details?: string | null
          id?: string
          reason: string
          reported_content_id?: string | null
          reported_user_id?: string | null
          reporter_id: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          content_type?: string
          created_at?: string | null
          details?: string | null
          id?: string
          reason?: string
          reported_content_id?: string | null
          reported_user_id?: string | null
          reporter_id?: string
          resolution_notes?: string | null
          resolved_at?: string | null
          resolved_by?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "content_reports_reported_user_id_fkey"
            columns: ["reported_user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_reporter_id_fkey"
            columns: ["reporter_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "content_reports_resolved_by_fkey"
            columns: ["resolved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      conversation_participants: {
        Row: {
          conversation_id: string | null
          id: string
          is_active: boolean | null
          joined_at: string | null
          left_at: string | null
          notification_preferences: Json | null
          role: string | null
          user_id: string | null
        }
        Insert: {
          conversation_id?: string | null
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          notification_preferences?: Json | null
          role?: string | null
          user_id?: string | null
        }
        Update: {
          conversation_id?: string | null
          id?: string
          is_active?: boolean | null
          joined_at?: string | null
          left_at?: string | null
          notification_preferences?: Json | null
          role?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversation_participants_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversation_participants_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      conversations: {
        Row: {
          archived_by: string[] | null
          conversation_type: string | null
          created_at: string | null
          id: string
          is_active: boolean | null
          is_archived: boolean | null
          last_message_at: string | null
          last_message_id: string | null
          last_message_preview: string | null
          metadata: Json | null
          participant_1_id: string | null
          participant_2_id: string | null
          unread_count_p1: number | null
          unread_count_p2: number | null
          updated_at: string | null
        }
        Insert: {
          archived_by?: string[] | null
          conversation_type?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_archived?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          last_message_preview?: string | null
          metadata?: Json | null
          participant_1_id?: string | null
          participant_2_id?: string | null
          unread_count_p1?: number | null
          unread_count_p2?: number | null
          updated_at?: string | null
        }
        Update: {
          archived_by?: string[] | null
          conversation_type?: string | null
          created_at?: string | null
          id?: string
          is_active?: boolean | null
          is_archived?: boolean | null
          last_message_at?: string | null
          last_message_id?: string | null
          last_message_preview?: string | null
          metadata?: Json | null
          participant_1_id?: string | null
          participant_2_id?: string | null
          unread_count_p1?: number | null
          unread_count_p2?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "conversations_participant_1_id_fkey"
            columns: ["participant_1_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "conversations_participant_2_id_fkey"
            columns: ["participant_2_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      favorite_venues: {
        Row: {
          created_at: string | null
          id: string
          updated_at: string | null
          user_id: string
          venue_address: string | null
          venue_amenities: string[] | null
          venue_booking_approach: string | null
          venue_booking_difficulty: string | null
          venue_booking_requirements: string[] | null
          venue_description: string | null
          venue_estimated_capacity: string | null
          venue_genre_suitability: number | null
          venue_id: string
          venue_location: string | null
          venue_name: string
          venue_phone: string | null
          venue_rating: number | null
          venue_total_ratings: number | null
          venue_types: string[] | null
          venue_website: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id: string
          venue_address?: string | null
          venue_amenities?: string[] | null
          venue_booking_approach?: string | null
          venue_booking_difficulty?: string | null
          venue_booking_requirements?: string[] | null
          venue_description?: string | null
          venue_estimated_capacity?: string | null
          venue_genre_suitability?: number | null
          venue_id: string
          venue_location?: string | null
          venue_name: string
          venue_phone?: string | null
          venue_rating?: number | null
          venue_total_ratings?: number | null
          venue_types?: string[] | null
          venue_website?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          updated_at?: string | null
          user_id?: string
          venue_address?: string | null
          venue_amenities?: string[] | null
          venue_booking_approach?: string | null
          venue_booking_difficulty?: string | null
          venue_booking_requirements?: string[] | null
          venue_description?: string | null
          venue_estimated_capacity?: string | null
          venue_genre_suitability?: number | null
          venue_id?: string
          venue_location?: string | null
          venue_name?: string
          venue_phone?: string | null
          venue_rating?: number | null
          venue_total_ratings?: number | null
          venue_types?: string[] | null
          venue_website?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "favorite_venues_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_profiles: {
        Row: {
          budget_items: Json | null
          cash_flow_data: Json | null
          created_at: string | null
          financial_goals: Json | null
          financial_health: Json | null
          id: string
          revenue_estimates: Json | null
          roi_data: Json | null
          updated_at: string | null
          user_id: string | null
        }
        Insert: {
          budget_items?: Json | null
          cash_flow_data?: Json | null
          created_at?: string | null
          financial_goals?: Json | null
          financial_health?: Json | null
          id?: string
          revenue_estimates?: Json | null
          roi_data?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Update: {
          budget_items?: Json | null
          cash_flow_data?: Json | null
          created_at?: string | null
          financial_goals?: Json | null
          financial_health?: Json | null
          id?: string
          revenue_estimates?: Json | null
          roi_data?: Json | null
          updated_at?: string | null
          user_id?: string | null
        }
        Relationships: []
      }
      follow_relationships: {
        Row: {
          artist_id: string | null
          followed_at: string | null
          follower_id: string | null
          id: string
        }
        Insert: {
          artist_id?: string | null
          followed_at?: string | null
          follower_id?: string | null
          id?: string
        }
        Update: {
          artist_id?: string | null
          followed_at?: string | null
          follower_id?: string | null
          id?: string
        }
        Relationships: [
          {
            foreignKeyName: "follow_relationships_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "follows_follower_id_fkey"
            columns: ["follower_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "follows_following_id_fkey"
            columns: ["following_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      internal_activity_log: {
        Row: {
          action_type: string
          created_at: string | null
          description: string | null
          employee_id: string | null
          entity_id: string | null
          entity_type: string | null
          id: string
          metadata: Json | null
        }
        Insert: {
          action_type: string
          created_at?: string | null
          description?: string | null
          employee_id?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
        }
        Update: {
          action_type?: string
          created_at?: string | null
          description?: string | null
          employee_id?: string | null
          entity_id?: string | null
          entity_type?: string | null
          id?: string
          metadata?: Json | null
        }
        Relationships: []
      }
      internal_calendar_events: {
        Row: {
          attendees: string[] | null
          color: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          end_time: string | null
          event_type: string
          id: string
          is_all_day: boolean | null
          location: string | null
          start_time: string
          title: string
          updated_at: string | null
        }
        Insert: {
          attendees?: string[] | null
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_type?: string
          id?: string
          is_all_day?: boolean | null
          location?: string | null
          start_time: string
          title: string
          updated_at?: string | null
        }
        Update: {
          attendees?: string[] | null
          color?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          end_time?: string | null
          event_type?: string
          id?: string
          is_all_day?: boolean | null
          location?: string | null
          start_time?: string
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      internal_contacts: {
        Row: {
          achievements: string[] | null
          bio: string | null
          company: string | null
          contact_type: string
          created_at: string | null
          created_by: string | null
          current_role: string | null
          email: string | null
          enrichment_source: string | null
          expertise: string[] | null
          how_can_help: string | null
          id: string
          last_contacted_at: string | null
          last_enriched_at: string | null
          linkedin_url: string | null
          mutual_connections: string | null
          name: string
          next_followup_date: string | null
          notes: string | null
          phone: string | null
          priority: string | null
          status: string | null
          tags: string[] | null
          title: string | null
          updated_at: string | null
          website_url: string | null
          why_important: string | null
        }
        Insert: {
          achievements?: string[] | null
          bio?: string | null
          company?: string | null
          contact_type: string
          created_at?: string | null
          created_by?: string | null
          current_role?: string | null
          email?: string | null
          enrichment_source?: string | null
          expertise?: string[] | null
          how_can_help?: string | null
          id?: string
          last_contacted_at?: string | null
          last_enriched_at?: string | null
          linkedin_url?: string | null
          mutual_connections?: string | null
          name: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
          website_url?: string | null
          why_important?: string | null
        }
        Update: {
          achievements?: string[] | null
          bio?: string | null
          company?: string | null
          contact_type?: string
          created_at?: string | null
          created_by?: string | null
          current_role?: string | null
          email?: string | null
          enrichment_source?: string | null
          expertise?: string[] | null
          how_can_help?: string | null
          id?: string
          last_contacted_at?: string | null
          last_enriched_at?: string | null
          linkedin_url?: string | null
          mutual_connections?: string | null
          name?: string
          next_followup_date?: string | null
          notes?: string | null
          phone?: string | null
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string | null
          updated_at?: string | null
          website_url?: string | null
          why_important?: string | null
        }
        Relationships: []
      }
      internal_documents: {
        Row: {
          category: string
          created_at: string | null
          description: string | null
          external_link: string | null
          file_name: string | null
          file_size: number | null
          file_type: string | null
          file_url: string | null
          id: string
          title: string
          updated_at: string | null
          uploaded_by: string | null
          uploaded_by_name: string | null
        }
        Insert: {
          category?: string
          created_at?: string | null
          description?: string | null
          external_link?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          title: string
          updated_at?: string | null
          uploaded_by?: string | null
          uploaded_by_name?: string | null
        }
        Update: {
          category?: string
          created_at?: string | null
          description?: string | null
          external_link?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string | null
          id?: string
          title?: string
          updated_at?: string | null
          uploaded_by?: string | null
          uploaded_by_name?: string | null
        }
        Relationships: []
      }
      internal_employees: {
        Row: {
          avatar_url: string | null
          created_at: string | null
          created_by: string | null
          department: string | null
          email: string
          id: string
          is_active: boolean | null
          last_login_at: string | null
          name: string
          password_hash: string
          role: string
          updated_at: string | null
        }
        Insert: {
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          email: string
          id?: string
          is_active?: boolean | null
          last_login_at?: string | null
          name: string
          password_hash: string
          role?: string
          updated_at?: string | null
        }
        Update: {
          avatar_url?: string | null
          created_at?: string | null
          created_by?: string | null
          department?: string | null
          email?: string
          id?: string
          is_active?: boolean | null
          last_login_at?: string | null
          name?: string
          password_hash?: string
          role?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      internal_funding_targets: {
        Row: {
          application_deadline: string | null
          category: string | null
          contact_email: string | null
          contact_person: string | null
          created_at: string | null
          funding_range: string | null
          id: string
          name: string
          notes: string | null
          organization_type: string | null
          priority: string | null
          requirements: string[] | null
          status: string | null
          updated_at: string | null
          website_url: string | null
        }
        Insert: {
          application_deadline?: string | null
          category?: string | null
          contact_email?: string | null
          contact_person?: string | null
          created_at?: string | null
          funding_range?: string | null
          id?: string
          name: string
          notes?: string | null
          organization_type?: string | null
          priority?: string | null
          requirements?: string[] | null
          status?: string | null
          updated_at?: string | null
          website_url?: string | null
        }
        Update: {
          application_deadline?: string | null
          category?: string | null
          contact_email?: string | null
          contact_person?: string | null
          created_at?: string | null
          funding_range?: string | null
          id?: string
          name?: string
          notes?: string | null
          organization_type?: string | null
          priority?: string | null
          requirements?: string[] | null
          status?: string | null
          updated_at?: string | null
          website_url?: string | null
        }
        Relationships: []
      }
      internal_message_templates: {
        Row: {
          body: string
          created_at: string | null
          created_by: string | null
          id: string
          is_active: boolean | null
          name: string
          subject: string | null
          template_type: string
          updated_at: string | null
          variables: string[] | null
        }
        Insert: {
          body: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          name: string
          subject?: string | null
          template_type: string
          updated_at?: string | null
          variables?: string[] | null
        }
        Update: {
          body?: string
          created_at?: string | null
          created_by?: string | null
          id?: string
          is_active?: boolean | null
          name?: string
          subject?: string | null
          template_type?: string
          updated_at?: string | null
          variables?: string[] | null
        }
        Relationships: []
      }
      internal_milestones: {
        Row: {
          completed_at: string | null
          created_at: string | null
          description: string | null
          end_date: string | null
          id: string
          milestone_type: string | null
          notes: string | null
          priority: string | null
          related_tasks: string[] | null
          start_date: string | null
          status: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          milestone_type?: string | null
          notes?: string | null
          priority?: string | null
          related_tasks?: string[] | null
          start_date?: string | null
          status?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          completed_at?: string | null
          created_at?: string | null
          description?: string | null
          end_date?: string | null
          id?: string
          milestone_type?: string | null
          notes?: string | null
          priority?: string | null
          related_tasks?: string[] | null
          start_date?: string | null
          status?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      internal_notes: {
        Row: {
          assigned_to: string | null
          category: string | null
          content: string | null
          created_at: string | null
          created_by: string | null
          due_date: string | null
          id: string
          priority: string | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          category?: string | null
          content?: string | null
          created_at?: string | null
          created_by?: string | null
          due_date?: string | null
          id?: string
          priority?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      internal_reference_companies: {
        Row: {
          category: string | null
          created_at: string | null
          description: string | null
          id: string
          key_learnings: string | null
          name: string
          notes: string | null
          updated_at: string | null
          website_url: string | null
          why_relevant: string | null
        }
        Insert: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          key_learnings?: string | null
          name: string
          notes?: string | null
          updated_at?: string | null
          website_url?: string | null
          why_relevant?: string | null
        }
        Update: {
          category?: string | null
          created_at?: string | null
          description?: string | null
          id?: string
          key_learnings?: string | null
          name?: string
          notes?: string | null
          updated_at?: string | null
          website_url?: string | null
          why_relevant?: string | null
        }
        Relationships: []
      }
      internal_tasks: {
        Row: {
          assigned_to: string | null
          assigned_to_ids: string[] | null
          assigned_to_name: string | null
          assigned_to_names_list: string[] | null
          category: string | null
          completed_at: string | null
          created_at: string | null
          created_by: string | null
          description: string | null
          due_date: string | null
          id: string
          notes: string | null
          priority: string | null
          start_date: string | null
          status: string | null
          tags: string[] | null
          title: string
          updated_at: string | null
        }
        Insert: {
          assigned_to?: string | null
          assigned_to_ids?: string[] | null
          assigned_to_name?: string | null
          assigned_to_names_list?: string[] | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          start_date?: string | null
          status?: string | null
          tags?: string[] | null
          title: string
          updated_at?: string | null
        }
        Update: {
          assigned_to?: string | null
          assigned_to_ids?: string[] | null
          assigned_to_name?: string | null
          assigned_to_names_list?: string[] | null
          category?: string | null
          completed_at?: string | null
          created_at?: string | null
          created_by?: string | null
          description?: string | null
          due_date?: string | null
          id?: string
          notes?: string | null
          priority?: string | null
          start_date?: string | null
          status?: string | null
          tags?: string[] | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      internal_team_members: {
        Row: {
          created_at: string | null
          department: string | null
          email: string | null
          employee_id: string | null
          id: string
          linkedin_url: string | null
          name: string
          notes: string | null
          responsibilities: string[] | null
          role: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_id?: string | null
          id?: string
          linkedin_url?: string | null
          name: string
          notes?: string | null
          responsibilities?: string[] | null
          role: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          department?: string | null
          email?: string | null
          employee_id?: string | null
          id?: string
          linkedin_url?: string | null
          name?: string
          notes?: string | null
          responsibilities?: string[] | null
          role?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      investment_interests: {
        Row: {
          artist_id: string
          artist_name: string
          created_at: string | null
          id: string
          user_id: string
        }
        Insert: {
          artist_id: string
          artist_name: string
          created_at?: string | null
          id?: string
          user_id: string
        }
        Update: {
          artist_id?: string
          artist_name?: string
          created_at?: string | null
          id?: string
          user_id?: string
        }
        Relationships: []
      }
      investments: {
        Row: {
          amount: number
          created_at: string | null
          date: string | null
          id: string
          investment_date: string | null
          project_id: string | null
          status: string | null
          user_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          date?: string | null
          id?: string
          investment_date?: string | null
          project_id?: string | null
          status?: string | null
          user_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          date?: string | null
          id?: string
          investment_date?: string | null
          project_id?: string | null
          status?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "investments_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "investments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      message_attachments: {
        Row: {
          created_at: string | null
          file_name: string | null
          file_size: number | null
          file_type: string | null
          file_url: string
          id: string
          message_id: string | null
          metadata: Json | null
          thumbnail_url: string | null
        }
        Insert: {
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url: string
          id?: string
          message_id?: string | null
          metadata?: Json | null
          thumbnail_url?: string | null
        }
        Update: {
          created_at?: string | null
          file_name?: string | null
          file_size?: number | null
          file_type?: string | null
          file_url?: string
          id?: string
          message_id?: string | null
          metadata?: Json | null
          thumbnail_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_attachments_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
        ]
      }
      message_reactions: {
        Row: {
          created_at: string | null
          id: string
          message_id: string | null
          reaction_type: string
          user_id: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          message_id?: string | null
          reaction_type: string
          user_id?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message_id?: string | null
          reaction_type?: string
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "message_reactions_message_id_fkey"
            columns: ["message_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "message_reactions_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      messages: {
        Row: {
          content: string
          conversation_id: string
          created_at: string | null
          delivery_timestamp: string | null
          edited_at: string | null
          id: string
          is_deleted: boolean | null
          is_edited: boolean | null
          is_read: boolean | null
          media_metadata: Json | null
          message_status: string | null
          message_type: string | null
          metadata: Json | null
          read_timestamp: string | null
          recipient_id: string | null
          reply_preview: string | null
          reply_to_id: string | null
          sender_id: string
          updated_at: string | null
        }
        Insert: {
          content: string
          conversation_id: string
          created_at?: string | null
          delivery_timestamp?: string | null
          edited_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          is_read?: boolean | null
          media_metadata?: Json | null
          message_status?: string | null
          message_type?: string | null
          metadata?: Json | null
          read_timestamp?: string | null
          recipient_id?: string | null
          reply_preview?: string | null
          reply_to_id?: string | null
          sender_id: string
          updated_at?: string | null
        }
        Update: {
          content?: string
          conversation_id?: string
          created_at?: string | null
          delivery_timestamp?: string | null
          edited_at?: string | null
          id?: string
          is_deleted?: boolean | null
          is_edited?: boolean | null
          is_read?: boolean | null
          media_metadata?: Json | null
          message_status?: string | null
          message_type?: string | null
          metadata?: Json | null
          read_timestamp?: string | null
          recipient_id?: string | null
          reply_preview?: string | null
          reply_to_id?: string | null
          sender_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "messages_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_recipient_id_fkey"
            columns: ["recipient_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_reply_to_id_fkey"
            columns: ["reply_to_id"]
            isOneToOne: false
            referencedRelation: "messages"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "messages_sender_id_fkey"
            columns: ["sender_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      payments: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          payment_intent_id: string
          platform_fee: number
          provider_amount: number
          status: string
          submission_id: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          payment_intent_id: string
          platform_fee: number
          provider_amount: number
          status?: string
          submission_id?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          payment_intent_id?: string
          platform_fee?: number
          provider_amount?: number
          status?: string
          submission_id?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "payments_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "work_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      platform_revenue: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          submission_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          submission_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "platform_revenue_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "work_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      post_likes: {
        Row: {
          created_at: string | null
          id: string
          post_id: string
          user_id: string
        }
        Insert: {
          created_at?: string | null
          id?: string
          post_id: string
          user_id: string
        }
        Update: {
          created_at?: string | null
          id?: string
          post_id?: string
          user_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_combined_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "post_likes_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      posts: {
        Row: {
          audio_url: string | null
          comments_count: number | null
          content: string
          created_at: string | null
          description: string | null
          id: string
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          likes_count: number | null
          media_urls: string[] | null
          music_url: string | null
          post_status: Database["public"]["Enums"]["post_status"]
          post_type: string | null
          price_max: number | null
          price_min: number | null
          service_category: string | null
          shares_count: number | null
          tags: string[] | null
          timeline_days: number | null
          timeline_description: string | null
          title: string | null
          updated_at: string | null
          user_id: string
          video_url: string | null
        }
        Insert: {
          audio_url?: string | null
          comments_count?: number | null
          content: string
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          likes_count?: number | null
          media_urls?: string[] | null
          music_url?: string | null
          post_status?: Database["public"]["Enums"]["post_status"]
          post_type?: string | null
          price_max?: number | null
          price_min?: number | null
          service_category?: string | null
          shares_count?: number | null
          tags?: string[] | null
          timeline_days?: number | null
          timeline_description?: string | null
          title?: string | null
          updated_at?: string | null
          user_id: string
          video_url?: string | null
        }
        Update: {
          audio_url?: string | null
          comments_count?: number | null
          content?: string
          created_at?: string | null
          description?: string | null
          id?: string
          image_url?: string | null
          is_active?: boolean | null
          is_featured?: boolean | null
          likes_count?: number | null
          media_urls?: string[] | null
          music_url?: string | null
          post_status?: Database["public"]["Enums"]["post_status"]
          post_type?: string | null
          price_max?: number | null
          price_min?: number | null
          service_category?: string | null
          shares_count?: number | null
          tags?: string[] | null
          timeline_days?: number | null
          timeline_description?: string | null
          title?: string | null
          updated_at?: string | null
          user_id?: string
          video_url?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      project_agreements: {
        Row: {
          created_at: string | null
          final_price: number
          final_terms: string | null
          final_timeline: string
          id: string
          payment_status: string | null
          project_request_id: string
          project_status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          final_price: number
          final_terms?: string | null
          final_timeline: string
          id?: string
          payment_status?: string | null
          project_request_id: string
          project_status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          final_price?: number
          final_terms?: string | null
          final_timeline?: string
          id?: string
          payment_status?: string | null
          project_request_id?: string
          project_status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      project_messages: {
        Row: {
          attachment_url: string | null
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          message_type: string | null
          project_request_id: string
          sender_id: string
          sender_type: string
        }
        Insert: {
          attachment_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          message_type?: string | null
          project_request_id: string
          sender_id: string
          sender_type: string
        }
        Update: {
          attachment_url?: string | null
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          message_type?: string | null
          project_request_id?: string
          sender_id?: string
          sender_type?: string
        }
        Relationships: []
      }
      project_negotiations: {
        Row: {
          created_at: string | null
          id: string
          message: string | null
          negotiator_id: string
          negotiator_type: string
          project_request_id: string
          proposed_price: number
          proposed_terms: string | null
          proposed_timeline: string | null
          status: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          message?: string | null
          negotiator_id: string
          negotiator_type: string
          project_request_id: string
          proposed_price: number
          proposed_terms?: string | null
          proposed_timeline?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          message?: string | null
          negotiator_id?: string
          negotiator_type?: string
          project_request_id?: string
          proposed_price?: number
          proposed_terms?: string | null
          proposed_timeline?: string | null
          status?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      project_notifications: {
        Row: {
          created_at: string | null
          id: string
          is_read: boolean | null
          message: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          project_request_id: string
          recipient_id: string
          sender_id: string | null
          title: string
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message: string
          notification_type: Database["public"]["Enums"]["notification_type"]
          project_request_id: string
          recipient_id: string
          sender_id?: string | null
          title: string
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          id?: string
          is_read?: boolean | null
          message?: string
          notification_type?: Database["public"]["Enums"]["notification_type"]
          project_request_id?: string
          recipient_id?: string
          sender_id?: string | null
          title?: string
          updated_at?: string | null
        }
        Relationships: []
      }
      project_payments: {
        Row: {
          amount: number
          client_id: string
          created_at: string | null
          currency: string | null
          id: string
          paid_at: string | null
          payment_intent_id: string | null
          payment_method: string | null
          project_request_id: string
          service_provider_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          amount: number
          client_id: string
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_method?: string | null
          project_request_id: string
          service_provider_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          amount?: number
          client_id?: string
          created_at?: string | null
          currency?: string | null
          id?: string
          paid_at?: string | null
          payment_intent_id?: string | null
          payment_method?: string | null
          project_request_id?: string
          service_provider_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_payments_project_request_id_fkey"
            columns: ["project_request_id"]
            isOneToOne: false
            referencedRelation: "project_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      project_requests: {
        Row: {
          additional_requirements: string | null
          budget_range: string | null
          client_id: string
          created_at: string | null
          id: string
          message: string | null
          project_description: string
          revision_rounds: number | null
          service_provider_id: string | null
          service_type: string
          status: string | null
          timeline: string | null
          title: string | null
          updated_at: string | null
          urgent_delivery: boolean | null
        }
        Insert: {
          additional_requirements?: string | null
          budget_range?: string | null
          client_id: string
          created_at?: string | null
          id?: string
          message?: string | null
          project_description: string
          revision_rounds?: number | null
          service_provider_id?: string | null
          service_type: string
          status?: string | null
          timeline?: string | null
          title?: string | null
          updated_at?: string | null
          urgent_delivery?: boolean | null
        }
        Update: {
          additional_requirements?: string | null
          budget_range?: string | null
          client_id?: string
          created_at?: string | null
          id?: string
          message?: string | null
          project_description?: string
          revision_rounds?: number | null
          service_provider_id?: string | null
          service_type?: string
          status?: string | null
          timeline?: string | null
          title?: string | null
          updated_at?: string | null
          urgent_delivery?: boolean | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_service_provider"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      project_revisions: {
        Row: {
          client_id: string
          completed_at: string | null
          created_at: string | null
          delivery_id: string
          due_date: string | null
          feedback: string
          id: string
          project_request_id: string
          requested_at: string | null
          revision_number: number
          service_provider_id: string
          status: string | null
          updated_at: string | null
        }
        Insert: {
          client_id: string
          completed_at?: string | null
          created_at?: string | null
          delivery_id: string
          due_date?: string | null
          feedback: string
          id?: string
          project_request_id: string
          requested_at?: string | null
          revision_number?: number
          service_provider_id: string
          status?: string | null
          updated_at?: string | null
        }
        Update: {
          client_id?: string
          completed_at?: string | null
          created_at?: string | null
          delivery_id?: string
          due_date?: string | null
          feedback?: string
          id?: string
          project_request_id?: string
          requested_at?: string | null
          revision_number?: number
          service_provider_id?: string
          status?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "project_revisions_project_request_id_fkey"
            columns: ["project_request_id"]
            isOneToOne: false
            referencedRelation: "project_requests"
            referencedColumns: ["id"]
          },
        ]
      }
      projects: {
        Row: {
          artist_id: string | null
          audio_mp3_url: string | null
          banner_image: string | null
          created_at: string | null
          deadline: string | null
          description: string
          detailed_description: string | null
          expected_roi: number | null
          funding_goal: number | null
          genre: string[] | null
          growth_goal_type: string | null
          growth_goal_value: number | null
          id: string
          max_investment: number | null
          min_investment: number | null
          mp3_files: string[] | null
          number_of_songs: number | null
          project_duration: string | null
          project_timeline: Json | null
          project_type: string | null
          show_date: string | null
          show_location: string | null
          social_links: Json | null
          spotify_link: string | null
          status: string | null
          ticket_sale_link: string | null
          title: string
          total_duration: number | null
          updated_at: string | null
          youtube_links: string[] | null
          youtube_url: string | null
        }
        Insert: {
          artist_id?: string | null
          audio_mp3_url?: string | null
          banner_image?: string | null
          created_at?: string | null
          deadline?: string | null
          description: string
          detailed_description?: string | null
          expected_roi?: number | null
          funding_goal?: number | null
          genre?: string[] | null
          growth_goal_type?: string | null
          growth_goal_value?: number | null
          id?: string
          max_investment?: number | null
          min_investment?: number | null
          mp3_files?: string[] | null
          number_of_songs?: number | null
          project_duration?: string | null
          project_timeline?: Json | null
          project_type?: string | null
          show_date?: string | null
          show_location?: string | null
          social_links?: Json | null
          spotify_link?: string | null
          status?: string | null
          ticket_sale_link?: string | null
          title: string
          total_duration?: number | null
          updated_at?: string | null
          youtube_links?: string[] | null
          youtube_url?: string | null
        }
        Update: {
          artist_id?: string | null
          audio_mp3_url?: string | null
          banner_image?: string | null
          created_at?: string | null
          deadline?: string | null
          description?: string
          detailed_description?: string | null
          expected_roi?: number | null
          funding_goal?: number | null
          genre?: string[] | null
          growth_goal_type?: string | null
          growth_goal_value?: number | null
          id?: string
          max_investment?: number | null
          min_investment?: number | null
          mp3_files?: string[] | null
          number_of_songs?: number | null
          project_duration?: string | null
          project_timeline?: Json | null
          project_type?: string | null
          show_date?: string | null
          show_location?: string | null
          social_links?: Json | null
          spotify_link?: string | null
          status?: string | null
          ticket_sale_link?: string | null
          title?: string
          total_duration?: number | null
          updated_at?: string | null
          youtube_links?: string[] | null
          youtube_url?: string | null
        }
        Relationships: []
      }
      provider_earnings: {
        Row: {
          amount: number
          created_at: string | null
          id: string
          paid_at: string | null
          provider_id: string | null
          status: string
          submission_id: string | null
        }
        Insert: {
          amount: number
          created_at?: string | null
          id?: string
          paid_at?: string | null
          provider_id?: string | null
          status?: string
          submission_id?: string | null
        }
        Update: {
          amount?: number
          created_at?: string | null
          id?: string
          paid_at?: string | null
          provider_id?: string | null
          status?: string
          submission_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "provider_earnings_provider_id_fkey"
            columns: ["provider_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "provider_earnings_submission_id_fkey"
            columns: ["submission_id"]
            isOneToOne: false
            referencedRelation: "work_submissions"
            referencedColumns: ["id"]
          },
        ]
      }
      service_provider_media: {
        Row: {
          created_at: string | null
          file_name: string | null
          file_url: string
          id: string
          media_type: string
          service_provider_id: string
        }
        Insert: {
          created_at?: string | null
          file_name?: string | null
          file_url: string
          id?: string
          media_type?: string
          service_provider_id: string
        }
        Update: {
          created_at?: string | null
          file_name?: string | null
          file_url?: string
          id?: string
          media_type?: string
          service_provider_id?: string
        }
        Relationships: [
          {
            foreignKeyName: "service_provider_media_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_provider_reviews: {
        Row: {
          created_at: string | null
          description: string | null
          heading: string | null
          id: string
          is_verified_review: boolean | null
          project_id: string | null
          provider_id: string | null
          rating: number
          response_text: string | null
          review_text: string | null
          reviewer_id: string | null
          reviewer_name: string | null
          updated_at: string | null
        }
        Insert: {
          created_at?: string | null
          description?: string | null
          heading?: string | null
          id?: string
          is_verified_review?: boolean | null
          project_id?: string | null
          provider_id?: string | null
          rating: number
          response_text?: string | null
          review_text?: string | null
          reviewer_id?: string | null
          reviewer_name?: string | null
          updated_at?: string | null
        }
        Update: {
          created_at?: string | null
          description?: string | null
          heading?: string | null
          id?: string
          is_verified_review?: boolean | null
          project_id?: string | null
          provider_id?: string | null
          rating?: number
          response_text?: string | null
          review_text?: string | null
          reviewer_id?: string | null
          reviewer_name?: string | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_provider_reviews_project_id_fkey"
            columns: ["project_id"]
            isOneToOne: false
            referencedRelation: "projects"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_provider_reviews_reviewer_id_fkey"
            columns: ["reviewer_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      service_provider_services: {
        Row: {
          base_price: number
          created_at: string | null
          currency: string | null
          estimated_duration_days: number | null
          id: string
          is_active: boolean | null
          price_type: string | null
          service_description: string | null
          service_name: string
          service_provider_id: string
          updated_at: string | null
        }
        Insert: {
          base_price: number
          created_at?: string | null
          currency?: string | null
          estimated_duration_days?: number | null
          id?: string
          is_active?: boolean | null
          price_type?: string | null
          service_description?: string | null
          service_name: string
          service_provider_id: string
          updated_at?: string | null
        }
        Update: {
          base_price?: number
          created_at?: string | null
          currency?: string | null
          estimated_duration_days?: number | null
          id?: string
          is_active?: boolean | null
          price_type?: string | null
          service_description?: string | null
          service_name?: string
          service_provider_id?: string
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "fk_service_provider_services_provider_id"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      service_providers: {
        Row: {
          about_section: string | null
          accepts_remote_work: boolean | null
          approved_at: string | null
          approved_by: string | null
          available_for_hire: boolean | null
          average_rating: number | null
          banner_photo: string | null
          base_price: number | null
          bio: string | null
          business_info_completed: boolean | null
          business_name: string
          can_accept_payments: boolean | null
          can_list_services: boolean | null
          contact_email: string | null
          created_at: string | null
          currency: string | null
          email: string
          featured: boolean | null
          genres: string[] | null
          id: string
          is_verified: boolean | null
          location: string | null
          max_project_budget: number | null
          min_project_budget: number | null
          onboarding_step: number | null
          phone: string | null
          portfolio_description: string | null
          price_per_hour: number | null
          profile_photo: string | null
          provider_type: Database["public"]["Enums"]["service_provider_type"]
          response_time_hours: number | null
          sample_work_urls: string[] | null
          skills: string[] | null
          social_links: Json | null
          specializations: string[] | null
          status: Database["public"]["Enums"]["service_status"] | null
          stripe_account_id: string | null
          stripe_account_status: string | null
          stripe_charges_enabled: boolean | null
          stripe_onboarding_complete: boolean | null
          stripe_onboarding_url: string | null
          stripe_payouts_enabled: boolean | null
          stripe_verification_completed: boolean | null
          stripe_verification_date: string | null
          tagline: string | null
          total_projects_completed: number | null
          total_ratings_count: number | null
          turnaround_time_days: number | null
          updated_at: string | null
          user_id: string | null
          verification_level:
            | Database["public"]["Enums"]["verification_level"]
            | null
          verification_notes: string | null
          website: string | null
          website_url: string | null
          years_of_experience: number | null
        }
        Insert: {
          about_section?: string | null
          accepts_remote_work?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          available_for_hire?: boolean | null
          average_rating?: number | null
          banner_photo?: string | null
          base_price?: number | null
          bio?: string | null
          business_info_completed?: boolean | null
          business_name: string
          can_accept_payments?: boolean | null
          can_list_services?: boolean | null
          contact_email?: string | null
          created_at?: string | null
          currency?: string | null
          email: string
          featured?: boolean | null
          genres?: string[] | null
          id?: string
          is_verified?: boolean | null
          location?: string | null
          max_project_budget?: number | null
          min_project_budget?: number | null
          onboarding_step?: number | null
          phone?: string | null
          portfolio_description?: string | null
          price_per_hour?: number | null
          profile_photo?: string | null
          provider_type: Database["public"]["Enums"]["service_provider_type"]
          response_time_hours?: number | null
          sample_work_urls?: string[] | null
          skills?: string[] | null
          social_links?: Json | null
          specializations?: string[] | null
          status?: Database["public"]["Enums"]["service_status"] | null
          stripe_account_id?: string | null
          stripe_account_status?: string | null
          stripe_charges_enabled?: boolean | null
          stripe_onboarding_complete?: boolean | null
          stripe_onboarding_url?: string | null
          stripe_payouts_enabled?: boolean | null
          stripe_verification_completed?: boolean | null
          stripe_verification_date?: string | null
          tagline?: string | null
          total_projects_completed?: number | null
          total_ratings_count?: number | null
          turnaround_time_days?: number | null
          updated_at?: string | null
          user_id?: string | null
          verification_level?:
            | Database["public"]["Enums"]["verification_level"]
            | null
          verification_notes?: string | null
          website?: string | null
          website_url?: string | null
          years_of_experience?: number | null
        }
        Update: {
          about_section?: string | null
          accepts_remote_work?: boolean | null
          approved_at?: string | null
          approved_by?: string | null
          available_for_hire?: boolean | null
          average_rating?: number | null
          banner_photo?: string | null
          base_price?: number | null
          bio?: string | null
          business_info_completed?: boolean | null
          business_name?: string
          can_accept_payments?: boolean | null
          can_list_services?: boolean | null
          contact_email?: string | null
          created_at?: string | null
          currency?: string | null
          email?: string
          featured?: boolean | null
          genres?: string[] | null
          id?: string
          is_verified?: boolean | null
          location?: string | null
          max_project_budget?: number | null
          min_project_budget?: number | null
          onboarding_step?: number | null
          phone?: string | null
          portfolio_description?: string | null
          price_per_hour?: number | null
          profile_photo?: string | null
          provider_type?: Database["public"]["Enums"]["service_provider_type"]
          response_time_hours?: number | null
          sample_work_urls?: string[] | null
          skills?: string[] | null
          social_links?: Json | null
          specializations?: string[] | null
          status?: Database["public"]["Enums"]["service_status"] | null
          stripe_account_id?: string | null
          stripe_account_status?: string | null
          stripe_charges_enabled?: boolean | null
          stripe_onboarding_complete?: boolean | null
          stripe_onboarding_url?: string | null
          stripe_payouts_enabled?: boolean | null
          stripe_verification_completed?: boolean | null
          stripe_verification_date?: string | null
          tagline?: string | null
          total_projects_completed?: number | null
          total_ratings_count?: number | null
          turnaround_time_days?: number | null
          updated_at?: string | null
          user_id?: string | null
          verification_level?:
            | Database["public"]["Enums"]["verification_level"]
            | null
          verification_notes?: string | null
          website?: string | null
          website_url?: string | null
          years_of_experience?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "service_providers_approved_by_fkey"
            columns: ["approved_by"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "service_providers_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      service_requests: {
        Row: {
          budget_range_max: number | null
          budget_range_min: number | null
          completed_at: string | null
          created_at: string | null
          currency: string | null
          id: string
          message_to_provider: string | null
          provider_response: string | null
          request_description: string | null
          request_title: string
          requested_delivery_date: string | null
          requested_price: number | null
          requester_id: string
          responded_at: string | null
          service_provider_id: string
          service_type: string | null
          status: string | null
          updated_at: string | null
          urgency_level: string | null
        }
        Insert: {
          budget_range_max?: number | null
          budget_range_min?: number | null
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          message_to_provider?: string | null
          provider_response?: string | null
          request_description?: string | null
          request_title: string
          requested_delivery_date?: string | null
          requested_price?: number | null
          requester_id: string
          responded_at?: string | null
          service_provider_id: string
          service_type?: string | null
          status?: string | null
          updated_at?: string | null
          urgency_level?: string | null
        }
        Update: {
          budget_range_max?: number | null
          budget_range_min?: number | null
          completed_at?: string | null
          created_at?: string | null
          currency?: string | null
          id?: string
          message_to_provider?: string | null
          provider_response?: string | null
          request_description?: string | null
          request_title?: string
          requested_delivery_date?: string | null
          requested_price?: number | null
          requester_id?: string
          responded_at?: string | null
          service_provider_id?: string
          service_type?: string | null
          status?: string | null
          updated_at?: string | null
          urgency_level?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "service_requests_service_provider_id_fkey"
            columns: ["service_provider_id"]
            isOneToOne: false
            referencedRelation: "service_providers"
            referencedColumns: ["id"]
          },
        ]
      }
      site_views: {
        Row: {
          created_at: string | null
          id: string
          last_updated: string | null
          total_views: number | null
          year: number
        }
        Insert: {
          created_at?: string | null
          id?: string
          last_updated?: string | null
          total_views?: number | null
          year: number
        }
        Update: {
          created_at?: string | null
          id?: string
          last_updated?: string | null
          total_views?: number | null
          year?: number
        }
        Relationships: []
      }
      typing_indicators: {
        Row: {
          conversation_id: string | null
          id: string
          is_typing: boolean | null
          last_typing_at: string | null
          user_id: string | null
        }
        Insert: {
          conversation_id?: string | null
          id?: string
          is_typing?: boolean | null
          last_typing_at?: string | null
          user_id?: string | null
        }
        Update: {
          conversation_id?: string | null
          id?: string
          is_typing?: boolean | null
          last_typing_at?: string | null
          user_id?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "typing_indicators_conversation_id_fkey"
            columns: ["conversation_id"]
            isOneToOne: false
            referencedRelation: "conversations"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "typing_indicators_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      uploaded_tracks: {
        Row: {
          actionable_recommendations: Json | null
          analysis_json: Json | null
          analysis_quality: string | null
          analysis_version: string | null
          arousal: number | null
          artist_id: string | null
          artistic_insights: Json | null
          avg_similarity: number | null
          bpm: number | null
          complete_analysis_json: Json | null
          created_at: string | null
          duration: number | null
          emotional_category: string | null
          energy: number | null
          file_size_bytes: number | null
          file_url: string
          filename: string | null
          gemini_insights_json: Json | null
          id: string
          is_saved: boolean | null
          key: string | null
          last_analysis_date: string | null
          libraries_used: Json | null
          loudness: number | null
          market_positioning: Json | null
          matched_artist_id: string | null
          mode: string | null
          music21_analysis: string | null
          onset_count: number | null
          pyaudio_beats_confidence: number | null
          pyaudio_bpm: number | null
          pyaudio_chroma_vector: Json | null
          pyaudio_dissonance: number | null
          pyaudio_energy_mean: number | null
          pyaudio_energy_std: number | null
          pyaudio_key: string | null
          pyaudio_key_confidence: number | null
          pyaudio_mfcc_features: Json | null
          pyaudio_rhythm_clarity: number | null
          pyaudio_scale: string | null
          pyaudio_spectral_centroid: number | null
          pyaudio_spectral_contrast: number | null
          pyaudio_spectral_flux: number | null
          pyaudio_spectral_rolloff: number | null
          resonance_json: Json | null
          resonance_score: number | null
          similar_artists: Json | null
          similarity_json: Json | null
          similarity_score: number | null
          spectral_contrast: Json | null
          style_consistency: number | null
          technical_analysis: Json | null
          track_summary: Json | null
          updated_at: string | null
          uploaded_at: string | null
          valence: number | null
        }
        Insert: {
          actionable_recommendations?: Json | null
          analysis_json?: Json | null
          analysis_quality?: string | null
          analysis_version?: string | null
          arousal?: number | null
          artist_id?: string | null
          artistic_insights?: Json | null
          avg_similarity?: number | null
          bpm?: number | null
          complete_analysis_json?: Json | null
          created_at?: string | null
          duration?: number | null
          emotional_category?: string | null
          energy?: number | null
          file_size_bytes?: number | null
          file_url: string
          filename?: string | null
          gemini_insights_json?: Json | null
          id?: string
          is_saved?: boolean | null
          key?: string | null
          last_analysis_date?: string | null
          libraries_used?: Json | null
          loudness?: number | null
          market_positioning?: Json | null
          matched_artist_id?: string | null
          mode?: string | null
          music21_analysis?: string | null
          onset_count?: number | null
          pyaudio_beats_confidence?: number | null
          pyaudio_bpm?: number | null
          pyaudio_chroma_vector?: Json | null
          pyaudio_dissonance?: number | null
          pyaudio_energy_mean?: number | null
          pyaudio_energy_std?: number | null
          pyaudio_key?: string | null
          pyaudio_key_confidence?: number | null
          pyaudio_mfcc_features?: Json | null
          pyaudio_rhythm_clarity?: number | null
          pyaudio_scale?: string | null
          pyaudio_spectral_centroid?: number | null
          pyaudio_spectral_contrast?: number | null
          pyaudio_spectral_flux?: number | null
          pyaudio_spectral_rolloff?: number | null
          resonance_json?: Json | null
          resonance_score?: number | null
          similar_artists?: Json | null
          similarity_json?: Json | null
          similarity_score?: number | null
          spectral_contrast?: Json | null
          style_consistency?: number | null
          technical_analysis?: Json | null
          track_summary?: Json | null
          updated_at?: string | null
          uploaded_at?: string | null
          valence?: number | null
        }
        Update: {
          actionable_recommendations?: Json | null
          analysis_json?: Json | null
          analysis_quality?: string | null
          analysis_version?: string | null
          arousal?: number | null
          artist_id?: string | null
          artistic_insights?: Json | null
          avg_similarity?: number | null
          bpm?: number | null
          complete_analysis_json?: Json | null
          created_at?: string | null
          duration?: number | null
          emotional_category?: string | null
          energy?: number | null
          file_size_bytes?: number | null
          file_url?: string
          filename?: string | null
          gemini_insights_json?: Json | null
          id?: string
          is_saved?: boolean | null
          key?: string | null
          last_analysis_date?: string | null
          libraries_used?: Json | null
          loudness?: number | null
          market_positioning?: Json | null
          matched_artist_id?: string | null
          mode?: string | null
          music21_analysis?: string | null
          onset_count?: number | null
          pyaudio_beats_confidence?: number | null
          pyaudio_bpm?: number | null
          pyaudio_chroma_vector?: Json | null
          pyaudio_dissonance?: number | null
          pyaudio_energy_mean?: number | null
          pyaudio_energy_std?: number | null
          pyaudio_key?: string | null
          pyaudio_key_confidence?: number | null
          pyaudio_mfcc_features?: Json | null
          pyaudio_rhythm_clarity?: number | null
          pyaudio_scale?: string | null
          pyaudio_spectral_centroid?: number | null
          pyaudio_spectral_contrast?: number | null
          pyaudio_spectral_flux?: number | null
          pyaudio_spectral_rolloff?: number | null
          resonance_json?: Json | null
          resonance_score?: number | null
          similar_artists?: Json | null
          similarity_json?: Json | null
          similarity_score?: number | null
          spectral_contrast?: Json | null
          style_consistency?: number | null
          technical_analysis?: Json | null
          track_summary?: Json | null
          updated_at?: string | null
          uploaded_at?: string | null
          valence?: number | null
        }
        Relationships: [
          {
            foreignKeyName: "uploaded_tracks_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uploaded_tracks_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uploaded_tracks_matched_artist_id_fkey"
            columns: ["matched_artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "uploaded_tracks_matched_artist_id_fkey"
            columns: ["matched_artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      user_follows: {
        Row: {
          created_at: string | null
          follower_id: string
          following_id: string
          id: string
        }
        Insert: {
          created_at?: string | null
          follower_id: string
          following_id: string
          id?: string
        }
        Update: {
          created_at?: string | null
          follower_id?: string
          following_id?: string
          id?: string
        }
        Relationships: []
      }
      user_social_profiles: {
        Row: {
          avatar_url: string | null
          bio: string | null
          created_at: string | null
          id: string
          is_verified: boolean | null
          updated_at: string | null
          user_id: string | null
          user_type: string | null
        }
        Insert: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          updated_at?: string | null
          user_id?: string | null
          user_type?: string | null
        }
        Update: {
          avatar_url?: string | null
          bio?: string | null
          created_at?: string | null
          id?: string
          is_verified?: boolean | null
          updated_at?: string | null
          user_id?: string | null
          user_type?: string | null
        }
        Relationships: []
      }
      users: {
        Row: {
          avatar: string | null
          created_at: string | null
          email: string
          id: string
          last_name_change: string | null
          name: string
          phone: string | null
          role: string | null
          updated_at: string | null
        }
        Insert: {
          avatar?: string | null
          created_at?: string | null
          email: string
          id?: string
          last_name_change?: string | null
          name: string
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Update: {
          avatar?: string | null
          created_at?: string | null
          email?: string
          id?: string
          last_name_change?: string | null
          name?: string
          phone?: string | null
          role?: string | null
          updated_at?: string | null
        }
        Relationships: []
      }
      venue_recommendations: {
        Row: {
          address: string | null
          artist_id: string | null
          city: string | null
          created_at: string | null
          google_place_id: string | null
          id: string
          relevance_score: number | null
          venue_name: string | null
        }
        Insert: {
          address?: string | null
          artist_id?: string | null
          city?: string | null
          created_at?: string | null
          google_place_id?: string | null
          id?: string
          relevance_score?: number | null
          venue_name?: string | null
        }
        Update: {
          address?: string | null
          artist_id?: string | null
          city?: string | null
          created_at?: string | null
          google_place_id?: string | null
          id?: string
          relevance_score?: number | null
          venue_name?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "venue_recommendations_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "venue_recommendations_artist_id_fkey"
            columns: ["artist_id"]
            isOneToOne: false
            referencedRelation: "artist_profiles_with_highlights"
            referencedColumns: ["id"]
          },
        ]
      }
      work_submissions: {
        Row: {
          client_feedback: string | null
          client_id: string
          created_at: string | null
          description: string
          file_count: number | null
          file_urls: string[]
          id: string
          payment_amount: number | null
          payment_intent_id: string | null
          payment_required: boolean | null
          payment_status: string | null
          project_request_id: string | null
          reviewed_at: string | null
          service_provider_id: string
          status: string | null
          submission_notes: string | null
          submission_type: string | null
          submitted_at: string | null
          title: string
          total_size_mb: number | null
          updated_at: string | null
        }
        Insert: {
          client_feedback?: string | null
          client_id: string
          created_at?: string | null
          description: string
          file_count?: number | null
          file_urls?: string[]
          id?: string
          payment_amount?: number | null
          payment_intent_id?: string | null
          payment_required?: boolean | null
          payment_status?: string | null
          project_request_id?: string | null
          reviewed_at?: string | null
          service_provider_id: string
          status?: string | null
          submission_notes?: string | null
          submission_type?: string | null
          submitted_at?: string | null
          title: string
          total_size_mb?: number | null
          updated_at?: string | null
        }
        Update: {
          client_feedback?: string | null
          client_id?: string
          created_at?: string | null
          description?: string
          file_count?: number | null
          file_urls?: string[]
          id?: string
          payment_amount?: number | null
          payment_intent_id?: string | null
          payment_required?: boolean | null
          payment_status?: string | null
          project_request_id?: string | null
          reviewed_at?: string | null
          service_provider_id?: string
          status?: string | null
          submission_notes?: string | null
          submission_type?: string | null
          submitted_at?: string | null
          title?: string
          total_size_mb?: number | null
          updated_at?: string | null
        }
        Relationships: [
          {
            foreignKeyName: "work_submissions_project_request_id_fkey"
            columns: ["project_request_id"]
            isOneToOne: false
            referencedRelation: "project_requests"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Views: {
      artist_profiles_with_highlights: {
        Row: {
          artist_name: string | null
          banner_photo: string | null
          bio: string | null
          biography: string | null
          career_highlights: Json | null
          created_at: string | null
          email: string | null
          future_releases: Json | null
          genre: string[] | null
          id: string | null
          influences: string | null
          instagram_handle: string | null
          is_verified: boolean | null
          location: string | null
          monthly_listeners: number | null
          musical_style: string | null
          profile_photo: string | null
          social_links: Json | null
          spotify_artist_id: string | null
          spotify_data: Json | null
          spotify_embed_urls: Json | null
          spotify_profile_url: string | null
          status: string | null
          success_rate: number | null
          total_streams: number | null
          twitter_handle: string | null
          updated_at: string | null
          user_id: string | null
          website_url: string | null
          youtube_channel_id: string | null
        }
        Relationships: [
          {
            foreignKeyName: "artist_profiles_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: true
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      comments_with_users: {
        Row: {
          content: string | null
          created_at: string | null
          id: string | null
          is_active: boolean | null
          parent_comment_id: string | null
          post_id: string | null
          updated_at: string | null
          user_avatar: string | null
          user_id: string | null
          user_name: string | null
          user_role: string | null
        }
        Relationships: [
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_parent_comment_id_fkey"
            columns: ["parent_comment_id"]
            isOneToOne: false
            referencedRelation: "comments_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_combined_media"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_post_id_fkey"
            columns: ["post_id"]
            isOneToOne: false
            referencedRelation: "posts_with_users"
            referencedColumns: ["id"]
          },
          {
            foreignKeyName: "comments_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      financial_profiles_view: {
        Row: {
          budget_items: Json | null
          cash_flow_data: Json | null
          created_at: string | null
          email: string | null
          financial_goals: Json | null
          financial_health: Json | null
          id: string | null
          revenue_estimates: Json | null
          roi_data: Json | null
          updated_at: string | null
          user_id: string | null
        }
        Relationships: []
      }
      posts_with_combined_media: {
        Row: {
          audio_url: string | null
          combined_media_urls: string[] | null
          comments_count: number | null
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          image_url: string | null
          is_active: boolean | null
          is_featured: boolean | null
          likes_count: number | null
          media_urls: string[] | null
          music_url: string | null
          post_type: string | null
          price_max: number | null
          price_min: number | null
          service_category: string | null
          shares_count: number | null
          tags: string[] | null
          timeline_days: number | null
          timeline_description: string | null
          title: string | null
          updated_at: string | null
          user_avatar: string | null
          user_id: string | null
          user_name: string | null
          video_url: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
      posts_with_users: {
        Row: {
          content: string | null
          created_at: string | null
          description: string | null
          id: string | null
          media_urls: string[] | null
          post_type: string | null
          price_max: number | null
          price_min: number | null
          tags: string[] | null
          title: string | null
          user_avatar: string | null
          user_id: string | null
          user_name: string | null
        }
        Relationships: [
          {
            foreignKeyName: "posts_user_id_fkey"
            columns: ["user_id"]
            isOneToOne: false
            referencedRelation: "users"
            referencedColumns: ["id"]
          },
        ]
      }
    }
    Functions: {
      can_download_delivery: {
        Args: { p_delivery_id: string; p_user_id: string }
        Returns: boolean
      }
      create_message_storage_folders: { Args: never; Returns: undefined }
      create_negotiation: {
        Args: {
          p_message?: string
          p_negotiator_id: string
          p_negotiator_type: string
          p_project_request_id: string
          p_proposed_price: number
          p_proposed_terms?: string
          p_proposed_timeline?: string
        }
        Returns: string
      }
      create_post: {
        Args: {
          p_content?: Json
          p_description?: string
          p_media_urls?: string[]
          p_post_type?: string
          p_price_max?: number
          p_price_min?: number
          p_service_category?: string
          p_tags?: string[]
          p_timeline_days?: number
          p_timeline_description?: string
          p_title?: string
          p_user_id: string
        }
        Returns: string
      }
      create_project_agreement: {
        Args: {
          p_final_price: number
          p_final_terms?: string
          p_final_timeline: string
          p_project_request_id: string
        }
        Returns: string
      }
      create_project_delivery: {
        Args: {
          p_delivery_notes?: string
          p_description: string
          p_file_urls: string[]
          p_project_request_id: string
          p_title: string
        }
        Returns: string
      }
      create_project_payment: {
        Args: {
          p_amount: number
          p_payment_method?: string
          p_project_request_id: string
        }
        Returns: string
      }
      create_project_request: {
        Args: {
          p_additional_requirements?: string
          p_budget_range?: string
          p_client_id: string
          p_message?: string
          p_project_description: string
          p_revision_rounds?: number
          p_service_provider_id: string
          p_service_type: string
          p_timeline?: string
          p_urgent_delivery?: boolean
        }
        Returns: string
      }
      create_project_request_simple: {
        Args: {
          p_additional_requirements?: string
          p_budget_range?: string
          p_client_id: string
          p_message?: string
          p_project_description: string
          p_revision_rounds?: number
          p_service_provider_id: string
          p_service_type: string
          p_timeline?: string
          p_urgent_delivery?: boolean
        }
        Returns: string
      }
      create_revision_request: {
        Args: {
          p_delivery_id: string
          p_due_date?: string
          p_feedback: string
          p_project_request_id: string
        }
        Returns: string
      }
      create_work_submission: {
        Args: {
          file_urls: string[]
          notes?: string
          payment_amount?: number
          provider_id: string
          request_id: string
          submission_description: string
          submission_title: string
          submission_type: string
        }
        Returns: Json
      }
      follow_user: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: Json
      }
      follow_user_mobile: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: Json
      }
      get_all_posts_with_media: {
        Args: { offset_val?: number; post_limit?: number }
        Returns: {
          content: string
          created_at: string
          description: string
          id: string
          image_url: string
          is_active: boolean
          is_featured: boolean
          likes_count: number
          media_urls: string[]
          music_url: string
          post_type: string
          tags: string[]
          title: string
          updated_at: string
          user_avatar: string
          user_id: string
          user_name: string
        }[]
      }
      get_complete_user_profile: { Args: { user_uuid: string }; Returns: Json }
      get_conversation_messages: {
        Args: {
          p_conversation_id: string
          p_limit?: number
          p_offset?: number
          p_user_id: string
        }
        Returns: {
          content: string
          created_at: string
          edited_at: string
          is_edited: boolean
          is_own_message: boolean
          message_id: string
          message_status: string
          message_type: string
          reactions: Json
          reply_preview: string
          reply_to_id: string
          sender_avatar: string
          sender_id: string
          sender_name: string
        }[]
      }
      get_follower_count: { Args: { user_id: string }; Returns: number }
      get_follower_count_mobile: { Args: { user_id: string }; Returns: number }
      get_following_count: { Args: { user_id: string }; Returns: number }
      get_following_count_mobile: { Args: { user_id: string }; Returns: number }
      get_message_attachment_url: {
        Args: {
          p_bucket_name: string
          p_filename: string
          p_recipient_id: string
          p_sender_id: string
        }
        Returns: string
      }
      get_or_create_conversation:
        | { Args: { p_user1_id: string; p_user2_id: string }; Returns: string }
        | {
            Args: {
              p_conversation_type?: string
              p_user1_id: string
              p_user2_id: string
            }
            Returns: string
          }
      get_posts_with_likes: {
        Args: {
          p_category?: string
          p_limit?: number
          p_max_price?: number
          p_offset?: number
          p_user_id?: string
        }
        Returns: {
          content: Json
          created_at: string
          description: string
          is_featured: boolean
          is_verified: boolean
          like_count: number
          media_urls: string[]
          post_id: string
          post_type: string
          price_max: number
          price_min: number
          tags: string[]
          timeline_days: number
          timeline_description: string
          title: string
          updated_at: string
          user_avatar: string
          user_id: string
          user_liked: boolean
          user_name: string
          user_type: string
        }[]
      }
      get_project_request_details: {
        Args: { p_request_id: string }
        Returns: {
          budget_range: string
          client_id: string
          created_at: string
          id: string
          project_description: string
          provider_business_name: string
          provider_name: string
          service_provider_id: string
          service_type: string
          status: string
          timeline: string
          title: string
          updated_at: string
        }[]
      }
      get_project_workflow_status: {
        Args: { p_request_id: string }
        Returns: Json
      }
      get_provider_project_requests: {
        Args: { p_provider_id: string }
        Returns: {
          additional_requirements: string
          budget_range: string
          client_id: string
          created_at: string
          message: string
          project_description: string
          provider_business_name: string
          provider_name: string
          request_id: string
          revision_rounds: number
          service_provider_id: string
          service_type: string
          status: string
          timeline: string
          updated_at: string
          urgent_delivery: boolean
        }[]
      }
      get_provider_with_details: {
        Args: { provider_id: string }
        Returns: Json
      }
      get_service_provider_simple_average_rating: {
        Args: { provider_id: string }
        Returns: number
      }
      get_service_provider_simple_review_count: {
        Args: { provider_id: string }
        Returns: number
      }
      get_service_provider_with_specializations: {
        Args: { provider_id: string }
        Returns: Json
      }
      get_service_providers_by_category: {
        Args: {
          p_limit?: number
          p_location?: string
          p_offset?: number
          p_service_type?: string
        }
        Returns: {
          availability_status: string
          business_name: string
          currency: string
          daily_rate: number
          description: string
          hourly_rate: number
          is_verified: boolean
          location: string
          project_rate: number
          rating: number
          response_time_hours: number
          service_type: string
          total_reviews: number
          user_avatar: string
          user_id: string
          user_name: string
        }[]
      }
      get_user_avatar_url: { Args: { p_user_id: string }; Returns: string }
      get_user_conversations: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          conversation_id: string
          conversation_type: string
          is_archived: boolean
          last_message_at: string
          last_message_preview: string
          other_user_avatar: string
          other_user_id: string
          other_user_name: string
          other_user_type: string
          unread_count: number
        }[]
      }
      get_user_feed: {
        Args: { p_limit?: number; p_offset?: number; p_user_id: string }
        Returns: {
          content: Json
          created_at: string
          description: string
          is_featured: boolean
          is_verified: boolean
          like_count: number
          media_urls: string[]
          post_id: string
          post_type: string
          price_max: number
          price_min: number
          tags: string[]
          timeline_days: number
          timeline_description: string
          title: string
          updated_at: string
          user_avatar: string
          user_id: string
          user_liked: boolean
          user_name: string
          user_type: string
        }[]
      }
      get_user_posts_with_media: {
        Args: { post_limit?: number; user_uuid: string }
        Returns: {
          content: string
          created_at: string
          description: string
          id: string
          image_url: string
          is_active: boolean
          is_featured: boolean
          likes_count: number
          media_urls: string[]
          music_url: string
          post_type: string
          tags: string[]
          title: string
          updated_at: string
          user_id: string
        }[]
      }
      get_user_project_requests: {
        Args: { p_user_id: string }
        Returns: {
          budget_range: string
          client_id: string
          created_at: string
          project_description: string
          provider_business_name: string
          provider_name: string
          request_id: string
          service_provider_id: string
          service_type: string
          status: string
          timeline: string
        }[]
      }
      get_user_quick_stats: { Args: { user_uuid: string }; Returns: Json }
      get_user_relationships: {
        Args: { limit_count?: number; user_uuid: string }
        Returns: Json
      }
      is_following: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: boolean
      }
      is_following_mobile: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: boolean
      }
      log_delivery_download: {
        Args: {
          p_delivery_id: string
          p_download_type: string
          p_file_id: string
          p_ip_address?: unknown
          p_user_agent?: string
          p_user_id: string
        }
        Returns: boolean
      }
      mark_messages_as_read: {
        Args: { p_conversation_id: string; p_user_id: string }
        Returns: number
      }
      process_simple_payment: {
        Args: {
          p_amount_paid: number
          p_client_id: string
          p_payment_intent_id: string
          p_provider_id: string
          p_submission_id: string
        }
        Returns: Json
      }
      request_delivery_revision: {
        Args: {
          p_client_id: string
          p_delivery_id: string
          p_priority?: string
          p_revision_notes: string
        }
        Returns: string
      }
      search_users_to_message: {
        Args: { p_limit?: number; p_search_term: string; p_user_id: string }
        Returns: {
          business_name: string
          can_message: boolean
          is_verified: boolean
          location: string
          rating: number
          service_type: string
          user_avatar: string
          user_id: string
          user_name: string
          user_type: string
        }[]
      }
      send_message: {
        Args: {
          p_content: string
          p_conversation_id: string
          p_message_type?: string
          p_metadata?: Json
          p_reply_to_id?: string
          p_sender_id: string
        }
        Returns: string
      }
      send_project_notification: {
        Args: {
          p_message: string
          p_notification_type: Database["public"]["Enums"]["notification_type"]
          p_project_request_id: string
          p_title: string
        }
        Returns: string
      }
      toggle_follow: {
        Args: { p_follower_id: string; p_following_id: string }
        Returns: {
          is_following: boolean
        }[]
      }
      toggle_post_like: {
        Args: { p_post_id: string; p_user_id: string }
        Returns: boolean
      }
      unfollow_user: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: Json
      }
      unfollow_user_mobile: {
        Args: { follower_user_id: string; following_user_id: string }
        Returns: Json
      }
      update_artist_career_highlights: {
        Args: { p_artist_profile_id: string; p_highlights: Json }
        Returns: undefined
      }
      update_typing_indicator: {
        Args: {
          p_conversation_id: string
          p_is_typing: boolean
          p_user_id: string
        }
        Returns: undefined
      }
      user_owns_service_provider: {
        Args: { provider_id: string }
        Returns: boolean
      }
    }
    Enums: {
      comment_status: "approved" | "pending" | "rejected" | "removed"
      notification_type:
        | "request_received"
        | "request_accepted"
        | "request_rejected"
        | "price_proposed"
        | "agreement_created"
        | "payment_required"
        | "payment_completed"
      post_status: "approved" | "pending" | "rejected" | "removed"
      service_provider_type:
        | "producer"
        | "video_editor"
        | "sound_engineer"
        | "mixing_engineer"
        | "mastering_engineer"
        | "songwriter"
        | "musician"
        | "photographer"
        | "graphic_designer"
        | "marketing_specialist"
      service_status: "pending" | "approved" | "rejected" | "suspended"
      verification_level: "basic" | "verified" | "premium"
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
      comment_status: ["approved", "pending", "rejected", "removed"],
      notification_type: [
        "request_received",
        "request_accepted",
        "request_rejected",
        "price_proposed",
        "agreement_created",
        "payment_required",
        "payment_completed",
      ],
      post_status: ["approved", "pending", "rejected", "removed"],
      service_provider_type: [
        "producer",
        "video_editor",
        "sound_engineer",
        "mixing_engineer",
        "mastering_engineer",
        "songwriter",
        "musician",
        "photographer",
        "graphic_designer",
        "marketing_specialist",
      ],
      service_status: ["pending", "approved", "rejected", "suspended"],
      verification_level: ["basic", "verified", "premium"],
    },
  },
} as const

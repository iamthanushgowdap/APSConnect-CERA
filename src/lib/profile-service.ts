import { supabase } from '@/lib/supabase';
import type { UserProfile } from '@/types';

// Utility function for clean error logging
const logError = (message: string, error: any) => {
  if (error?.message || error?.code) {
    console.warn(`${message}:`, error.code || error.message);
  } else if (Object.keys(error || {}).length > 0) {
    console.warn(`${message}:`, error);
  }
  // Don't log completely empty error objects
};

export const ProfileService = {
  async getProfile(uid: string): Promise<UserProfile | null> {
    try {
      const { data, error } = await supabase
        .from('user_profiles')
        .select('*')
        .eq('id', uid)
        .single();

      if (error) {
        // Only log meaningful errors, not empty objects
        logError('Profile fetch warning', error);
        return null;
      }
      return data;
    } catch (error: any) {
      // Only log actual errors, not empty objects
      logError('Profile service error', error);
      return null;
    }
  },

  async cacheProfile(profile: UserProfile): Promise<void> {
    try {
      // Allowlist only safe user-editable fields (never upsert role/is_approved from client cache)
      const safeProfile: Record<string, any> = {
        id: profile.id,
        full_name: profile.full_name,
        avatar_url: profile.avatar_url,
        phone: profile.phone,
        pronouns: profile.pronouns,
        bio: profile.bio,
        address: profile.address,
        linkedin_url: profile.linkedin_url,
        github_url: profile.github_url,
        portfolio_url: profile.portfolio_url,
        updated_at: new Date().toISOString(),
      };
      Object.keys(safeProfile).forEach((k) => {
        if (safeProfile[k] === undefined) delete safeProfile[k];
      });

      const { error } = await supabase
        .from('user_profiles')
        .upsert(safeProfile);

      if (error) {
        logError('Profile cache error', error);
      }
    } catch (error: any) {
      logError('Profile caching exception', error);
    }
  },

  async migrateLocalStorageProfile(uid: string): Promise<void> {
    const localStorageKey = `apsconnect_user_${uid}`;
    const localProfile = localStorage.getItem(localStorageKey);

    if (localProfile) {
      try {
        const parsed = JSON.parse(localProfile);
        if (parsed && typeof parsed === 'object') {
          // Force id to match authenticated uid before caching
          await this.cacheProfile({ ...parsed, id: uid });
        }
        localStorage.removeItem(localStorageKey);
      } catch (error) {
        console.error('Migration failed for user:', uid, error);
      }
    }
  }
};

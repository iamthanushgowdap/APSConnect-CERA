"use client";

import React, { createContext, useContext, useState, useEffect, useRef, ReactNode } from 'react';
import type { UserRole, Branch, Semester, NotificationPreferences, Group } from '@/types';
import { supabase } from '@/lib/supabase';
import { checkAndGenerateNotifications } from '@/lib/notification-manager';
import { assignUserToGroups, getMyGroups } from '@/lib/groups-utils';

export interface User {
  uid: string;
  email: string | null;
  displayName: string | null;
  role: UserRole;
  branch?: Branch;
  usn?: string;
  assignedBranches?: Branch[];
  assignedSemesters?: Semester[];
  rejectionReason?: string;
  is_approved?: boolean;
  semester?: Semester;
  avatarDataUrl?: string;
  pronouns?: string;
  notificationPreferences?: NotificationPreferences;
  groups?: Group[];
}

interface AuthContextType {
  user: User | null;
  isLoading: boolean;
  signIn: (credentials: { username: string; password: string }) => Promise<User>;
  signOut: () => Promise<void>;
  updateUserContext: (updatedUser: User) => void;
}

const AuthContext = createContext<AuthContextType | undefined>(undefined);

const CACHE_KEY = 'aps_user_profile';
const CACHE_DURATION = 5 * 60 * 1000; // 5 minutes
const GROUPS_CACHE_DURATION = 2 * 60 * 1000; // 2 minutes
const AUTH_TIMEOUT_MS = 12000; // 12 seconds max per auth operation

interface CachedProfile {
  user: User;
  groupsTimestamp: number;
  timestamp: number;
}

function withTimeout<T>(promise: PromiseLike<T>, ms: number, label: string): Promise<T> {
  return new Promise<T>((resolve, reject) => {
    const timer = setTimeout(() => {
      reject(new Error(`${label} timed out after ${Math.round(ms / 1000)}s. Please check your connection and try again.`));
    }, ms);
    Promise.resolve(promise)
      .then((value) => {
        clearTimeout(timer);
        resolve(value);
      })
      .catch((err) => {
        clearTimeout(timer);
        reject(err);
      });
  });
}

function mapProfileToUser(profile: any): User {
  return {
    uid: profile.id,
    email: profile.email || null,
    displayName: profile.full_name || profile.email?.split('@')[0] || null,
    role: profile.role || 'student',
    usn: profile.usn || profile.student_id,
    branch: profile.branch || profile.department,
    semester: profile.semester || profile.year_of_study?.toString(),
    assignedBranches: profile.assigned_branches,
    assignedSemesters: profile.assigned_semesters,
    rejectionReason: profile.rejection_reason,
    is_approved: profile.is_approved,
    avatarDataUrl: profile.avatar_url,
    groups: [],
  };
}

export const AuthProvider = ({ children }: { children: ReactNode }) => {
  const [user, setUser] = useState<User | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const signingInRef = useRef(false);
  const activeUserIdRef = useRef<string | null>(null);

  const getCachedProfile = (): User | null => {
    try {
      const cached = localStorage.getItem(CACHE_KEY);
      if (!cached) return null;
      const parsed: CachedProfile = JSON.parse(cached);
      if (Date.now() - parsed.timestamp > CACHE_DURATION) {
        localStorage.removeItem(CACHE_KEY);
        return null;
      }
      return parsed.user;
    } catch {
      localStorage.removeItem(CACHE_KEY);
      return null;
    }
  };

  const shouldRefreshGroups = (): boolean => {
    try {
      const cachedData = localStorage.getItem(CACHE_KEY);
      if (!cachedData) return true;
      const parsed: CachedProfile = JSON.parse(cachedData);
      return Date.now() - (parsed.groupsTimestamp || 0) > GROUPS_CACHE_DURATION;
    } catch {
      return true;
    }
  };

  const setCachedProfile = (userData: User, groupsRefreshed = false) => {
    try {
      const existing = localStorage.getItem(CACHE_KEY);
      const existingCache: CachedProfile | null = existing ? JSON.parse(existing) : null;
      const cached: CachedProfile = {
        user: userData,
        groupsTimestamp: groupsRefreshed
          ? Date.now()
          : (existingCache?.groupsTimestamp || Date.now()),
        timestamp: Date.now(),
      };
      localStorage.setItem(CACHE_KEY, JSON.stringify(cached));
    } catch {
      // Ignore storage quota errors
    }
  };

  const clearCache = () => {
    try {
      localStorage.removeItem(CACHE_KEY);
    } catch {
      // Ignore
    }
  };

  const refreshGroupsInBackground = (userData: User) => {
    void getMyGroups(userData)
      .then((groups) => {
        const nextIds = groups.map((g) => g.id).sort().join(',');
        setUser((prev) => {
          if (!prev || prev.uid !== userData.uid) return prev;
          const prevIds = (prev.groups || []).map((g) => g.id).sort().join(',');
          if (prevIds === nextIds) return prev; // Keep exact same reference to avoid page reloads
          const updated = { ...prev, groups };
          setCachedProfile(updated, true);
          return updated;
        });
      })
      .catch(() => {
        // Non-fatal
      });
  };

  const fetchProfileRow = async (userId: string) => {
    return withTimeout(
      supabase
        .from('user_profiles')
        .select('id, email, full_name, role, branch, semester, department, year_of_study, usn, student_id, assigned_branches, assigned_semesters, rejection_reason, is_approved, avatar_url')
        .eq('id', userId)
        .maybeSingle(),
      AUTH_TIMEOUT_MS,
      'Loading user profile'
    );
  };

  const fetchProfile = async (userId: string, skipCache = false): Promise<User | null> => {
    try {
      if (!skipCache) {
        const cached = getCachedProfile();
        if (cached && cached.uid === userId && cached.email) {
          activeUserIdRef.current = cached.uid;
          setUser((prev) => (prev && prev.uid === cached.uid ? prev : cached));
          if (shouldRefreshGroups()) {
            refreshGroupsInBackground(cached);
          }
          return cached;
        }
      }

      const { data: profile, error } = await fetchProfileRow(userId);

      if (error) {
        console.error('Database error fetching profile:', error.message);
        return null;
      }

      if (!profile) {
        const basicUser: User = {
          uid: userId,
          email: null,
          displayName: null,
          role: 'student',
          is_approved: false,
          groups: [],
        };
        setUser(basicUser);
        return basicUser;
      }

      const userData = mapProfileToUser(profile);
      activeUserIdRef.current = userData.uid;
      setCachedProfile(userData, false);
      setUser(userData);

      // Load and sync groups asynchronously so login/navigation is instant
      refreshGroupsInBackground(userData);
      void assignUserToGroups(userData).catch(() => {});

      return userData;
    } catch (error) {
      console.error('Error fetching profile:', error);
      return null;
    }
  };

  useEffect(() => {
    let mounted = true;

    // Hard safety net so loading spinner can never hang forever
    const safetyTimeout = setTimeout(() => {
      if (mounted) {
        setIsLoading(false);
      }
    }, 10000);

    const initializeAuth = async () => {
      try {
        const { data: { session }, error } = await withTimeout(
          supabase.auth.getSession(),
          8000,
          'Session check'
        );

        if (!mounted) return;

        if (error || !session?.user) {
          clearCache();
          setUser(null);
          return;
        }

        const cachedUser = getCachedProfile();
        if (cachedUser && cachedUser.uid === session.user.id) {
          activeUserIdRef.current = cachedUser.uid;
          setUser(cachedUser);
          if (shouldRefreshGroups()) {
            refreshGroupsInBackground(cachedUser);
          }
          return;
        }

        await fetchProfile(session.user.id, true);
      } catch (err) {
        console.warn('Auth init issue:', err);
      } finally {
        if (mounted) {
          clearTimeout(safetyTimeout);
          setIsLoading(false);
        }
      }
    };

    void initializeAuth();

    // IMPORTANT: Keep onAuthStateChange synchronous — never await Supabase calls
    // directly inside this callback or it can deadlock on the internal auth lock.
    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (!mounted) return;

      if (event === 'SIGNED_OUT') {
        activeUserIdRef.current = null;
        setUser(null);
        clearCache();
        setIsLoading(false);
        return;
      }

      if (event === 'SIGNED_IN' && session?.user) {
        // Ignore redundant SIGNED_IN events fired on tab refocus for the same user
        if (signingInRef.current || activeUserIdRef.current === session.user.id) return;
        const uid = session.user.id;
        setTimeout(() => {
          if (mounted) {
            void fetchProfile(uid).finally(() => {
              if (mounted) setIsLoading(false);
            });
          }
        }, 0);
      }
    });

    return () => {
      mounted = false;
      clearTimeout(safetyTimeout);
      subscription.unsubscribe();
    };
  }, []);

  const signIn = async (credentials: { username: string; password: string }): Promise<User> => {
    const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL;
    const supabaseAnonKey = process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY;
    if (!supabaseUrl || !supabaseAnonKey || supabaseUrl.includes('placeholder.supabase.co')) {
      throw new Error('Authentication service is not configured. Missing Supabase environment variables.');
    }

    signingInRef.current = true;
    setIsLoading(true);

    try {
      const rawIdentifier = credentials.username.trim();
      let signedInUserId: string;
      let fallbackEmail = rawIdentifier.toLowerCase();

      if (!rawIdentifier.includes('@')) {
        // Authenticate USN securely on the server (avoids anon RLS blocks & email enumeration)
        const response = await withTimeout(
          fetch('/api/auth/usn-login', {
            method: 'POST',
            headers: { 'Content-Type': 'application/json' },
            body: JSON.stringify({
              usn: rawIdentifier.toUpperCase(),
              password: credentials.password,
            }),
          }),
          AUTH_TIMEOUT_MS,
          'Signing in with USN'
        );

        const payload = await response.json().catch(() => ({}));
        if (!response.ok || !payload?.session?.access_token || !payload?.session?.refresh_token) {
          throw new Error(payload?.error || 'Invalid USN or password.');
        }

        const { data: sessionData, error: sessionError } = await withTimeout(
          supabase.auth.setSession({
            access_token: payload.session.access_token,
            refresh_token: payload.session.refresh_token,
          }),
          AUTH_TIMEOUT_MS,
          'Finalizing session'
        );

        if (sessionError || !sessionData.user) {
          throw new Error(sessionError?.message || 'Login failed. Please try again.');
        }

        signedInUserId = sessionData.user.id;
        fallbackEmail = sessionData.user.email || fallbackEmail;
      } else {
        // Authenticate with email directly via Supabase
        const { data, error } = await withTimeout(
          supabase.auth.signInWithPassword({
            email: fallbackEmail,
            password: credentials.password,
          }),
          AUTH_TIMEOUT_MS,
          'Sign in'
        );

        if (error) throw new Error(error.message);
        if (!data.user) throw new Error('Login failed. Please try again.');

        signedInUserId = data.user.id;
        fallbackEmail = data.user.email || fallbackEmail;
      }

      // Single profile lookup (reused for both approval check and user context)
      const { data: profile, error: profileError } = await fetchProfileRow(signedInUserId);
      if (profileError) {
        throw new Error(`Failed to load profile: ${profileError.message}`);
      }

      if (profile?.role === 'student' && profile?.is_approved === false) {
        const reason = profile?.rejection_reason || 'Your account is pending approval.';
        await supabase.auth.signOut().catch(() => {});
        clearCache();
        throw new Error(`Account not approved: ${reason}`);
      }

      const userData: User = profile
        ? mapProfileToUser(profile)
        : {
            uid: signedInUserId,
            email: fallbackEmail,
            displayName: fallbackEmail.split('@')[0],
            role: 'student',
            is_approved: false,
            groups: [],
          };

      activeUserIdRef.current = userData.uid;
      setCachedProfile(userData, false);
      setUser(userData);

      // Fire background tasks without delaying redirect
      void assignUserToGroups(userData).catch(() => {});
      setTimeout(() => {
        void checkAndGenerateNotifications(userData);
      }, 2000);

      return userData;
    } finally {
      signingInRef.current = false;
      setIsLoading(false);
    }
  };

  const signOut = async () => {
    activeUserIdRef.current = null;
    setUser(null);
    clearCache();
    // Clear user-scoped/cached localStorage items so shared devices never leak previous user state
    try {
      localStorage.removeItem('apsconnect_notifications');
      localStorage.removeItem('notifications_failure_count');
      localStorage.removeItem('notification-prefs');
      for (let i = localStorage.length - 1; i >= 0; i--) {
        const k = localStorage.key(i);
        if (k && k.startsWith('apsconnect_user_')) {
          localStorage.removeItem(k);
        }
      }
    } catch {
      // Ignore storage errors
    }
    // Clear Service Worker CacheStorage so shared devices never retain cached API responses
    try {
      if (typeof window !== 'undefined' && 'caches' in window) {
        const cacheKeys = await caches.keys();
        await Promise.all(cacheKeys.map((k) => caches.delete(k)));
      }
    } catch {
      // Ignore cache cleanup errors
    }
    try {
      await withTimeout(supabase.auth.signOut(), 5000, 'Sign out');
    } catch {
      // Ignore background sign-out timeout
    }
  };

  const updateUserContext = (updatedUser: User) => {
    setUser(updatedUser);
    setCachedProfile(updatedUser);
  };

  return (
    <AuthContext.Provider value={{ user, isLoading, signIn, signOut, updateUserContext }}>
      {children}
    </AuthContext.Provider>
  );
};

export const useAuth = () => {
  const context = useContext(AuthContext);
  if (context === undefined) {
    throw new Error('useAuth must be used within an AuthProvider');
  }
  return context;
};

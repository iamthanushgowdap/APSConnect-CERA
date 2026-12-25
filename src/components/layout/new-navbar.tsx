"use client";

import Link from "next/link";
import { SiteConfig } from "@/config/site";
import { Button } from "@/components/ui/button";
import { usePathname, useRouter } from "next/navigation";
import { useAuth, User } from "@/components/auth-provider";
import React, { useEffect, useState, useCallback, Suspense, lazy } from 'react';
import type { Post, UserProfile, NotificationPreferences, Notification } from "@/types";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuLabel,
  DropdownMenuSeparator,
  DropdownMenuTrigger,
  DropdownMenuGroup,
} from "@/components/ui/dropdown-menu";
import { Sheet, SheetTrigger } from "@/components/ui/sheet";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { LogOut, LayoutDashboard, Settings, Newspaper, Home, UserCircle, Sun, Moon, BookOpen, CalendarClock, BarChart3, FilePlus2, Users, Users as UsersIcon, Bell } from "lucide-react";
import { supabase } from '@/lib/supabase';
import { getInitials } from "@/components/content/post-item-utils";
import { SimpleRotatingSpinner, DefaultSpinner } from "@/components/ui/loading-spinners";
import { NOTIFICATION_STORAGE_KEY } from "@/types";
import { ProfileService } from '@/lib/profile-service';
import GlassSurface from '@/components/ui/GlassSurface';
import {
  DEFAULT_MAINTENANCE_SETTINGS,
  MaintenanceSettings,
  getActiveMaintenanceFlags,
  normalizeMaintenanceSettings,
} from '@/lib/maintenance';

// Lazy load heavy components
const ThemeToggleButton = lazy(() => import("@/components/theme-toggle-button").then(mod => ({ default: mod.ThemeToggleButton })));
const NotificationCenter = lazy(() => import("@/components/notifications/notification-center").then(mod => ({ default: mod.NotificationCenter })));

interface SiteSettingsLogo {
  collegelogourl?: string;
}

const SITE_SETTINGS_STORAGE_KEY = 'apsconnect_site_settings_v1';

export function NewNavbar() {
  const pathname = usePathname();
  const router = useRouter();
  const { user, isLoading, signOut } = useAuth();
  const isShowcaseRoute =
    pathname === '/' ||
    pathname === '/departments' ||
    Boolean(pathname?.startsWith('/departments/')) ||
    pathname === '/naac';
  const [userAvatarUrl, setUserAvatarUrl] = useState<string | undefined>(undefined);
  const [unreadNotifications, setUnreadNotifications] = useState(0);
  const [notificationsDisabled, setNotificationsDisabled] = useState(false);
  const [isNotificationCenterOpen, setIsNotificationCenterOpen] = useState(false);
  const [collegeLogoUrl, setCollegeLogoUrl] = useState<string>('/college_logo.png');
  const [collegeName, setCollegeName] = useState<string>('APSConnect');
  const [maintenanceSettings, setMaintenanceSettings] = useState<MaintenanceSettings>(DEFAULT_MAINTENANCE_SETTINGS);

  const calculateUnreadNotifications = useCallback(async () => {
    if (!user) {
      setUnreadNotifications(0);
      return;
    }
    try {
      // Validate user before making database query
      if (!user?.uid) {
        console.warn('calculateUnreadNotifications: User or user.uid is not available');
        setUnreadNotifications(0);
        return;
      }

      // Count unread notifications from database
      let dbCount = 0;
      let error = null;

      try {
        const result = await supabase
          .from('notifications')
          .select('*', { count: 'exact', head: true })
          .eq('user_id', user.uid)
          .eq('read', false);

        dbCount = result.count || 0;
        error = result.error;
      } catch (dbError) {
        console.warn('Database query failed for notifications:', dbError);
        error = { message: 'Database connection failed', code: 'CONNECTION_ERROR' };
      }

      let totalUnread = dbCount || 0;

      // Also count unread notifications from localStorage
      try {
        const localNotifications = JSON.parse(localStorage.getItem('apsconnect_notifications') || '[]');
        const userLocalNotifications = localNotifications.filter((n: any) => n.user_id === user.uid);
        const unreadLocalCount = userLocalNotifications.filter((n: any) => !n.isRead && !n.read).length;
        totalUnread += unreadLocalCount;
      } catch (localStorageError) {
        console.error('Error counting localStorage notifications:', localStorageError);
      }

      if (error) {
        console.error('Error calculating unread notifications:', {
          message: error.message,
          details: error.details,
          hint: error.hint,
          code: error.code,
          userId: user.uid,
          table: 'notifications'
        });
        // Still set the count from localStorage if database fails
        setUnreadNotifications(totalUnread);
      } else {
        setUnreadNotifications(totalUnread);
        // Reset failure count on successful query
        localStorage.removeItem('notifications_failure_count');
        setNotificationsDisabled(false);
      }
    } catch (error) {
      console.error('Error in calculateUnreadNotifications:', error);
      // If notifications keep failing, disable the feature to prevent spam
      const failureCount = parseInt(localStorage.getItem('notifications_failure_count') || '0') + 1;
      localStorage.setItem('notifications_failure_count', failureCount.toString());

      if (failureCount >= 3) {
        console.warn('Notifications disabled due to persistent failures');
        setNotificationsDisabled(true);
        setUnreadNotifications(0);
      } else {
        setUnreadNotifications(0);
      }
    }
  }, [user]);

  useEffect(() => {
    if (isShowcaseRoute) return;
    const loadCollegeLogo = async () => {
      try {
        const result = await supabase
          .from('site_settings')
          .select('collegelogourl, collegename, maintenance_students, maintenance_faculty, maintenance_alumni, maintenance_cera_students, maintenance_message, maintenance_until')
          .limit(1)
          .maybeSingle();
        const data = result.data;
        const error = result.error;

        if (!error && data) {
          if (data.collegelogourl) {
            setCollegeLogoUrl(data.collegelogourl);
          }
          if (data.collegename) {
            setCollegeName(data.collegename);
          } else {
            setCollegeName('APSConnect');
          }
          setMaintenanceSettings(normalizeMaintenanceSettings(data));
        }
      } catch (error) {
        console.error('Error loading college logo:', error);
      }
    };

    loadCollegeLogo();

    const settingsChannel = supabase
      .channel('navbar_site_settings_maintenance')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings' },
        () => {
          void loadCollegeLogo();
        }
      )
      .subscribe();

    return () => {
      void supabase.removeChannel(settingsChannel);
    };
  }, [isShowcaseRoute]);

  useEffect(() => {
    if (isShowcaseRoute) return;
    const loadAvatar = async () => {
      if (user && typeof window !== 'undefined') {
        const userProfile = await ProfileService.getProfile(user.uid);
        if (userProfile?.avatar_url) {
          setUserAvatarUrl(userProfile.avatar_url);
          return;
        }

        const localProfileStr = localStorage.getItem(`apsconnect_user_${user.uid}`);
        if (localProfileStr) {
          const localProfile = JSON.parse(localProfileStr) as UserProfile;
          if (localProfile.avatar_url) {
            setUserAvatarUrl(localProfile.avatar_url);
            await ProfileService.cacheProfile(localProfile);
            return;
          }
        }

        setUserAvatarUrl(undefined);
      } else {
        setUserAvatarUrl(undefined);
      }
    };

    loadAvatar();
  }, [user, isShowcaseRoute]);

  useEffect(() => {
    if (isShowcaseRoute) return;
    const handleNotificationsUpdate = () => {
      calculateUnreadNotifications();
    };

    // Calculate initial count
    calculateUnreadNotifications();

    // Listen for notification updates from other components
    window.addEventListener('notificationsUpdated', handleNotificationsUpdate);

    // Subscribe to Realtime changes on notifications for live badge updates
    let channel: ReturnType<typeof supabase.channel> | null = null;
    if (user?.uid) {
      channel = supabase
        .channel(`navbar_notifications_${user.uid}`)
        .on(
          'postgres_changes',
          {
            event: '*',
            schema: 'public',
            table: 'notifications',
            filter: `user_id=eq.${user.uid}`,
          },
          () => {
            calculateUnreadNotifications();
          }
        )
        .subscribe();
    }

    return () => {
      window.removeEventListener('notificationsUpdated', handleNotificationsUpdate);
      if (channel) {
        supabase.removeChannel(channel);
      }
    };
  }, [calculateUnreadNotifications, user?.uid, isShowcaseRoute]);

  const getDashboardLink = () => {
    if (!user) return "/";

    switch (user.role) {
      case "admin":
        return "/admin";
      case "faculty":
        return "/faculty";
      case "alumni":
        return "/alumni";
      case "student":
      case "pending":
        return "/student";
      default:
        return "/dashboard";
    }
  };

  const handleLogout = async () => {
    router.push('/login');

    try {
      await signOut();
    } catch (error) {
      console.error('Logout failed:', error);
    }
  };

  const activeMaintenance = getActiveMaintenanceFlags(maintenanceSettings);
  const currentRole = user?.role?.toLowerCase();
  const isUserRolePaused =
    Boolean(currentRole) &&
    currentRole !== 'admin' &&
    (((currentRole === 'student' || currentRole === 'pending') && activeMaintenance.students) ||
      (currentRole === 'faculty' && activeMaintenance.faculty) ||
      (currentRole === 'alumni' && activeMaintenance.alumni));
  const isCeraPausedForStudent =
    (currentRole === 'student' || currentRole === 'pending') &&
    !activeMaintenance.students &&
    activeMaintenance.ceraStudents;

  if (isShowcaseRoute) {
    return null;
  }

  return (
    <header className="sticky top-3 sm:top-4 z-50 w-[94%] sm:w-[92%] mx-auto max-w-7xl rounded-2xl sm:rounded-3xl backdrop-blur-xl bg-white/80 dark:bg-zinc-900/75 border border-black/10 dark:border-white/15 shadow-lg">
      <div className="flex h-14 sm:h-16 w-full items-center justify-between gap-2 px-3 sm:px-5 lg:px-6">
          <div className="flex items-center space-x-3 shrink-0 min-w-0">
            <Link href={getDashboardLink()} className="flex items-center space-x-2.5 min-w-0" aria-label="Go to APSConnect Homepage">
              <img
                src={collegeLogoUrl || '/college_logo.png'}
                alt="College Logo"
                onError={() => {
                  if (collegeLogoUrl !== '/college_logo.png') {
                    setCollegeLogoUrl('/college_logo.png');
                  }
                }}
                className={`h-8 sm:h-9 w-auto max-w-[90px] sm:max-w-[120px] object-contain shrink-0 ${
                  (collegeLogoUrl || '/college_logo.png') === '/college_logo.png'
                    ? 'brightness-0 dark:invert'
                    : ''
                }`}
              />
              <span className="font-bold text-base sm:text-lg text-foreground dark:text-white truncate">
                {collegeName || 'APSConnect'}
              </span>
            </Link>
          </div>

          <nav className="hidden md:flex flex-1 items-center justify-center gap-3 lg:gap-6 text-sm font-medium min-w-0 px-2">
            {!isLoading && !isUserRolePaused && SiteConfig.mainNav
              .map((item) => {
                if (item.hideWhenLoggedIn && user) return null;
                if (item.protected && !user) return null;
                if (item.adminOnly && (!user || user.role !== 'admin')) return null;
                if (item.facultyOnly && (!user || user.role !== 'faculty')) return null;
                if (item.alumniOnly && (!user || user.role !== 'alumni')) return null;
                if (item.studentOnly && (!user || user.role !== 'student')) return null;
                const isCeraItem = item.href === '/cera' || item.href.startsWith('/cera/');
              return (
                  <Link
                      key={item.href}
                      href={item.href as any}
                      className={`transition-colors hover:text-primary relative flex items-center whitespace-nowrap ${
                        pathname === item.href ? "text-primary font-semibold" : "text-foreground/70"
                      } text-xs lg:text-sm`}
                      suppressHydrationWarning
                  >
                      {item.icon && <item.icon className="mr-1.5 h-4 w-4 shrink-0" />}
                      {item.title}
                      {isCeraItem && isCeraPausedForStudent && (
                        <span className="ml-1.5 rounded-full bg-amber-500/15 border border-amber-500/40 px-1.5 py-0.5 text-[10px] font-medium text-amber-700 dark:text-amber-300 leading-none">
                          Paused
                        </span>
                      )}
                  </Link>
              );
            })}
          </nav>

          <div className="flex items-center space-x-1 sm:space-x-2 shrink-0">
            {isLoading ? (
               <div className="flex items-center justify-center h-9 w-9">
                 <DefaultSpinner className="h-5 w-5 text-primary" />
               </div>
            ) : user ? (
              <>
              <Suspense fallback={<DefaultSpinner className="h-4 w-4 text-muted-foreground" />}>
                <ThemeToggleButton />
              </Suspense>

              {!notificationsDisabled && (
                <Sheet open={isNotificationCenterOpen} onOpenChange={(open: boolean) => {
                  setIsNotificationCenterOpen(open);
                }}>
                  <SheetTrigger asChild>
                    <Button variant="ghost" size="icon" className="relative">
                      <Bell className="h-5 w-5" />
                      {unreadNotifications > 0 && (
                        <span className="absolute top-1 right-1 flex h-4 w-4">
                          <span className="animate-ping absolute inline-flex h-full w-full rounded-full bg-destructive opacity-75"></span>
                          <span className="relative inline-flex rounded-full h-4 w-4 bg-destructive text-xs text-white items-center justify-center">
                            {unreadNotifications > 9 ? '9+' : unreadNotifications}
                          </span>
                        </span>
                      )}
                    </Button>
                  </SheetTrigger>
                  <Suspense fallback={<div className="p-4 text-center text-sm text-muted-foreground">Loading...</div>}>
                    <NotificationCenter user={user} onClose={() => setIsNotificationCenterOpen(false)} />
                  </Suspense>
                </Sheet>
              )}

              <DropdownMenu>
                <DropdownMenuTrigger asChild>
                  <Button variant="ghost" className="relative h-10 w-10 rounded-full" suppressHydrationWarning aria-label="User menu">
                    <Avatar className="h-9 w-9">
                      <AvatarImage src={userAvatarUrl || undefined} alt={user.displayName || "User Avatar"} data-ai-hint="person avatar" />
                      <AvatarFallback className="bg-muted text-muted-foreground">
                        {getInitials(user.displayName || user.email || user.usn)}
                      </AvatarFallback>
                    </Avatar>
                  </Button>
                </DropdownMenuTrigger>
                <DropdownMenuContent className="w-56" align="end" forceMount>
                  <DropdownMenuLabel className="font-normal">
                    <div className="flex flex-col space-y-1">
                      <p className="text-sm font-medium leading-none">{user.displayName || "User"}</p>
                      <p className="text-xs leading-none text-muted-foreground">
                        {user.email || user.usn} ({user.role})
                      </p>
                    </div>
                  </DropdownMenuLabel>
                  <DropdownMenuSeparator />
                  <DropdownMenuGroup>
                      <DropdownMenuItem asChild>
                      <Link href={getDashboardLink()} className="flex items-center">
                          <LayoutDashboard className="mr-2 h-4 w-4" />
                          <span>Dashboard</span>
                      </Link>
                      </DropdownMenuItem>
                       {user.role !== 'alumni' && (
                         <DropdownMenuItem asChild>
                          <Link href="/profiles" className="flex items-center">
                            <UsersIcon className="mr-2 h-4 w-4" />
                            <span>Profiles</span>
                          </Link>
                        </DropdownMenuItem>
                       )}
                       {(user.role === 'admin' || user.role === 'faculty' || user.role === 'student') && (
                        <DropdownMenuItem asChild>
                          <Link href="/clubs" className="flex items-center">
                            <UsersIcon className="mr-2 h-4 w-4" />
                            <span>Clubs</span>
                          </Link>
                        </DropdownMenuItem>
                      )}
                      <DropdownMenuItem asChild>
                      <Link href="/profile/settings" className="flex items-center">
                          <UserCircle className="mr-2 h-4 w-4" />
                          <span>Profile Settings</span>
                      </Link>
                      </DropdownMenuItem>
                  </DropdownMenuGroup>
                  <DropdownMenuSeparator />
                  <DropdownMenuItem onClick={handleLogout} className="flex items-center cursor-pointer">
                    <LogOut className="mr-2 h-4 w-4" />
                    <span>End Session</span>
                  </DropdownMenuItem>
                </DropdownMenuContent>
              </DropdownMenu>
              </>
            ) : (
              <>
                <Button asChild variant="outline" size="sm" suppressHydrationWarning>
                  <Link href="/login" suppressHydrationWarning>Login</Link>
                </Button>
                <Button asChild size="sm" suppressHydrationWarning>
                  <Link href="/register" suppressHydrationWarning>Register</Link>
                </Button>
                <Suspense fallback={<DefaultSpinner className="h-4 w-4 text-muted-foreground" />}>
                  <ThemeToggleButton />
                </Suspense>
              </>
            )}
          </div>
        </div>
    </header>
  );
}


"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import Link from 'next/link';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Label } from '@/components/ui/label';
import { Switch } from '@/components/ui/switch';
import { Badge } from '@/components/ui/badge';
import { Textarea } from '@/components/ui/textarea';
import { ShieldCheck, Settings, UploadCloud, Mail, Users, Globe, GraduationCap, Wrench, Bot, Briefcase, AlertTriangle, CheckCircle2, Clock } from 'lucide-react';
import { toDatetimeLocalValue } from '@/lib/maintenance';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { useToast } from '@/hooks/use-toast';
import { supabase } from '@/lib/supabase';

// Mock storage key for these new settings
const SITE_SETTINGS_STORAGE_KEY = 'apsconnect_site_settings_v1';

interface SiteSettingsData {
  id?: string;
  collegename?: string;
  collegelogourl?: string;
  contactemail?: string;
  socialfacebook?: string;
  socialtwitter?: string;
  sociallinkedin?: string;
  socialinstagram?: string;
  socialgithub?: string;
  enablealumnitransition?: boolean;
  maintenance_students?: boolean;
  maintenance_faculty?: boolean;
  maintenance_alumni?: boolean;
  maintenance_cera_students?: boolean;
  maintenance_message?: string;
  maintenance_until?: string | null;
  created_at?: string;
  updated_at?: string;
}

const defaultSiteSettings: Omit<SiteSettingsData, 'id' | 'created_at' | 'updated_at'> = {
  collegename: 'APS College',
  collegelogourl: '',
  contactemail: 'info@apsconnect.example.com',
  socialfacebook: '',
  socialtwitter: '',
  sociallinkedin: '',
  socialinstagram: '',
  socialgithub: '',
  enablealumnitransition: false,
  maintenance_students: false,
  maintenance_faculty: false,
  maintenance_alumni: false,
  maintenance_cera_students: false,
  maintenance_message: '',
  maintenance_until: null,
};

export default function AdminSettingsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const { toast } = useToast();
  const [pageLoading, setPageLoading] = useState(true);
  const [settings, setSettings] = useState<Omit<SiteSettingsData, 'id' | 'created_at' | 'updated_at'>>(defaultSiteSettings);
  const [isSaving, setIsSaving] = useState(false);
  const [eligible8thSemCount, setEligible8thSemCount] = useState<number | null>(null);

  useEffect(() => {
    if (!authLoading) {
      if (!user || user.role !== 'admin') {
        router.push(user ? '/dashboard' : '/login');
        return;
      }
      loadSettings();
    }
  }, [user, authLoading, router]);

  const loadSettings = async () => {
    try {
      // Try to load from Supabase first
      const [{ data, error }, eligibleRes] = await Promise.all([
        supabase
          .from('site_settings')
          .select('*')
          .maybeSingle(),
        supabase
          .from('user_profiles')
          .select('id', { count: 'exact', head: true })
          .eq('role', 'student')
          .eq('is_approved', true)
          .eq('semester', '8th Sem'),
      ]);

      if (!eligibleRes.error && typeof eligibleRes.count === 'number') {
        setEligible8thSemCount(eligibleRes.count);
      }

      if (error) {
        console.error('Error loading from Supabase:', error);
        // Fall back to localStorage
        if (typeof window !== 'undefined') {
          const storedSettings = localStorage.getItem(SITE_SETTINGS_STORAGE_KEY);
          if (storedSettings) {
            try {
              const localSettings = JSON.parse(storedSettings);
              setSettings({ ...defaultSiteSettings, ...localSettings });
            } catch (e) {
              console.error("Failed to parse localStorage settings:", e);
              setSettings(defaultSiteSettings);
            }
          } else {
            setSettings(defaultSiteSettings);
          }
        }
      } else if (data) {
        // Use Supabase data, merging with defaults for any missing fields
        setSettings({ ...defaultSiteSettings, ...data });
      } else {
        // No data found, use defaults
        setSettings(defaultSiteSettings);
      }
    } catch (error) {
      console.error('Error in loadSettings:', error);
      setSettings(defaultSiteSettings);
    } finally {
      setPageLoading(false);
    }
  };

  const saveToSupabase = async (settingsData: Omit<SiteSettingsData, 'id' | 'created_at' | 'updated_at'>) => {
    try {
      const record = {
        ...settingsData,
        updated_at: new Date().toISOString(),
      };

      // Update the single site_settings record (id is fixed UUID)
      const { data, error } = await supabase
        .from('site_settings')
        .update(record)
        .eq('id', '00000000-0000-0000-0000-000000000000')
        .select()
        .maybeSingle();

      if (error) {
        console.error('Error saving to Supabase:', error);
        throw error;
      }

      return data;
    } catch (error) {
      console.error('Error in saveToSupabase:', error);
      throw error;
    }
  };

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement | HTMLTextAreaElement>) => {
    const { name, value } = e.target;
    setSettings(prev => ({ ...prev, [name]: value }));
  };

  const handleSwitchChange = (name: keyof Omit<SiteSettingsData, 'id' | 'created_at' | 'updated_at'>, checked: boolean) => {
    setSettings(prev => ({ ...prev, [name]: checked }));
  };

  const handleLogoUpload = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      if (file.size > 2 * 1024 * 1024) { // 2MB limit
        toast({ title: "File too large", description: "Logo image must be less than 2MB.", variant: "destructive" });
        return;
      }
      if (!['image/png', 'image/jpeg', 'image/webp'].includes(file.type)) {
        toast({ title: "Invalid File Type", description: "Please upload a PNG, JPG, or WebP image.", variant: "destructive" });
        return;
      }
      const reader = new FileReader();
      reader.onloadend = () => {
        setSettings(prev => ({ ...prev, collegelogourl: reader.result as string }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleSaveChanges = async () => {
    setIsSaving(true);
    try {
      // Extract only the fields we want to save (excluding id, created_at, updated_at)
      const settingsToSave = {
        collegename: settings.collegename,
        collegelogourl: settings.collegelogourl,
        contactemail: settings.contactemail,
        socialfacebook: settings.socialfacebook,
        socialtwitter: settings.socialtwitter,
        sociallinkedin: settings.sociallinkedin,
        socialinstagram: settings.socialinstagram,
        socialgithub: settings.socialgithub,
        enablealumnitransition: settings.enablealumnitransition,
        maintenance_students: Boolean(settings.maintenance_students),
        maintenance_faculty: Boolean(settings.maintenance_faculty),
        maintenance_alumni: Boolean(settings.maintenance_alumni),
        maintenance_cera_students: Boolean(settings.maintenance_cera_students),
        maintenance_message: settings.maintenance_message || '',
        maintenance_until: settings.maintenance_until || null,
      };

      // Save to Supabase
      await saveToSupabase(settingsToSave);

      // Best-effort immutable audit log
      try {
        const { data: sessionData } = await supabase.auth.getSession();
        const token = sessionData.session?.access_token;
        const pausedLabels = [
          settingsToSave.maintenance_students ? 'Students' : null,
          settingsToSave.maintenance_faculty ? 'Faculty' : null,
          settingsToSave.maintenance_alumni ? 'Alumni' : null,
          settingsToSave.maintenance_cera_students ? 'CERA (Students)' : null,
        ].filter(Boolean);
        await fetch('/api/admin/audit-logs', {
          method: 'POST',
          headers: {
            'Content-Type': 'application/json',
            ...(token ? { Authorization: `Bearer ${token}` } : {}),
          },
          body: JSON.stringify({
            action: 'maintenance_updated',
            targetType: 'site_settings',
            targetId: 'global',
            summary: pausedLabels.length
              ? `Updated site settings — Maintenance active for: ${pausedLabels.join(', ')}`
              : 'Updated site settings — All systems online',
            metadata: {
              maintenance_students: settingsToSave.maintenance_students,
              maintenance_faculty: settingsToSave.maintenance_faculty,
              maintenance_alumni: settingsToSave.maintenance_alumni,
              maintenance_cera_students: settingsToSave.maintenance_cera_students,
              maintenance_until: settingsToSave.maintenance_until,
              maintenance_message: settingsToSave.maintenance_message,
            },
          }),
        });
      } catch {
        // Non-blocking audit log
      }

      // Also save to localStorage as backup
      if (typeof window !== 'undefined') {
        localStorage.setItem(SITE_SETTINGS_STORAGE_KEY, JSON.stringify(settingsToSave));
      }

      toast({
        title: "Settings Saved",
        description: "Site settings have been updated and synced across all users.",
        duration: 3000,
      });

      // Trigger real-time update by calling loadSettings to refresh from Supabase
      await loadSettings();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast({
        title: "Save Failed",
        description: "Failed to save settings. Please try again.",
        variant: "destructive",
        duration: 3000,
      });
    } finally {
      setIsSaving(false);
    }
  };

  // Set up real-time subscription
  useEffect(() => {
    if (!user || user.role !== 'admin') return;

    const channel = supabase
      .channel('site_settings_changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'site_settings'
        },
        (payload) => {
          console.log('Real-time settings update:', payload);
          if (payload.new) {
            setSettings(prev => ({ ...defaultSiteSettings, ...payload.new }));
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [user]);

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || user.role !== 'admin') {
    return (
      <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive text-xl sm:text-2xl">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-12 w-12 sm:h-16 sm:w-16 text-destructive mx-auto mb-4" />
            <p className="text-md sm:text-lg text-muted-foreground">You do not have permission to view this page.</p>
            <Link href="/dashboard"><Button variant="outline" className="mt-6">Go to Dashboard</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  const activeMaintenanceScopes = [
    settings.maintenance_students ? 'Students' : null,
    settings.maintenance_faculty ? 'Faculty' : null,
    settings.maintenance_alumni ? 'Alumni' : null,
    settings.maintenance_cera_students ? 'CERA (Students)' : null,
  ].filter(Boolean) as string[];

  const applyMaintenancePreset = (preset: {
    students: boolean;
    faculty: boolean;
    alumni: boolean;
    ceraStudents: boolean;
  }) => {
    setSettings((prev) => ({
      ...prev,
      maintenance_students: preset.students,
      maintenance_faculty: preset.faculty,
      maintenance_alumni: preset.alumni,
      maintenance_cera_students: preset.ceraStudents,
    }));
  };

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl space-y-8">
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="flex items-center gap-3 min-w-0">
          <Settings className="h-7 w-7 sm:h-8 sm:w-8 text-primary shrink-0" />
          <div className="min-w-0">
            <h1 className="text-2xl sm:text-3xl font-bold tracking-tight text-primary">Site Settings</h1>
            <p className="text-sm sm:text-base text-muted-foreground">
              Configure general application settings and preferences.
            </p>
          </div>
        </div>
        <Link href="/admin" className="w-full sm:w-auto">
          <Button variant="outline" className="w-full sm:w-auto">Back to Admin Dashboard</Button>
        </Link>
      </div>

      <div className="grid grid-cols-1 md:grid-cols-2 gap-8">
        {/* Column 1: General & Appearance */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">General & Appearance</CardTitle>
            <CardDescription>Manage basic site information and visual elements.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="collegename">College Name</Label>
              <Input
                id="collegename"
                name="collegename"
                type="text"
                placeholder="e.g., APS College of Engineering"
                value={settings.collegename || ''}
                onChange={handleInputChange}
              />
              <p className="text-xs text-muted-foreground">Display name for your college in the navbar.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="collegelogourl">College Logo</Label>
              <div className="flex items-center gap-4">
                {settings.collegelogourl && (
                  <img src={settings.collegelogourl} alt="College Logo Preview" className="h-16 w-auto border rounded bg-muted p-1" data-ai-hint="logo building" />
                )}
                <label htmlFor="logo-upload-input" className="flex-1 cursor-pointer">
                    <div className="flex items-center justify-center w-full p-2 border-2 border-dashed rounded-md hover:border-primary transition-colors">
                        <UploadCloud className="h-6 w-6 text-muted-foreground mr-2" />
                        <span className="text-sm text-muted-foreground">
                            {settings.collegelogourl ? 'Change logo' : 'Upload logo'}
                        </span>
                    </div>
                    <Input id="logo-upload-input" name="collegelogourl" type="file" className="sr-only" onChange={handleLogoUpload} accept="image/png, image/jpeg, image/svg+xml" />
                </label>
              </div>
              <p className="text-xs text-muted-foreground">Recommended: SVG or PNG format. Max 2MB.</p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="contactemail">Contact Email</Label>
              <Input
                id="contactemail"
                name="contactemail"
                type="email"
                placeholder="e.g., contact@apsconnect.example.com"
                value={settings.contactemail || ''}
                onChange={handleInputChange}
              />
              <p className="text-xs text-muted-foreground">Public contact email for inquiries.</p>
            </div>
          </CardContent>
        </Card>

        {/* Column 2: Functionality & Social */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle className="text-lg">Functionality & Social</CardTitle>
            <CardDescription>Control site features and link social media profiles.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
             <div className="flex items-center justify-between gap-3 p-3.5 border rounded-lg">
              <div className="space-y-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <Label htmlFor="enablealumnitransition" className="text-sm sm:text-base flex items-center gap-2">
                    <GraduationCap className="h-4 w-4 sm:h-5 sm:w-5 shrink-0"/>
                    Enable Alumni Transition
                  </Label>
                  {eligible8thSemCount !== null && (
                    <Badge variant="secondary" className="text-[11px]">
                      {eligible8thSemCount} eligible 8th Sem
                    </Badge>
                  )}
                </div>
                <p className="text-xs text-muted-foreground">Show &ldquo;Switch to Alumni&rdquo; option for approved 8th sem students on their dashboard.</p>
              </div>
              <Switch
                id="enablealumnitransition"
                checked={settings.enablealumnitransition}
                onCheckedChange={(checked) => handleSwitchChange('enablealumnitransition', checked)}
                className="shrink-0"
              />
            </div>

            <div className="space-y-4 pt-4 border-t">
                <h4 className="text-md font-semibold text-foreground flex items-center"><Globe className="mr-2 h-5 w-5"/> Social Media Links</h4>
                <div className="space-y-2">
                    <Label htmlFor="socialfacebook">Facebook URL</Label>
                    <Input id="socialfacebook" name="socialfacebook" placeholder="https://facebook.com/yourcollege" value={settings.socialfacebook || ''} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="socialtwitter">Twitter/X URL</Label>
                    <Input id="socialtwitter" name="socialtwitter" placeholder="https://twitter.com/yourcollege" value={settings.socialtwitter || ''} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="sociallinkedin">LinkedIn URL</Label>
                    <Input id="sociallinkedin" name="sociallinkedin" placeholder="https://linkedin.com/school/yourcollege" value={settings.sociallinkedin || ''} onChange={handleInputChange} />
                </div>
                 <div className="space-y-2">
                    <Label htmlFor="socialinstagram">Instagram URL</Label>
                    <Input id="socialinstagram" name="socialinstagram" placeholder="https://instagram.com/yourcollege" value={settings.socialinstagram || ''} onChange={handleInputChange} />
                </div>
                <div className="space-y-2">
                    <Label htmlFor="socialgithub">GitHub URL</Label>
                    <Input id="socialgithub" name="socialgithub" placeholder="https://github.com/yourcollege" value={settings.socialgithub || ''} onChange={handleInputChange} />
                </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Site Maintenance Card */}
      <Card className="shadow-lg border-amber-500/30">
        <CardHeader className="space-y-3">
          <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-2">
            <div className="flex items-center gap-2 min-w-0">
              <Wrench className="h-5 w-5 text-amber-600 dark:text-amber-400 shrink-0" />
              <CardTitle className="text-lg">Site Maintenance</CardTitle>
            </div>
            <div className="flex flex-wrap items-center gap-1.5">
              {activeMaintenanceScopes.length === 0 ? (
                <Badge className="bg-emerald-600/15 text-emerald-700 dark:text-emerald-300 border-emerald-600/30 hover:bg-emerald-600/15">
                  <CheckCircle2 className="h-3.5 w-3.5 mr-1" />
                  All Systems Online
                </Badge>
              ) : (
                activeMaintenanceScopes.map((label) => (
                  <Badge
                    key={label}
                    variant="destructive"
                    className="bg-amber-500/15 text-amber-800 dark:text-amber-300 border border-amber-500/40 hover:bg-amber-500/20"
                  >
                    <AlertTriangle className="h-3 w-3 mr-1" />
                    {label} Paused
                  </Badge>
                ))
              )}
            </div>
          </div>
          <CardDescription>
            Temporarily pause access for any single role, pair of roles, all three roles, or CERA AI for students.
            Admin access and the public website (Home, Departments, NAAC, APSConnect) always remain online.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Quick Presets */}
          <div className="space-y-2">
            <Label className="text-xs uppercase tracking-wider text-muted-foreground">Quick Presets</Label>
            <div className="flex flex-wrap gap-2">
              <Button
                type="button"
                variant={!settings.maintenance_students && !settings.maintenance_faculty && !settings.maintenance_alumni && !settings.maintenance_cera_students ? 'default' : 'outline'}
                size="sm"
                onClick={() => applyMaintenancePreset({ students: false, faculty: false, alumni: false, ceraStudents: false })}
              >
                All Online
              </Button>
              <Button
                type="button"
                variant={settings.maintenance_students && !settings.maintenance_faculty && !settings.maintenance_alumni ? 'default' : 'outline'}
                size="sm"
                onClick={() => applyMaintenancePreset({ students: true, faculty: false, alumni: false, ceraStudents: false })}
              >
                Students Only
              </Button>
              <Button
                type="button"
                variant={settings.maintenance_students && !settings.maintenance_faculty && settings.maintenance_alumni ? 'default' : 'outline'}
                size="sm"
                onClick={() => applyMaintenancePreset({ students: true, faculty: false, alumni: true, ceraStudents: false })}
              >
                Students + Alumni
              </Button>
              <Button
                type="button"
                variant={settings.maintenance_students && settings.maintenance_faculty && !settings.maintenance_alumni ? 'default' : 'outline'}
                size="sm"
                onClick={() => applyMaintenancePreset({ students: true, faculty: true, alumni: false, ceraStudents: false })}
              >
                Students + Faculty
              </Button>
              <Button
                type="button"
                variant={settings.maintenance_students && settings.maintenance_faculty && settings.maintenance_alumni ? 'default' : 'outline'}
                size="sm"
                onClick={() => applyMaintenancePreset({ students: true, faculty: true, alumni: true, ceraStudents: false })}
              >
                All 3 Roles
              </Button>
            </div>
          </div>

          {/* Individual Toggles */}
          <div className="grid grid-cols-1 md:grid-cols-2 gap-3 sm:gap-4">
            <div className="flex items-center justify-between gap-3 p-3.5 border rounded-lg">
              <div className="space-y-1 min-w-0">
                <Label htmlFor="maintenance_students" className="text-sm sm:text-base flex items-center gap-2">
                  <Users className="h-4 w-4 shrink-0 text-primary" />
                  Students Maintenance
                </Label>
                <p className="text-xs text-muted-foreground">Pause student portal access for students and pending accounts.</p>
              </div>
              <Switch
                id="maintenance_students"
                checked={Boolean(settings.maintenance_students)}
                onCheckedChange={(checked) => handleSwitchChange('maintenance_students', checked)}
                className="shrink-0"
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 border rounded-lg">
              <div className="space-y-1 min-w-0">
                <Label htmlFor="maintenance_faculty" className="text-sm sm:text-base flex items-center gap-2">
                  <Briefcase className="h-4 w-4 shrink-0 text-primary" />
                  Faculty Maintenance
                </Label>
                <p className="text-xs text-muted-foreground">Pause faculty portal dashboards and management pages.</p>
              </div>
              <Switch
                id="maintenance_faculty"
                checked={Boolean(settings.maintenance_faculty)}
                onCheckedChange={(checked) => handleSwitchChange('maintenance_faculty', checked)}
                className="shrink-0"
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 border rounded-lg">
              <div className="space-y-1 min-w-0">
                <Label htmlFor="maintenance_alumni" className="text-sm sm:text-base flex items-center gap-2">
                  <GraduationCap className="h-4 w-4 shrink-0 text-primary" />
                  Alumni Maintenance
                </Label>
                <p className="text-xs text-muted-foreground">Pause alumni portal pages independently or combined with other roles.</p>
              </div>
              <Switch
                id="maintenance_alumni"
                checked={Boolean(settings.maintenance_alumni)}
                onCheckedChange={(checked) => handleSwitchChange('maintenance_alumni', checked)}
                className="shrink-0"
              />
            </div>

            <div className="flex items-center justify-between gap-3 p-3.5 border rounded-lg">
              <div className="space-y-1 min-w-0">
                <Label htmlFor="maintenance_cera_students" className="text-sm sm:text-base flex items-center gap-2">
                  <Bot className="h-4 w-4 shrink-0 text-primary" />
                  Pause CERA AI (Students)
                </Label>
                <p className="text-xs text-muted-foreground">Block CERA UI and API queries for students while keeping the rest of the portal online.</p>
              </div>
              <Switch
                id="maintenance_cera_students"
                checked={Boolean(settings.maintenance_cera_students)}
                onCheckedChange={(checked) => handleSwitchChange('maintenance_cera_students', checked)}
                className="shrink-0"
              />
            </div>
          </div>

          {/* Custom Maintenance Message */}
          <div className="space-y-2">
            <Label htmlFor="maintenance_message">Custom Maintenance Message</Label>
            <Textarea
              id="maintenance_message"
              name="maintenance_message"
              rows={3}
              placeholder="e.g., Portal is under scheduled maintenance for semester upgrades. Please check back at 6:00 PM."
              value={settings.maintenance_message || ''}
              onChange={handleInputChange}
            />
            <p className="text-xs text-muted-foreground">
              Shown to affected users when maintenance is active. Leave blank to use the default message. Click &ldquo;Save All Settings&rdquo; to apply live.
            </p>
          </div>

          {/* Optional Estimated End Time (Auto-Unlock Countdown) */}
          <div className="space-y-2 pt-2 border-t">
            <Label htmlFor="maintenance_until" className="flex items-center gap-2">
              <Clock className="h-4 w-4 text-primary" />
              Estimated End Time (Optional)
            </Label>
            <div className="flex flex-col sm:flex-row sm:items-center gap-2">
              <Input
                id="maintenance_until"
                type="datetime-local"
                className="w-full sm:max-w-xs"
                value={toDatetimeLocalValue(settings.maintenance_until)}
                onChange={(e) => {
                  const val = e.target.value;
                  setSettings((prev) => ({
                    ...prev,
                    maintenance_until: val ? new Date(val).toISOString() : null,
                  }));
                }}
              />
              <div className="flex flex-wrap gap-1.5">
                {[
                  { label: '+30m', minutes: 30 },
                  { label: '+1h', minutes: 60 },
                  { label: '+2h', minutes: 120 },
                ].map((opt) => (
                  <Button
                    key={opt.label}
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        maintenance_until: new Date(Date.now() + opt.minutes * 60 * 1000).toISOString(),
                      }))
                    }
                  >
                    {opt.label}
                  </Button>
                ))}
                {settings.maintenance_until && (
                  <Button
                    type="button"
                    variant="ghost"
                    size="sm"
                    onClick={() =>
                      setSettings((prev) => ({
                        ...prev,
                        maintenance_until: null,
                      }))
                    }
                  >
                    Clear
                  </Button>
                )}
              </div>
            </div>
            <p className="text-xs text-muted-foreground">
              Shows a live countdown on the maintenance screen and automatically resumes access when this time passes.
            </p>
          </div>
        </CardContent>
      </Card>
      
      <div className="mt-8 flex justify-end">
        <Button onClick={handleSaveChanges} disabled={isSaving}>
          {isSaving ? <SimpleRotatingSpinner className="mr-2 h-4 w-4" /> : null}
          {isSaving ? 'Saving...' : 'Save All Settings'}
        </Button>
      </div>
    </div>
  );
}


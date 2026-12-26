"use client";

import React, { useEffect, useState, useCallback, useMemo } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import type { StudyMaterial, Branch, Semester } from '@/types';
import { supabase } from '@/lib/supabase';
import { StudyMaterialItem } from '@/components/study-materials/study-material-item';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import Link from 'next/link';
import {
  ShieldCheck,
  BookOpen,
  Info,
  AlertTriangle,
  Search,
  ArrowLeft,
  Paperclip,
  RefreshCw,
} from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import ParticleBackground from '@/components/ui/particle-background';

export default function StudentStudyMaterialsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [allMaterials, setAllMaterials] = useState<StudyMaterial[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [isRefreshing, setIsRefreshing] = useState(false);
  const [searchTerm, setSearchTerm] = useState('');
  const [typeFilter, setTypeFilter] = useState<'all' | 'notes' | 'pyq' | 'lab_manual' | 'syllabus' | 'assignment'>('all');

  const fetchMaterials = useCallback(async (branch: Branch, semester: Semester) => {
    try {
      const { data: materials, error } = await supabase
        .from('study_materials')
        .select('*')
        .eq('branch', branch)
        .eq('semester', semester)
        .order('created_at', { ascending: false });

      if (error) {
        console.error('Error fetching materials:', error);
        setAllMaterials([]);
      } else {
        setAllMaterials((materials || []) as StudyMaterial[]);
      }
    } catch (error) {
      console.error('Error fetching materials:', error);
      setAllMaterials([]);
    }
  }, []);

  useEffect(() => {
    const loadData = async () => {
      if (authLoading) return;
      if (!user) {
        router.push('/login');
        return;
      }
      if (user.role !== 'student' && user.role !== 'pending') {
        router.push('/dashboard');
        return;
      }
      if (user.role === 'student' && user.branch && user.semester) {
        await fetchMaterials(user.branch, user.semester);
      }
      setPageLoading(false);
    };

    void loadData();
  }, [user, authLoading, router, fetchMaterials]);

  const totalFiles = useMemo(
    () =>
      allMaterials.reduce(
        (sum, m) => sum + (Array.isArray(m.attachments) ? m.attachments.length : 0),
        0
      ),
    [allMaterials]
  );

  const pyqCount = useMemo(
    () => allMaterials.filter((m) => (m.material_type || '').toLowerCase() === 'pyq').length,
    [allMaterials]
  );

  const filteredMaterials = useMemo(() => {
    const term = searchTerm.toLowerCase().trim();
    return allMaterials.filter((m) => {
      const mType = (m.material_type || 'notes').toLowerCase();
      if (typeFilter !== 'all' && mType !== typeFilter) return false;
      if (!term) return true;
      const atts = Array.isArray(m.attachments) ? m.attachments : [];
      return (
        (m.title || '').toLowerCase().includes(term) ||
        (m.description || '').toLowerCase().includes(term) ||
        (m.subject || '').toLowerCase().includes(term) ||
        (m.subject_code || '').toLowerCase().includes(term) ||
        (m.exam_year || '').toLowerCase().includes(term) ||
        (m.uploaded_by_display_name || '').toLowerCase().includes(term) ||
        atts.some((att) => (att.name || '').toLowerCase().includes(term))
      );
    });
  }, [allMaterials, searchTerm, typeFilter]);

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 py-8 flex justify-center items-center min-h-[calc(100vh-10rem)]">
        <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
      </div>
    );
  }

  if (!user || (user.role !== 'student' && user.role !== 'pending')) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive text-xl sm:text-2xl">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-12 w-12 sm:h-16 sm:w-16 text-destructive mx-auto mb-4" />
            <p className="text-sm sm:text-base text-muted-foreground">
              You do not have permission to view this page.
            </p>
            <Link href="/dashboard">
              <Button variant="outline" className="mt-6">
                Go to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (user.role === 'pending' && !user.rejectionReason) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-yellow-400">
          <CardHeader>
            <CardTitle className="text-yellow-600 text-xl sm:text-2xl flex items-center justify-center">
              <AlertTriangle className="mr-2 h-6 w-6" />
              Account Pending
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm sm:text-base text-muted-foreground">
              Your account is pending approval. Study materials will be available once approved.
            </p>
            <Link href="/student">
              <Button variant="outline" className="mt-6">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!user.branch || !user.semester) {
    return (
      <div className="container mx-auto px-4 py-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg border-orange-400">
          <CardHeader>
            <CardTitle className="text-orange-600 text-xl sm:text-2xl flex items-center justify-center">
              <Info className="mr-2 h-6 w-6" />
              Profile Incomplete
            </CardTitle>
          </CardHeader>
          <CardContent>
            <p className="text-sm sm:text-base text-muted-foreground">
              Your profile information (branch or semester) is incomplete. Please contact
              administration to update your details.
            </p>
            <Link href="/student">
              <Button variant="outline" className="mt-6">
                Back to Dashboard
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 relative overflow-hidden">
      <ParticleBackground />

      {/* Header */}
      <div className="flex items-start sm:items-center justify-between gap-3 mb-5 sm:mb-7 relative z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2 sm:gap-3">
            <BookOpen className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">Study Materials</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            {user.branch} • {user.semester} — notes, slides, and reference files
          </p>
        </div>

        <div className="flex items-center gap-2 shrink-0">
          <Button
            variant="outline"
            size="icon"
            aria-label="Refresh study materials"
            onClick={async () => {
              if (!user.branch || !user.semester) return;
              setIsRefreshing(true);
              await fetchMaterials(user.branch, user.semester);
              setIsRefreshing(false);
            }}
          >
            <RefreshCw className={`h-4 w-4 ${isRefreshing ? 'animate-spin' : ''}`} />
          </Button>
          <Button
            variant="outline"
            size="icon"
            onClick={() => router.push('/student')}
            aria-label="Back to dashboard"
          >
            <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
          </Button>
        </div>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-5 mb-6 relative z-10 max-w-2xl">
        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">Materials</p>
              <p className="text-xl sm:text-2xl font-bold mt-0.5">{allMaterials.length}</p>
            </div>
            <BookOpen className="h-5 w-5 sm:h-7 sm:w-7 text-primary shrink-0 hidden sm:block" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">PYQ Papers</p>
              <p className="text-xl sm:text-2xl font-bold text-amber-600 dark:text-amber-400 mt-0.5">{pyqCount}</p>
            </div>
            <BookOpen className="h-5 w-5 sm:h-7 sm:w-7 text-amber-500 shrink-0 hidden sm:block" />
          </CardContent>
        </Card>

        <Card className="shadow-lg border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
          <CardContent className="p-3.5 sm:p-5 flex items-center justify-between gap-2">
            <div>
              <p className="text-[11px] sm:text-sm font-medium text-muted-foreground">Total Files</p>
              <p className="text-xl sm:text-2xl font-bold text-emerald-600 dark:text-emerald-400 mt-0.5">
                {totalFiles}
              </p>
            </div>
            <Paperclip className="h-5 w-5 sm:h-7 sm:w-7 text-emerald-500 shrink-0 hidden sm:block" />
          </CardContent>
        </Card>
      </div>

      {/* Search Bar & Category Tabs */}
      <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mb-6 sm:mb-7 relative z-10">
        <CardContent className="p-3.5 sm:p-5 space-y-3">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-muted-foreground" />
            <Input
              type="search"
              placeholder="Search by title, subject, code (e.g., BCS401), year, or filename..."
              className="pl-9 w-full"
              value={searchTerm}
              onChange={(e) => setSearchTerm(e.target.value)}
              aria-label="Search study materials"
            />
          </div>
          <div className="flex flex-wrap gap-1.5">
            {([
              { id: 'all', label: 'All' },
              { id: 'pyq', label: 'PYQ Papers' },
              { id: 'notes', label: 'Notes' },
              { id: 'lab_manual', label: 'Lab Manuals' },
              { id: 'syllabus', label: 'Syllabus' },
              { id: 'assignment', label: 'Assignments' },
            ] as const).map((tab) => (
              <Button
                key={tab.id}
                type="button"
                size="sm"
                variant={typeFilter === tab.id ? 'default' : 'outline'}
                onClick={() => setTypeFilter(tab.id)}
                className="h-8 text-xs"
              >
                {tab.label}
              </Button>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Materials Grid */}
      <div className="relative z-10">
        {filteredMaterials.length === 0 ? (
          <Card className="shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
            <CardContent className="py-12 text-center px-4">
              <BookOpen className="mx-auto h-14 w-14 text-muted-foreground/60 mb-3" />
              <p className="text-base sm:text-lg font-medium text-foreground">
                {searchTerm
                  ? 'No materials match your search.'
                  : 'No study materials uploaded for your class yet.'}
              </p>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                {searchTerm
                  ? 'Try clearing your search filter.'
                  : 'Check back later or contact your faculty.'}
              </p>
            </CardContent>
          </Card>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-3 gap-4 sm:gap-6">
            {filteredMaterials.map((material) => (
              <StudyMaterialItem key={material.id} material={material} />
            ))}
          </div>
        )}
      </div>
    </div>
  );
}

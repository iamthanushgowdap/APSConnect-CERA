"use client";

import React, { useEffect, useState } from 'react';
import { useAuth } from '@/components/auth-provider';
import { useRouter } from 'next/navigation';
import type { TimeTable, Branch, Semester } from '@/types';
import { TimetableView } from '@/components/timetables/timetable-view';
import ParticleBackground from '@/components/ui/particle-background';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import Link from 'next/link';
import { ShieldCheck, AlertTriangle, Info, ArrowLeft, CalendarClock } from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { getTimetable } from '@/lib/supabase-utils';

export default function StudentTimetablePage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [pageLoading, setPageLoading] = useState(true);
  const [timetable, setTimetable] = useState<TimeTable | null>(null);
  const [studentDetails, setStudentDetails] = useState<{
    branch?: Branch;
    semester?: Semester;
    isProfileComplete: boolean;
  }>({ isProfileComplete: false });

  useEffect(() => {
    const fetchStudentData = async () => {
      if (!user || (user.role !== 'student' && user.role !== 'pending')) {
        router.push(user ? '/dashboard' : '/login');
        return;
      }

      const isProfileCompleteForTimetable = !!(user.branch && user.semester);
      setStudentDetails({
        branch: user.branch,
        semester: user.semester,
        isProfileComplete: isProfileCompleteForTimetable,
      });

      if (user.role === 'pending' && !user.rejectionReason) {
        setPageLoading(false);
        return;
      }

      if (user.role === 'student' && isProfileCompleteForTimetable && user.branch && user.semester) {
        try {
          const timetableData = await getTimetable(user.branch, user.semester);
          setTimetable(timetableData);
        } catch (error) {
          console.error('Error loading timetable from database:', error);
          setTimetable(null);
        }
      }
      setPageLoading(false);
    };

    if (!authLoading) {
      void fetchStudentData();
    }
  }, [user, authLoading, router]);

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
              Your account is pending approval. The timetable will be available once approved.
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

  if (!studentDetails.isProfileComplete && user.role === 'student') {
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

      <div className="flex items-start sm:items-center justify-between gap-3 mb-5 sm:mb-7 relative z-10">
        <div className="min-w-0">
          <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2 sm:gap-3">
            <CalendarClock className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
            <span className="truncate">My Timetable</span>
          </h1>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Switch between Today&apos;s timeline and full weekly schedule
          </p>
        </div>
        <Button
          variant="outline"
          size="icon"
          onClick={() => router.push('/student')}
          aria-label="Back to dashboard"
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
      </div>

      <div className="relative z-10">
        <TimetableView
          timetable={timetable}
          isLoading={pageLoading}
          studentBranch={studentDetails.branch}
          studentSemester={studentDetails.semester}
        />
      </div>
    </div>
  );
}

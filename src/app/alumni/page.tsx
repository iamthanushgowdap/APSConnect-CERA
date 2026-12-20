"use client";

import React, { useEffect } from "react";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Users, Briefcase, MessageSquare, Sparkles, Crown, Award, Calendar, FileText } from "lucide-react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";

export default function AlumniPortal() {
  const router = useRouter();
  const { user: authUser } = useAuth();

  useEffect(() => {
    if (!authUser) return;

    // Check if user is alumni
    const checkAlumniStatus = async () => {
      const { data: profile } = await supabase
        .from('user_profiles')
        .select('role')
        .eq('id', authUser.uid)
        .maybeSingle();

      if (profile?.role !== 'alumni') {
        router.push('/dashboard');
        return;
      }
    };

    checkAlumniStatus();
  }, [authUser, router]);

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl space-y-6 sm:space-y-8 relative overflow-hidden">

      <header className="text-center sm:text-left relative z-10 space-y-1.5">
        <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary flex items-center justify-center sm:justify-start gap-2.5">
          <Crown className="h-7 w-7 sm:h-8 sm:w-8 text-yellow-500 shrink-0" />
          <span>Alumni Portal</span>
        </h1>
        <p className="text-sm sm:text-base lg:text-lg text-muted-foreground">
          Connect with fellow alumni, explore career opportunities, and stay engaged with the community.
        </p>
      </header>

      {/* Main Navigation */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 sm:gap-6 relative z-10">
        <Card className="cursor-pointer border-border/70 bg-card/85 backdrop-blur-md transition-all duration-200 hover:shadow-lg hover:border-primary/40" onClick={() => router.push('/alumni/browse')}>
          <CardHeader className="text-center p-5 sm:p-7">
            <Users className="h-10 w-10 sm:h-12 sm:w-12 text-blue-600 dark:text-blue-400 mx-auto mb-3" />
            <CardTitle className="text-lg sm:text-xl">Browse Alumni</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Connect with graduates from your batch and beyond</CardDescription>
          </CardHeader>
        </Card>

        <Card className="cursor-pointer border-border/70 bg-card/85 backdrop-blur-md transition-all duration-200 hover:shadow-lg hover:border-primary/40" onClick={() => router.push('/alumni/jobs')}>
          <CardHeader className="text-center p-5 sm:p-7">
            <Briefcase className="h-10 w-10 sm:h-12 sm:w-12 text-green-600 dark:text-green-400 mx-auto mb-3" />
            <CardTitle className="text-lg sm:text-xl">Job Board</CardTitle>
            <CardDescription className="text-xs sm:text-sm">Exclusive job opportunities and career resources</CardDescription>
          </CardHeader>
        </Card>
      </div>

      {/* Coming Soon Features */}
      <Card className="border-border/70 bg-card/85 backdrop-blur-md relative z-10">
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl font-semibold flex items-center gap-2">
            <Sparkles className="h-5 w-5 sm:h-6 sm:w-6 text-primary" />
            Coming Soon
          </CardTitle>
          <CardDescription className="text-xs sm:text-sm">
            Exciting new features we&apos;re working on for the alumni community
          </CardDescription>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
            <div className="text-center p-6 border rounded-lg opacity-60">
              <Award className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Alumni Achievements</h3>
              <p className="text-sm text-muted-foreground">Showcase accomplishments and awards</p>
            </div>

            <div className="text-center p-6 border rounded-lg opacity-60">
              <Calendar className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Events & Reunions</h3>
              <p className="text-sm text-muted-foreground">Virtual and in-person gatherings</p>
            </div>

            <div className="text-center p-6 border rounded-lg opacity-60">
              <FileText className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Success Stories</h3>
              <p className="text-sm text-muted-foreground">Inspiring journeys and testimonials</p>
            </div>

            <div className="text-center p-6 border rounded-lg opacity-60">
              <MessageSquare className="h-12 w-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Mentorship Hub</h3>
              <p className="text-sm text-muted-foreground">Advanced mentorship platform with AI matching</p>
            </div>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}

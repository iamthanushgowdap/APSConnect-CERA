"use client";

import React, { useState } from 'react';
import { useRouter } from 'next/navigation';
import ParticleBackground from '@/components/ui/particle-background';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import Link from 'next/link';
import {
  MapPin,
  Briefcase,
  Video,
  BookOpen,
  GraduationCap,
  Building,
  MessageSquare,
  ArrowLeft,
  Sparkles,
  Clock,
  CheckCircle2,
  ArrowRight,
} from 'lucide-react';
import { ComingSoonDialog } from '@/components/ui/coming-soon-dialog';

const features = [
  {
    id: 'campus-map',
    title: 'Campus Map',
    description: 'Interactive campus navigation and location finder',
    icon: <MapPin className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/campus-map',
    color: 'text-blue-500',
    bg: 'bg-blue-500/10',
  },
  {
    id: 'skill-build',
    title: 'Skill Build Courses',
    description: 'Enhance your skills with online courses and certifications',
    icon: <Briefcase className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/student/skill-build-courses',
    color: 'text-emerald-500',
    bg: 'bg-emerald-500/10',
  },
  {
    id: 'google-meetings',
    title: 'Google Meet Classes',
    description: 'Join scheduled online classes and webinars via Google Meet',
    icon: <Video className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/google-meetings',
    color: 'text-purple-500',
    bg: 'bg-purple-500/10',
    isLive: true,
  },
  {
    id: 'library',
    title: 'Library Management',
    description: 'Access digital library resources and manage book loans',
    icon: <BookOpen className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/library',
    color: 'text-orange-500',
    bg: 'bg-orange-500/10',
  },
  {
    id: 'results-grades',
    title: 'Results & Grades',
    description: 'View your academic performance and grade reports',
    icon: <GraduationCap className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/results-grades',
    color: 'text-red-500',
    bg: 'bg-red-500/10',
    isLive: true,
  },
  {
    id: 'placement-portal',
    title: 'Placement Portal',
    description: 'Find job opportunities and career guidance',
    icon: <Building className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/placement-portal',
    color: 'text-indigo-500',
    bg: 'bg-indigo-500/10',
  },
  {
    id: 'polls-feedback',
    title: 'Polls & Feedback',
    description: 'Share your opinions and provide feedback',
    icon: <MessageSquare className="h-6 w-6 sm:h-7 sm:w-7" />,
    link: '/polls-feedback',
    color: 'text-pink-500',
    bg: 'bg-pink-500/10',
  },
];

export default function ComingSoonPage() {
  const router = useRouter();
  const [selectedFeature, setSelectedFeature] = useState<string | null>(null);
  const selectedFeatureData = features.find((f) => f.id === selectedFeature);

  return (
    <div className="container mx-auto max-w-6xl px-3 sm:px-6 lg:px-8 py-5 sm:py-8 relative overflow-hidden">
      <ParticleBackground />

      {/* Header (fixed giant empty spacer that pushed cards off-screen) */}
      <div className="flex items-start sm:items-center justify-between gap-3 mb-6 sm:mb-8 relative z-10">
        <div className="min-w-0">
          <div className="flex flex-wrap items-center gap-2">
            <h1 className="text-xl sm:text-3xl font-bold tracking-tight text-primary flex items-center gap-2 sm:gap-3">
              <Sparkles className="h-6 w-6 sm:h-7 sm:w-7 shrink-0" />
              <span>Coming Soon</span>
            </h1>
            <Badge variant="secondary" className="text-[11px]">
              {features.length} Planned
            </Badge>
          </div>
          <p className="text-xs sm:text-base text-muted-foreground mt-1">
            Upcoming features currently in development for your campus experience
          </p>
        </div>

        <Button
          variant="outline"
          size="icon"
          onClick={() => router.back()}
          aria-label="Go back"
          className="shrink-0"
        >
          <ArrowLeft className="h-4 w-4 sm:h-5 sm:w-5" />
        </Button>
      </div>

      {/* Feature Grid */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 mb-8 relative z-10">
        {features.map((feature) => {
          const isLive = Boolean((feature as { isLive?: boolean }).isLive);
          return (
            <Card
              key={feature.id}
              onClick={isLive ? undefined : () => setSelectedFeature(feature.id)}
              className={`flex flex-col h-full shadow-lg hover:shadow-xl transition-all duration-200 border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl rounded-2xl hover:border-primary/50 ${
                isLive ? '' : 'cursor-pointer'
              }`}
            >
              <CardHeader className="p-4 sm:p-5 pb-3 flex-1">
                <div className="flex items-start gap-3.5">
                  <div className={`p-3 rounded-xl shrink-0 ${feature.bg}`}>
                    <div className={feature.color}>{feature.icon}</div>
                  </div>
                  <div className="min-w-0 flex-1">
                    <div className="flex flex-wrap items-center gap-2">
                      <CardTitle className="text-base sm:text-lg font-semibold leading-snug">
                        {feature.title}
                      </CardTitle>
                      {isLive && (
                        <Badge className="text-[10px] bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/35 hover:bg-emerald-500/15">
                          <CheckCircle2 className="h-3 w-3 mr-1" />
                          Live
                        </Badge>
                      )}
                    </div>
                    <CardDescription className="text-xs sm:text-sm mt-1">
                      {feature.description}
                    </CardDescription>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="p-4 sm:p-5 pt-0">
                {isLive ? (
                  <Button size="sm" className="w-full gap-1.5" asChild>
                    <Link href={feature.link as any}>
                      Open Module
                      <ArrowRight className="h-3.5 w-3.5" />
                    </Link>
                  </Button>
                ) : (
                  <Button variant="outline" size="sm" className="w-full gap-1.5">
                    <Clock className="h-3.5 w-3.5" />
                    Preview Status
                  </Button>
                )}
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="text-center relative z-10">
        <div className="inline-flex items-center gap-2 text-xs sm:text-sm text-muted-foreground bg-muted/60 px-4 py-2 rounded-full">
          <Clock className="h-3.5 w-3.5 shrink-0" />
          <span>These modules are on our roadmap and will roll out progressively.</span>
        </div>
      </div>

      <ComingSoonDialog
        isOpen={!!selectedFeature}
        onClose={() => setSelectedFeature(null)}
        featureName={selectedFeatureData?.title || 'Feature'}
      />
    </div>
  );
}

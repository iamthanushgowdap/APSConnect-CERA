"use client";

import React, { useState, useEffect, useMemo } from "react";
import { useAuth } from "@/components/auth-provider";
import { useRouter } from "next/navigation";
import type { UserProfile } from "@/types";
import ParticleBackground from "@/components/ui/particle-background";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import Link from "next/link";
import {
  Search,
  ShieldCheck,
  Briefcase,
  ArrowLeft,
  X,
  Users,
} from "lucide-react";
import { SimpleRotatingSpinner } from "@/components/ui/loading-spinners";
import { Input } from "@/components/ui/input";
import { UserProfileCard } from "@/components/users/user-profile-card";
import { getUserProfiles } from "@/lib/supabase-utils";

export default function PlacementsPage() {
  const { user, isLoading: authLoading } = useAuth();
  const router = useRouter();
  const [allAlumni, setAllAlumni] = useState<UserProfile[]>([]);
  const [pageLoading, setPageLoading] = useState(true);
  const [searchTerm, setSearchTerm] = useState("");

  const goToDashboard = () => {
    if (!user) return;
    switch (user.role) {
      case "admin":
        router.push("/admin");
        break;
      case "faculty":
        router.push("/faculty");
        break;
      case "alumni":
        router.push("/alumni");
        break;
      case "student":
      default:
        router.push("/student");
        break;
    }
  };

  useEffect(() => {
    if (!authLoading) {
      if (!user) {
        router.push("/login");
        return;
      }

      const loadAlumni = async () => {
        try {
          const profiles = await getUserProfiles({ role: "alumni" });
          setAllAlumni(
            (profiles || []).sort((a, b) =>
              (a.full_name || "").localeCompare(b.full_name || "")
            )
          );
        } catch (error) {
          console.error("Failed to load alumni profiles from Supabase:", error);
          setAllAlumni([]);
        } finally {
          setPageLoading(false);
        }
      };

      loadAlumni();
    }
  }, [user, authLoading, router]);

  const filteredAlumni = useMemo(() => {
    const term = searchTerm.trim().toLowerCase();
    if (!term) return allAlumni;
    return allAlumni.filter(
      (p) =>
        p.full_name?.toLowerCase().includes(term) ||
        p.email?.toLowerCase().includes(term) ||
        p.placement_company?.toLowerCase().includes(term) ||
        p.placement_job_title?.toLowerCase().includes(term) ||
        p.skills?.some((s: string) => s.toLowerCase().includes(term))
    );
  }, [searchTerm, allAlumni]);

  if (pageLoading || authLoading) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-8 flex justify-center items-center min-h-[60vh]">
        <SimpleRotatingSpinner className="h-10 w-10 text-primary" />
      </div>
    );
  }

  if (!user) {
    return (
      <div className="container mx-auto px-4 pt-24 pb-8 text-center">
        <Card className="max-w-md mx-auto shadow-lg">
          <CardHeader>
            <CardTitle className="text-destructive">Access Denied</CardTitle>
          </CardHeader>
          <CardContent>
            <ShieldCheck className="h-14 w-14 text-destructive mx-auto mb-4" />
            <p className="text-sm text-muted-foreground">
              You must be logged in to view this page.
            </p>
            <Link href="/login">
              <Button variant="outline" className="mt-6">
                Login
              </Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl relative overflow-hidden space-y-6">
      <ParticleBackground />

      <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 relative z-10">
        <div className="space-y-1.5 min-w-0">
          <Button
            variant="outline"
            size="sm"
            onClick={goToDashboard}
            className="gap-1.5 h-8 mb-1"
          >
            <ArrowLeft className="h-3.5 w-3.5" />
            Back
          </Button>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary flex items-center gap-2.5">
            <Briefcase className="h-7 w-7 shrink-0" />
            <span>Alumni &amp; Placements</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Browse alumni profiles and discover career opportunities.
          </p>
        </div>

        <Badge
          variant="secondary"
          className="text-xs sm:text-sm px-3 py-1.5 gap-1.5 shrink-0"
        >
          <Users className="h-3.5 w-3.5" />
          {filteredAlumni.length} Alumni
        </Badge>
      </div>

      <div className="relative max-w-md w-full z-10">
        <Search className="absolute left-3 top-1/2 -translate-y-1/2 h-4 w-4 text-muted-foreground" />
        <Input
          type="search"
          placeholder="Search by name, company, skills..."
          className="pl-9 pr-8 h-10 text-sm"
          value={searchTerm}
          onChange={(e) => setSearchTerm(e.target.value)}
        />
        {searchTerm && (
          <button
            type="button"
            onClick={() => setSearchTerm("")}
            className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
            aria-label="Clear search"
          >
            <X className="h-3.5 w-3.5" />
          </button>
        )}
      </div>

      {filteredAlumni.length === 0 ? (
        <Card className="relative z-10">
          <CardContent className="p-8 sm:p-12 text-center text-muted-foreground">
            <Briefcase className="h-10 w-10 mx-auto mb-3 opacity-50" />
            <p className="text-sm sm:text-base">
              {searchTerm
                ? `No alumni match "${searchTerm}".`
                : "No alumni profiles are available yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6 relative z-10">
          {filteredAlumni.map((profile) => (
            <Link
              key={profile.id}
              href={`/profile/${profile.id}`}
              className="block h-full"
            >
              <UserProfileCard profile={profile} />
            </Link>
          ))}
        </div>
      )}
    </div>
  );
}

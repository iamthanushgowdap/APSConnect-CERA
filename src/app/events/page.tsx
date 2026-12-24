"use client";

import React, { useState, useEffect, useCallback, useMemo } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/components/auth-provider";
import { supabase } from "@/lib/supabase";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Calendar,
  MapPin,
  Clock,
  ExternalLink,
  ArrowLeft,
  Search,
  X,
  RefreshCw,
} from "lucide-react";
import type { Event } from "@/types";
import { format, isPast, isFuture, isToday, isValid } from "date-fns";

const safeParseDate = (value?: string | null): Date | null => {
  if (!value) return null;
  const d = new Date(value);
  return isValid(d) ? d : null;
};

export default function EventsPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [events, setEvents] = useState<Event[]>([]);
  const [loading, setLoading] = useState(true);
  const [refreshing, setRefreshing] = useState(false);
  const [filter, setFilter] = useState<"all" | "upcoming" | "past">("upcoming");
  const [searchQuery, setSearchQuery] = useState("");

  const loadEvents = useCallback(
    async (isRefresh = false) => {
      if (!user) return;
      if (isRefresh) setRefreshing(true);
      else setLoading(true);

      try {
        const { data, error } = await supabase
          .from("events")
          .select("*")
          .eq("is_active", true)
          .contains("target_audience", [user.role])
          .order("event_date", { ascending: true });

        if (error) throw error;

        let filteredEvents = data || [];
        if (user.role === "student" && user.branch) {
          filteredEvents = filteredEvents.filter((event: Event) => {
            if (
              event.target_branches &&
              event.target_branches.length > 0 &&
              !event.target_branches.includes(user.branch!)
            ) {
              return false;
            }
            if (
              event.target_semesters &&
              event.target_semesters.length > 0 &&
              user.semester &&
              !event.target_semesters.includes(user.semester)
            ) {
              return false;
            }
            return true;
          });
        }

        setEvents(filteredEvents);
      } catch (error) {
        console.error("Error loading events:", error);
      } finally {
        setLoading(false);
        setRefreshing(false);
      }
    },
    [user]
  );

  useEffect(() => {
    if (!user) {
      router.push("/login");
      return;
    }
    loadEvents();
  }, [user, router, loadEvents]);

  const getEventStatus = (eventDate: string) => {
    const date = safeParseDate(eventDate);
    if (!date) return "upcoming";
    if (isToday(date)) return "today";
    if (isPast(date)) return "past";
    if (isFuture(date)) return "upcoming";
    return "upcoming";
  };

  const { upcomingCount, todayCount, pastCount } = useMemo(() => {
    let upcoming = 0;
    let today = 0;
    let past = 0;
    for (const e of events) {
      const s = getEventStatus(e.event_date);
      if (s === "today") {
        today++;
        upcoming++;
      } else if (s === "past") {
        past++;
      } else {
        upcoming++;
      }
    }
    return { upcomingCount: upcoming, todayCount: today, pastCount: past };
  }, [events]);

  const filteredEvents = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return events.filter((event) => {
      const status = getEventStatus(event.event_date);
      if (filter === "upcoming" && status === "past") return false;
      if (filter === "past" && status !== "past") return false;
      if (!q) return true;
      return (
        event.title?.toLowerCase().includes(q) ||
        event.description?.toLowerCase().includes(q) ||
        event.location?.toLowerCase().includes(q) ||
        event.event_type?.toLowerCase().includes(q)
      );
    });
  }, [events, filter, searchQuery]);

  const getEventTypeColor = (type: Event["event_type"]) => {
    const colors: Record<Event["event_type"], string> = {
      academic:
        "bg-blue-100 text-blue-800 dark:bg-blue-900/60 dark:text-blue-200",
      cultural:
        "bg-purple-100 text-purple-800 dark:bg-purple-900/60 dark:text-purple-200",
      sports:
        "bg-green-100 text-green-800 dark:bg-green-900/60 dark:text-green-200",
      workshop:
        "bg-orange-100 text-orange-800 dark:bg-orange-900/60 dark:text-orange-200",
      seminar:
        "bg-indigo-100 text-indigo-800 dark:bg-indigo-900/60 dark:text-indigo-200",
      other: "bg-muted text-muted-foreground",
    };
    return colors[type] || colors.other;
  };

  const getBackPath = () => {
    switch (user?.role) {
      case "admin":
        return "/admin";
      case "faculty":
        return "/faculty";
      case "alumni":
        return "/alumni";
      case "student":
        return "/student";
      default:
        return "/";
    }
  };

  if (loading) {
    return (
      <div className="container mx-auto px-4 pt-24 flex justify-center items-center min-h-[60vh]">
        <div className="animate-spin rounded-full h-10 w-10 border-b-2 border-primary" />
      </div>
    );
  }

  return (
    <div className="container mx-auto px-3 sm:px-6 lg:px-8 pt-20 sm:pt-24 pb-10 max-w-7xl space-y-6">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
        <div className="space-y-1.5 min-w-0">
          <div className="flex items-center gap-2 mb-2">
            <Button
              variant="outline"
              size="sm"
              onClick={() => router.push(getBackPath())}
              className="gap-1.5 h-8"
            >
              <ArrowLeft className="h-3.5 w-3.5" />
              Back to Dashboard
            </Button>
          </div>
          <h1 className="text-2xl sm:text-3xl lg:text-4xl font-bold tracking-tight text-primary flex items-center gap-2.5">
            <Calendar className="h-7 w-7 sm:h-8 sm:w-8 shrink-0" />
            <span>Campus Events</span>
          </h1>
          <p className="text-sm sm:text-base text-muted-foreground">
            Discover and participate in upcoming campus events and activities.
          </p>
        </div>

        <Button
          variant="outline"
          size="sm"
          onClick={() => loadEvents(true)}
          disabled={refreshing}
          className="w-full sm:w-auto gap-1.5 shrink-0"
        >
          <RefreshCw className={`h-4 w-4 ${refreshing ? "animate-spin" : ""}`} />
          Refresh
        </Button>
      </div>

      {/* Stats Row */}
      <div className="grid grid-cols-3 gap-3 sm:gap-4">
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Upcoming</p>
            <p className="text-xl sm:text-2xl font-bold text-primary">
              {upcomingCount}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Today</p>
            <p className="text-xl sm:text-2xl font-bold text-rose-600 dark:text-rose-400">
              {todayCount}
            </p>
          </CardContent>
        </Card>
        <Card className="border-border/70">
          <CardContent className="p-3 sm:p-4">
            <p className="text-xs text-muted-foreground">Past</p>
            <p className="text-xl sm:text-2xl font-bold text-muted-foreground">
              {pastCount}
            </p>
          </CardContent>
        </Card>
      </div>

      {/* Controls: Filter Tabs + Search */}
      <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-3">
        <Tabs
          value={filter}
          onValueChange={(value) =>
            setFilter(value as "all" | "upcoming" | "past")
          }
          className="w-full sm:w-auto"
        >
          <TabsList className="grid grid-cols-3 sm:inline-flex w-full sm:w-auto">
            <TabsTrigger value="upcoming" className="text-xs sm:text-sm">
              Upcoming ({upcomingCount})
            </TabsTrigger>
            <TabsTrigger value="past" className="text-xs sm:text-sm">
              Past ({pastCount})
            </TabsTrigger>
            <TabsTrigger value="all" className="text-xs sm:text-sm">
              All ({events.length})
            </TabsTrigger>
          </TabsList>
        </Tabs>

        <div className="relative w-full sm:w-72">
          <Search className="h-4 w-4 absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground" />
          <Input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="Search events..."
            className="pl-9 pr-8 h-9 text-sm"
            aria-label="Search events"
          />
          {searchQuery && (
            <button
              type="button"
              onClick={() => setSearchQuery("")}
              className="absolute right-2.5 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
              aria-label="Clear search"
            >
              <X className="h-3.5 w-3.5" />
            </button>
          )}
        </div>
      </div>

      {/* Events Grid */}
      {filteredEvents.length === 0 ? (
        <Card>
          <CardContent className="p-8 sm:p-12 text-center">
            <Calendar className="h-12 w-12 sm:h-16 sm:w-16 mx-auto mb-4 text-muted-foreground/60" />
            <h3 className="text-base sm:text-lg font-medium mb-1.5">
              No Events Found
            </h3>
            <p className="text-sm text-muted-foreground">
              {searchQuery
                ? `No events match "${searchQuery}".`
                : filter === "upcoming"
                  ? "No upcoming events at the moment. Check back later!"
                  : filter === "past"
                    ? "No past events to display."
                    : "No events available yet."}
            </p>
          </CardContent>
        </Card>
      ) : (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-4 sm:gap-6">
          {filteredEvents.map((event) => {
            const status = getEventStatus(event.event_date);
            const eventDate = safeParseDate(event.event_date);
            const regDeadline = safeParseDate(event.registration_deadline);

            return (
              <Card
                key={event.id}
                className="flex flex-col hover:shadow-lg transition-shadow border-border/70"
              >
                <CardHeader className="pb-3">
                  <div className="flex flex-wrap justify-between items-center gap-2 mb-2">
                    <Badge
                      className={`capitalize ${getEventTypeColor(
                        event.event_type
                      )}`}
                    >
                      {event.event_type}
                    </Badge>
                    {status === "today" && (
                      <Badge variant="destructive">Today</Badge>
                    )}
                    {status === "past" && (
                      <Badge variant="outline">Ended</Badge>
                    )}
                  </div>
                  <CardTitle className="text-lg sm:text-xl leading-snug break-words">
                    {event.title}
                  </CardTitle>
                  <CardDescription className="line-clamp-3 text-xs sm:text-sm">
                    {event.description}
                  </CardDescription>
                </CardHeader>

                <CardContent className="flex-1 flex flex-col justify-between gap-4 pt-0">
                  <div className="space-y-2.5 text-xs sm:text-sm text-muted-foreground">
                    <div className="flex items-start gap-2">
                      <Calendar className="h-4 w-4 shrink-0 mt-0.5" />
                      <span>
                        {eventDate
                          ? format(eventDate, "EEEE, MMMM d, yyyy")
                          : "Date TBA"}
                      </span>
                    </div>

                    {event.event_time && (
                      <div className="flex items-start gap-2">
                        <Clock className="h-4 w-4 shrink-0 mt-0.5" />
                        <span>{event.event_time}</span>
                      </div>
                    )}

                    {event.location && (
                      <div className="flex items-start gap-2">
                        <MapPin className="h-4 w-4 shrink-0 mt-0.5" />
                        <span className="break-words">{event.location}</span>
                      </div>
                    )}

                    {regDeadline && isFuture(regDeadline) && (
                      <div className="text-xs text-amber-700 dark:text-amber-400 font-medium pt-1">
                        Registration closes:{" "}
                        {format(regDeadline, "MMM d, yyyy")}
                      </div>
                    )}
                  </div>

                  <div className="space-y-3 mt-auto">
                    {event.registration_link &&
                      status !== "past" &&
                      /^https?:\/\//i.test(event.registration_link.trim()) && (
                      <Button className="w-full" size="sm" asChild>
                        <a
                          href={event.registration_link.trim()}
                          target="_blank"
                          rel="noopener noreferrer"
                        >
                          Register Now
                          <ExternalLink className="h-3.5 w-3.5 ml-2" />
                        </a>
                      </Button>
                    )}

                    {((event.target_branches &&
                      event.target_branches.length > 0) ||
                      (event.target_semesters &&
                        event.target_semesters.length > 0)) && (
                      <div className="pt-2.5 border-t text-xs text-muted-foreground space-y-0.5 break-words">
                        {event.target_branches &&
                          event.target_branches.length > 0 && (
                            <div>For: {event.target_branches.join(", ")}</div>
                          )}
                        {event.target_semesters &&
                          event.target_semesters.length > 0 && (
                            <div>
                              Semesters: {event.target_semesters.join(", ")}
                            </div>
                          )}
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}
    </div>
  );
}

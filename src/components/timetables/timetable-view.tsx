"use client";

import React, { useMemo, useState } from 'react';
import type { TimeTable, Branch, Semester, DayOfWeek } from '@/types';
import { daysOfWeek, timeSlotDescriptors, saturdayLastSlotIndex } from '@/types';
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Badge } from '@/components/ui/badge';
import {
  CalendarDays,
  AlertTriangle,
  CalendarPlus,
  Clock,
  MapPin,
  User as UserIcon,
  Users,
  FlaskConical,
  Coffee,
  UtensilsCrossed,
  LayoutGrid,
  List,
} from 'lucide-react';
import { SimpleRotatingSpinner } from '@/components/ui/loading-spinners';
import { generateTimetableICS, downloadICSFile } from '@/lib/calendar-utils';
import { useToast } from '@/hooks/use-toast';

interface TimetableViewProps {
  timetable: TimeTable | null;
  isLoading: boolean;
  studentBranch?: Branch;
  studentSemester?: Semester;
  displayContext?: {
    branch?: Branch;
    semester?: Semester;
  };
}

function getTodayDayName(): DayOfWeek {
  const jsDay = new Date().getDay(); // 0 = Sun, 1 = Mon, ... 6 = Sat
  if (jsDay >= 1 && jsDay <= 6) {
    return daysOfWeek[jsDay - 1];
  }
  return 'Monday';
}

function isEmptyClass(subject?: string | null): boolean {
  if (!subject) return true;
  const normalized = subject.trim().toLowerCase();
  return !normalized || normalized === '-' || normalized === 'no-class' || normalized === 'no class';
}

function isLabEntry(entry: { type?: string; is_lab_period?: boolean; subject?: string }): boolean {
  return (
    entry.type === 'lab' ||
    Boolean(entry.is_lab_period) ||
    Boolean(entry.subject && entry.subject.toLowerCase().includes('lab'))
  );
}

export function TimetableView({
  timetable,
  isLoading,
  studentBranch,
  studentSemester,
  displayContext,
}: TimetableViewProps) {
  const { toast } = useToast();
  const todayName = useMemo(() => getTodayDayName(), []);
  const [selectedDay, setSelectedDay] = useState<DayOfWeek>(todayName);
  const [viewMode, setViewMode] = useState<'day' | 'week'>('day');

  const handleExportToCalendar = () => {
    if (!timetable) return;
    try {
      const icsContent = generateTimetableICS(timetable, timeSlotDescriptors);
      downloadICSFile(`${timetable.branch}_${timetable.semester}_Timetable.ics`, icsContent);
      toast({
        title: 'Timetable Exported',
        description: 'The .ics file has been downloaded. Import it into your calendar app.',
        duration: 4000,
      });
    } catch (error) {
      console.error('Error generating timetable ICS:', error);
      toast({
        title: 'Export Failed',
        description: 'Could not generate the calendar file. Please try again.',
        variant: 'destructive',
        duration: 3000,
      });
    }
  };

  const orderedSchedule = useMemo(() => {
    if (!timetable || !Array.isArray(timetable.schedule)) return [];
    return daysOfWeek.map((dayString) => {
      const daySchedule = timetable.schedule.find((ds) => ds.day === dayString);
      const entries = timeSlotDescriptors.map((descriptor, periodIdx) => {
        const entry = daySchedule?.entries?.find((e) => e.period === periodIdx);
        return (
          entry || {
            period: periodIdx,
            type: (descriptor.isBreak ? 'break' : 'class') as 'class' | 'lab' | 'break',
            subject: descriptor.isBreak ? descriptor.label : '-',
            subject_code: '',
            room_number: '',
            batch: '',
            faculty_name: '',
            is_lab_period: false,
          }
        );
      });
      const classCount = entries.filter((entry, idx) => {
        if (timeSlotDescriptors[idx]?.isBreak) return false;
        if (dayString === 'Saturday' && idx > saturdayLastSlotIndex) return false;
        return !isEmptyClass(entry.subject);
      }).length;

      return {
        day: dayString as DayOfWeek,
        entries,
        classCount,
      };
    });
  }, [timetable]);

  if (isLoading) {
    return (
      <Card className="w-full shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl">
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl font-bold tracking-tight text-primary">
            Loading Timetable...
          </CardTitle>
        </CardHeader>
        <CardContent className="flex justify-center items-center py-20">
          <SimpleRotatingSpinner className="h-12 w-12 text-primary" />
        </CardContent>
      </Card>
    );
  }

  const branchToDisplay = displayContext?.branch || studentBranch;
  const semesterToDisplay = displayContext?.semester || studentSemester;

  if (!timetable || !Array.isArray(timetable.schedule) || timetable.schedule.length === 0) {
    return (
      <Card className="w-full shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl mt-2">
        <CardHeader>
          <CardTitle className="text-xl sm:text-2xl font-semibold tracking-tight text-primary flex items-center gap-2.5">
            <AlertTriangle className="h-6 w-6 text-amber-500 shrink-0" />
            Timetable Not Available
          </CardTitle>
        </CardHeader>
        <CardContent>
          <p className="text-sm sm:text-base text-muted-foreground">
            {branchToDisplay && semesterToDisplay
              ? `The timetable for ${branchToDisplay} - ${semesterToDisplay} has not been created yet.`
              : 'The requested timetable has not been created or is empty.'}{' '}
            Please check back later or contact your department.
          </p>
        </CardContent>
      </Card>
    );
  }

  const activeDaySchedule =
    orderedSchedule.find((d) => d.day === selectedDay) || orderedSchedule[0];

  const isActualToday = (day: DayOfWeek) => {
    const jsDay = new Date().getDay();
    return jsDay >= 1 && jsDay <= 6 && daysOfWeek[jsDay - 1] === day;
  };

  return (
    <Card className="w-full shadow-xl border-white/15 bg-white/10 dark:bg-black/15 backdrop-blur-xl overflow-hidden">
      {/* Header */}
      <CardHeader className="p-4 sm:p-6 pb-3 sm:pb-4 border-b border-border/50">
        <div className="flex flex-col lg:flex-row lg:items-center justify-between gap-3">
          <div className="min-w-0">
            <CardTitle className="text-lg sm:text-2xl font-semibold tracking-tight text-primary flex items-center gap-2">
              <CalendarDays className="h-5 w-5 sm:h-6 sm:w-6 shrink-0" />
              <span className="truncate">
                {timetable.branch} • {timetable.semester}
              </span>
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm mt-1">
              {timetable.lastUpdatedAt
                ? `Updated ${new Date(timetable.lastUpdatedAt).toLocaleDateString(undefined, {
                    day: 'numeric',
                    month: 'short',
                    year: 'numeric',
                  })}`
                : 'Weekly class & lab schedule'}
            </CardDescription>
          </div>

          <div className="flex flex-wrap items-center gap-2">
            {/* Day / Week View Switcher */}
            <div className="inline-flex rounded-lg border border-border/60 bg-background/60 p-0.5">
              <button
                type="button"
                onClick={() => setViewMode('day')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'day'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <List className="h-3.5 w-3.5" />
                Day
              </button>
              <button
                type="button"
                onClick={() => setViewMode('week')}
                className={`inline-flex items-center gap-1.5 rounded-md px-2.5 py-1.5 text-xs font-medium transition ${
                  viewMode === 'week'
                    ? 'bg-primary text-primary-foreground shadow-sm'
                    : 'text-muted-foreground hover:text-foreground'
                }`}
              >
                <LayoutGrid className="h-3.5 w-3.5" />
                Week
              </button>
            </div>

            <Button
              onClick={handleExportToCalendar}
              variant="outline"
              size="sm"
              className="h-8 text-xs gap-1.5"
            >
              <CalendarPlus className="h-3.5 w-3.5" />
              <span className="hidden sm:inline">Export .ics</span>
              <span className="sm:hidden">Export</span>
            </Button>
          </div>
        </div>
      </CardHeader>

      <CardContent className="p-3 sm:p-6">
        {viewMode === 'day' ? (
          <div className="space-y-4 sm:space-y-5">
            {/* Day Selector Tabs (horizontally scrollable on narrow mobile) */}
            <div className="flex gap-1.5 sm:gap-2 overflow-x-auto pb-1 -mx-1 px-1">
              {orderedSchedule.map((dayObj) => {
                const isSelected = dayObj.day === activeDaySchedule.day;
                const today = isActualToday(dayObj.day);
                return (
                  <button
                    key={dayObj.day}
                    type="button"
                    onClick={() => setSelectedDay(dayObj.day)}
                    className={`relative flex flex-col items-center justify-center rounded-xl border px-3 py-2 sm:px-4 sm:py-2.5 min-w-[68px] sm:min-w-[92px] shrink-0 transition ${
                      isSelected
                        ? 'bg-primary text-primary-foreground border-primary shadow-md'
                        : 'bg-background/60 border-border/60 text-foreground hover:bg-muted/60'
                    }`}
                  >
                    <span className="text-xs sm:text-sm font-semibold">
                      {dayObj.day.slice(0, 3)}
                    </span>
                    <span
                      className={`text-[10px] sm:text-[11px] mt-0.5 ${
                        isSelected ? 'text-primary-foreground/85' : 'text-muted-foreground'
                      }`}
                    >
                      {dayObj.classCount} {dayObj.classCount === 1 ? 'class' : 'classes'}
                    </span>
                    {today && (
                      <span
                        className={`mt-1 h-1.5 w-1.5 rounded-full ${
                          isSelected ? 'bg-primary-foreground' : 'bg-emerald-500'
                        }`}
                        title="Today"
                      />
                    )}
                  </button>
                );
              })}
            </div>

            {/* Active Day Header */}
            <div className="flex items-center justify-between gap-2 px-1">
              <div className="flex items-center gap-2">
                <h3 className="text-base sm:text-lg font-semibold">{activeDaySchedule.day}</h3>
                {isActualToday(activeDaySchedule.day) && (
                  <Badge className="bg-emerald-500/15 text-emerald-700 dark:text-emerald-300 border border-emerald-500/30 text-[10px]">
                    Today
                  </Badge>
                )}
              </div>
              <span className="text-xs text-muted-foreground">
                {activeDaySchedule.classCount}{' '}
                {activeDaySchedule.classCount === 1 ? 'period' : 'periods'} scheduled
              </span>
            </div>

            {/* Timeline View */}
            <div className="space-y-2.5">
              {activeDaySchedule.entries.map((entry, periodIndex) => {
                const isSaturday = activeDaySchedule.day === 'Saturday';
                if (isSaturday && periodIndex > saturdayLastSlotIndex) return null;

                const descriptor = timeSlotDescriptors[periodIndex];
                const isBreak = descriptor.isBreak;
                const empty = !isBreak && isEmptyClass(entry.subject);
                const lab = !isBreak && !empty && isLabEntry(entry);

                if (isBreak) {
                  return (
                    <div
                      key={`${activeDaySchedule.day}-${periodIndex}`}
                      className="flex items-center justify-between gap-2 rounded-xl border border-dashed border-border/70 bg-muted/30 px-3.5 py-2 sm:px-4"
                    >
                      <div className="flex items-center gap-2 text-xs sm:text-sm font-medium text-muted-foreground">
                        {descriptor.label === 'Short Break' ? (
                          <Coffee className="h-4 w-4 shrink-0 text-amber-600/80" />
                        ) : (
                          <UtensilsCrossed className="h-4 w-4 shrink-0 text-orange-600/80" />
                        )}
                        <span>{descriptor.label}</span>
                      </div>
                      <span className="text-[11px] sm:text-xs text-muted-foreground">
                        {descriptor.time}
                      </span>
                    </div>
                  );
                }

                return (
                  <div
                    key={`${activeDaySchedule.day}-${periodIndex}`}
                    className={`flex flex-col sm:flex-row sm:items-center gap-2.5 sm:gap-4 rounded-xl border p-3 sm:p-4 transition ${
                      empty
                        ? 'bg-muted/15 border-border/40 opacity-65'
                        : lab
                          ? 'bg-orange-50/70 dark:bg-orange-950/25 border-orange-300/60 dark:border-orange-700/50 shadow-sm'
                          : 'bg-background/80 border-border/60 shadow-sm hover:border-primary/40'
                    }`}
                  >
                    {/* Time Column */}
                    <div className="flex sm:flex-col items-center sm:items-start justify-between sm:justify-center sm:w-32 shrink-0 sm:border-r sm:border-border/50 sm:pr-4">
                      <span className="text-xs font-semibold text-primary">
                        {descriptor.label}
                      </span>
                      <span className="text-[11px] sm:text-xs text-muted-foreground flex items-center gap-1 mt-0.5">
                        <Clock className="h-3 w-3 shrink-0" />
                        {descriptor.time}
                      </span>
                    </div>

                    {/* Class Details */}
                    <div className="flex-1 min-w-0">
                      <div className="flex flex-wrap items-center gap-2">
                        <span
                          className={`text-sm sm:text-base font-semibold ${
                            empty ? 'text-muted-foreground font-normal' : 'text-foreground'
                          }`}
                        >
                          {empty ? 'No Class' : entry.subject}
                        </span>
                        {entry.subject_code && !empty && (
                          <Badge variant="outline" className="text-[10px] sm:text-[11px] font-mono">
                            {entry.subject_code}
                          </Badge>
                        )}
                        {lab && (
                          <Badge className="bg-orange-500/15 text-orange-700 dark:text-orange-300 border border-orange-500/30 text-[10px] gap-1">
                            <FlaskConical className="h-3 w-3" />
                            LAB
                          </Badge>
                        )}
                      </div>

                      {!empty && (entry.faculty_name || entry.room_number || entry.batch) && (
                        <div className="flex flex-wrap items-center gap-x-4 gap-y-1 mt-1.5 text-xs text-muted-foreground">
                          {entry.faculty_name && (
                            <span className="inline-flex items-center gap-1">
                              <UserIcon className="h-3 w-3 text-blue-500 shrink-0" />
                              {entry.faculty_name}
                            </span>
                          )}
                          {entry.room_number && (
                            <span className="inline-flex items-center gap-1">
                              <MapPin className="h-3 w-3 text-emerald-500 shrink-0" />
                              Room {entry.room_number}
                            </span>
                          )}
                          {entry.batch && (
                            <span className="inline-flex items-center gap-1">
                              <Users className="h-3 w-3 text-purple-500 shrink-0" />
                              Batch {entry.batch}
                            </span>
                          )}
                        </div>
                      )}
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
        ) : (
          /* Week Matrix View (horizontally scrollable inside card on smaller screens) */
          <div className="w-full overflow-x-auto rounded-xl border border-border/60 bg-background/60">
            <table className="w-full border-collapse text-xs sm:text-sm min-w-[760px]">
              <thead>
                <tr className="bg-muted/60 border-b border-border/60">
                  <th className="sticky left-0 z-10 bg-muted/95 backdrop-blur-sm px-3 py-2.5 text-left font-semibold whitespace-nowrap min-w-[96px] border-r border-border/50">
                    Day / Time
                  </th>
                  {timeSlotDescriptors.map((slot, idx) => (
                    <th
                      key={idx}
                      className={`px-2.5 py-2.5 text-center font-semibold whitespace-nowrap min-w-[105px] ${
                        slot.isBreak ? 'bg-muted/40 text-muted-foreground min-w-[76px]' : ''
                      }`}
                    >
                      <div>{slot.isBreak ? slot.label.split(' ')[0] : slot.label}</div>
                      <div className="text-[10px] font-normal text-muted-foreground mt-0.5">
                        {slot.time}
                      </div>
                    </th>
                  ))}
                </tr>
              </thead>
              <tbody>
                {orderedSchedule.map((dayObj) => {
                  const today = isActualToday(dayObj.day);
                  return (
                    <tr
                      key={dayObj.day}
                      className={`border-b last:border-b-0 border-border/40 ${
                        today ? 'bg-emerald-500/5' : ''
                      }`}
                    >
                      <td
                        className={`sticky left-0 z-10 backdrop-blur-sm px-3 py-3 font-semibold whitespace-nowrap border-r border-border/50 ${
                          today ? 'bg-emerald-500/15 text-emerald-700 dark:text-emerald-300' : 'bg-background/95'
                        }`}
                      >
                        <div className="flex items-center gap-1.5">
                          <span>{dayObj.day.slice(0, 3)}</span>
                          {today && <span className="h-1.5 w-1.5 rounded-full bg-emerald-500" />}
                        </div>
                      </td>
                      {dayObj.entries.map((entry, idx) => {
                        const slot = timeSlotDescriptors[idx];
                        const isSatCutoff = dayObj.day === 'Saturday' && idx > saturdayLastSlotIndex;
                        if (isSatCutoff) {
                          return (
                            <td
                              key={idx}
                              className="px-2 py-2.5 text-center text-[11px] text-muted-foreground/50 bg-muted/20"
                            >
                              —
                            </td>
                          );
                        }
                        if (slot.isBreak) {
                          return (
                            <td
                              key={idx}
                              className="px-2 py-2.5 text-center text-[11px] text-muted-foreground bg-muted/25"
                            >
                              {slot.label === 'Short Break' ? 'Break' : 'Lunch'}
                            </td>
                          );
                        }
                        const empty = isEmptyClass(entry.subject);
                        const lab = !empty && isLabEntry(entry);
                        return (
                          <td
                            key={idx}
                            className={`px-2.5 py-2.5 align-top border-l border-border/30 ${
                              lab ? 'bg-orange-500/10' : ''
                            }`}
                          >
                            {empty ? (
                              <span className="text-[11px] text-muted-foreground/60">—</span>
                            ) : (
                              <div className="space-y-0.5">
                                <div className="font-semibold text-xs leading-snug">
                                  {entry.subject}
                                </div>
                                {entry.subject_code && (
                                  <div className="text-[10px] font-mono text-muted-foreground">
                                    {entry.subject_code}
                                  </div>
                                )}
                                {(entry.room_number || entry.batch) && (
                                  <div className="text-[10px] text-muted-foreground">
                                    {[
                                      entry.room_number ? `Rm ${entry.room_number}` : null,
                                      entry.batch || null,
                                    ]
                                      .filter(Boolean)
                                      .join(' • ')}
                                  </div>
                                )}
                              </div>
                            )}
                          </td>
                        );
                      })}
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        )}
      </CardContent>
    </Card>
  );
}

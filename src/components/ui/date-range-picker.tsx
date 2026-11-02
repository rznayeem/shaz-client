'use client';

import * as React from 'react';
import {
  format,
  subDays,
  startOfMonth,
  endOfMonth,
  subMonths,
  startOfWeek,
  endOfWeek,
  eachDayOfInterval,
  isSameMonth,
  isSameDay,
  isWithinInterval,
  addMonths,
  parseISO,
  isValid,
  startOfDay,
  endOfDay,
} from 'date-fns';
import {
  Calendar as CalendarIcon,
  ChevronLeft,
  ChevronRight,
  Check,
  RotateCcw,
} from 'lucide-react';
import { cn } from 'cn';
import { Button } from '@/components/ui/button';
import {
  Popover,
  PopoverContent,
  PopoverTrigger,
} from '@/components/ui/popover';

export interface DateRange {
  startDate: string; // YYYY-MM-DD
  endDate: string; // YYYY-MM-DD
  period?: string;
  label?: string;
}

interface DateRangePickerProps {
  startDate?: string;
  endDate?: string;
  period?: string;
  onApply: (range: DateRange) => void;
  className?: string;
  disabled?: boolean;
}

interface PresetOption {
  key: string;
  label: string;
  getRange: () => { start: Date; end: Date };
}

const PRESETS: PresetOption[] = [
  {
    key: 'today',
    label: 'Today',
    getRange: () => {
      const now = new Date();
      return { start: startOfDay(now), end: endOfDay(now) };
    },
  },
  {
    key: 'yesterday',
    label: 'Yesterday',
    getRange: () => {
      const y = subDays(new Date(), 1);
      return { start: startOfDay(y), end: endOfDay(y) };
    },
  },
  {
    key: '7d',
    label: 'Last 7 Days',
    getRange: () => {
      const now = new Date();
      return { start: startOfDay(subDays(now, 6)), end: endOfDay(now) };
    },
  },
  {
    key: '30d',
    label: 'Last 30 Days',
    getRange: () => {
      const now = new Date();
      return { start: startOfDay(subDays(now, 29)), end: endOfDay(now) };
    },
  },
  {
    key: 'this_month',
    label: 'This Month',
    getRange: () => {
      const now = new Date();
      return { start: startOfMonth(now), end: endOfDay(now) };
    },
  },
  {
    key: 'last_month',
    label: 'Last Month',
    getRange: () => {
      const prev = subMonths(new Date(), 1);
      return { start: startOfMonth(prev), end: endOfMonth(prev) };
    },
  },
  {
    key: '90d',
    label: 'Last 90 Days',
    getRange: () => {
      const now = new Date();
      return { start: startOfDay(subDays(now, 89)), end: endOfDay(now) };
    },
  },
  {
    key: '365d',
    label: 'Last 12 Months',
    getRange: () => {
      const now = new Date();
      return { start: startOfDay(subDays(now, 364)), end: endOfDay(now) };
    },
  },
  {
    key: 'all',
    label: 'All Time',
    getRange: () => {
      return { start: new Date('2022-01-01T00:00:00'), end: new Date() };
    },
  },
];

export function DateRangePicker({
  startDate: initStart,
  endDate: initEnd,
  period = '30d',
  onApply,
  className,
  disabled = false,
}: DateRangePickerProps) {
  const [open, setOpen] = React.useState(false);

  // Helper to parse dates safely
  const parseSafe = (val?: string) => {
    if (!val) return null;
    const d = parseISO(val);
    return isValid(d) ? d : null;
  };

  const getInitialRange = React.useCallback(() => {
    if (initStart && initEnd) {
      const s = parseSafe(initStart);
      const e = parseSafe(initEnd);
      if (s && e)
        return { start: s, end: e, selectedPreset: period || 'custom' };
    }
    const matchedPreset = PRESETS.find(p => p.key === period) || PRESETS[3]; // default 30d
    const r = matchedPreset.getRange();
    return { start: r.start, end: r.end, selectedPreset: matchedPreset.key };
  }, [initStart, initEnd, period]);

  const initial = getInitialRange();
  const [rangeStart, setRangeStart] = React.useState<Date | null>(
    initial.start,
  );
  const [rangeEnd, setRangeEnd] = React.useState<Date | null>(initial.end);
  const [hoverDate, setHoverDate] = React.useState<Date | null>(null);
  const [currentMonth, setCurrentMonth] = React.useState<Date>(
    initial.end || new Date(),
  );
  const [activePreset, setActivePreset] = React.useState<string>(
    initial.selectedPreset,
  );

  // Sync state if props change externally
  React.useEffect(() => {
    const updated = getInitialRange();
    setRangeStart(updated.start);
    setRangeEnd(updated.end);
    setActivePreset(updated.selectedPreset);
    if (updated.end) {
      setCurrentMonth(updated.end);
    }
  }, [getInitialRange]);

  const handleSelectPreset = (preset: PresetOption) => {
    const { start, end } = preset.getRange();
    setRangeStart(start);
    setRangeEnd(end);
    setActivePreset(preset.key);
    setCurrentMonth(end);
  };

  const handleDayClick = (day: Date) => {
    setActivePreset('custom');

    // If no start date or both already selected, start a fresh range
    if (!rangeStart || (rangeStart && rangeEnd)) {
      setRangeStart(startOfDay(day));
      setRangeEnd(null);
    } else {
      // If start is selected but not end
      if (day < rangeStart) {
        // Clicked before start: make this the new start
        setRangeStart(startOfDay(day));
        setRangeEnd(null);
      } else {
        // Clicked after start: set end
        setRangeEnd(endOfDay(day));
      }
    }
  };

  const handleApply = () => {
    if (!rangeStart) return;
    const finalEnd = rangeEnd || rangeStart;
    const startStr = format(rangeStart, 'yyyy-MM-dd');
    const endStr = format(finalEnd, 'yyyy-MM-dd');

    onApply({
      startDate: startStr,
      endDate: endStr,
      period: activePreset,
      label:
        PRESETS.find(p => p.key === activePreset)?.label ||
        `${format(rangeStart, 'MMM dd, yyyy')} – ${format(finalEnd, 'MMM dd, yyyy')}`,
    });
    setOpen(false);
  };

  const handleReset = () => {
    const defaultPreset = PRESETS[3]; // 30d
    const r = defaultPreset.getRange();
    setRangeStart(r.start);
    setRangeEnd(r.end);
    setActivePreset('30d');
    setCurrentMonth(r.end);
  };

  // Calendar matrix calculations for a given month
  const renderMonthCalendar = (monthDate: Date) => {
    const monthStart = startOfMonth(monthDate);
    const monthEnd = endOfMonth(monthDate);
    const calStart = startOfWeek(monthStart, { weekStartsOn: 0 }); // Sunday
    const calEnd = endOfWeek(monthEnd, { weekStartsOn: 0 });
    const days = eachDayOfInterval({ start: calStart, end: calEnd });

    return (
      <div className="w-65 select-none">
        {/* Month Title */}
        <div className="text-xs font-semibold text-foreground text-center py-1.5">
          {format(monthDate, 'MMMM yyyy')}
        </div>

        {/* Days of week */}
        <div className="grid grid-cols-7 gap-0.5 text-center text-[10px] font-medium text-muted-foreground pb-1">
          <span>Su</span>
          <span>Mo</span>
          <span>Tu</span>
          <span>We</span>
          <span>Th</span>
          <span>Fr</span>
          <span>Sa</span>
        </div>

        {/* Day cells */}
        <div className="grid grid-cols-7 gap-0.5">
          {days.map(day => {
            const isCurrentM = isSameMonth(day, monthDate);
            const isStart = rangeStart ? isSameDay(day, rangeStart) : false;
            const isEnd = rangeEnd ? isSameDay(day, rangeEnd) : false;
            const isToday = isSameDay(day, new Date());

            // Active in-range
            let inRange = false;
            if (rangeStart && rangeEnd) {
              inRange = isWithinInterval(day, {
                start: rangeStart,
                end: rangeEnd,
              });
            } else if (rangeStart && hoverDate && !rangeEnd) {
              const [min, max] =
                day < rangeStart ? [day, rangeStart] : [rangeStart, day];
              inRange = isWithinInterval(day, { start: min, end: max });
            }

            return (
              <button
                key={day.toISOString()}
                type="button"
                onClick={() => handleDayClick(day)}
                onMouseEnter={() =>
                  rangeStart && !rangeEnd && setHoverDate(day)
                }
                className={cn(
                  'h-8 w-full text-xs font-normal transition-all relative flex items-center justify-center',
                  !isCurrentM &&
                    'text-muted-foreground/30 hover:text-muted-foreground',
                  isCurrentM && 'text-foreground',
                  inRange &&
                    !isStart &&
                    !isEnd &&
                    'bg-primary/10 text-primary dark:bg-primary/20',
                  (isStart || isEnd) &&
                    'bg-primary text-primary-foreground font-semibold rounded-md shadow-xs z-10',
                  isStart && rangeEnd && !isEnd && 'rounded-r-none',
                  isEnd && rangeStart && !isStart && 'rounded-l-none',
                  isToday &&
                    !isStart &&
                    !isEnd &&
                    'font-bold underline decoration-primary underline-offset-4',
                  'hover:bg-primary/20 hover:text-foreground rounded-md',
                )}
              >
                {format(day, 'd')}
              </button>
            );
          })}
        </div>
      </div>
    );
  };

  // Button Display Label
  const displayLabel = React.useMemo(() => {
    if (activePreset && activePreset !== 'custom') {
      const p = PRESETS.find(x => x.key === activePreset);
      if (p) {
        if (rangeStart && rangeEnd) {
          return `${p.label} (${format(rangeStart, 'MMM d')} – ${format(rangeEnd, 'MMM d')})`;
        }
        return p.label;
      }
    }
    if (rangeStart && rangeEnd) {
      if (rangeStart.getFullYear() === rangeEnd.getFullYear()) {
        return `${format(rangeStart, 'MMM d')} – ${format(rangeEnd, 'MMM d, yyyy')}`;
      }
      return `${format(rangeStart, 'MMM d, yyyy')} – ${format(rangeEnd, 'MMM d, yyyy')}`;
    }
    if (rangeStart) {
      return `From ${format(rangeStart, 'MMM d, yyyy')}`;
    }
    return 'Select Date Range';
  }, [activePreset, rangeStart, rangeEnd]);

  return (
    <Popover open={open} onOpenChange={setOpen}>
      <PopoverTrigger
        render={
          <Button
            variant="outline"
            size="sm"
            disabled={disabled}
            className={cn(
              'h-8.5 gap-2 px-3 text-xs font-medium border-input bg-background/80 hover:bg-muted/70 hover:border-foreground/20 shadow-xs transition-all justify-start text-left',
              className,
            )}
          />
        }
      >
        <CalendarIcon className="h-3.5 w-3.5 text-primary shrink-0" />
        <span className="truncate max-w-52.5">{displayLabel}</span>
      </PopoverTrigger>

      <PopoverContent
        align="start"
        sideOffset={6}
        className="w-auto p-0 rounded-xl shadow-xl border bg-popover text-popover-foreground overflow-hidden"
      >
        <div className="flex flex-col sm:flex-row divide-y sm:divide-y-0 sm:divide-x divide-border">
          {/* ─── Left Sidebar: Presets ──────────────────────────── */}
          <div className="p-2 sm:w-40 flex sm:flex-col gap-1 overflow-x-auto sm:overflow-visible shrink-0 bg-muted/20">
            <div className="text-[11px] font-semibold text-muted-foreground px-2 py-1 hidden sm:block uppercase tracking-wider">
              Presets
            </div>
            {PRESETS.map(p => {
              const isSelected = activePreset === p.key;
              return (
                <button
                  key={p.key}
                  type="button"
                  onClick={() => handleSelectPreset(p)}
                  className={cn(
                    'flex items-center justify-between px-2.5 py-1.5 text-xs rounded-lg transition-colors text-left shrink-0 sm:w-full font-medium',
                    isSelected
                      ? 'bg-primary text-primary-foreground font-semibold shadow-xs'
                      : 'text-muted-foreground hover:text-foreground hover:bg-muted/60',
                  )}
                >
                  <span>{p.label}</span>
                  {isSelected && (
                    <Check className="h-3.5 w-3.5 ml-1 shrink-0" />
                  )}
                </button>
              );
            })}
          </div>

          {/* ─── Right Area: Calendars + Header + Footer ───────── */}
          <div className="p-3.5 flex flex-col gap-3">
            {/* Month Navigation Header */}
            <div className="flex items-center justify-between px-1">
              <span className="text-xs font-medium text-muted-foreground">
                Custom Date Window
              </span>
              <div className="flex items-center gap-1">
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setCurrentMonth(prev => subMonths(prev, 1))}
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <Button
                  variant="ghost"
                  size="icon-xs"
                  onClick={() => setCurrentMonth(prev => addMonths(prev, 1))}
                  className="h-7 w-7 text-muted-foreground hover:text-foreground"
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            {/* Side-by-side Months (1 on mobile, 2 on sm+) */}
            <div className="flex items-start gap-4">
              {renderMonthCalendar(subMonths(currentMonth, 1))}
              <div className="hidden md:block">
                {renderMonthCalendar(currentMonth)}
              </div>
            </div>

            {/* Summary & Actions Footer */}
            <div className="pt-2 border-t flex flex-wrap items-center justify-between gap-2">
              <div className="text-[11px] text-muted-foreground">
                {rangeStart && rangeEnd ? (
                  <span>
                    Range:{' '}
                    <strong className="text-foreground">
                      {format(rangeStart, 'yyyy-MM-dd')}
                    </strong>{' '}
                    to{' '}
                    <strong className="text-foreground">
                      {format(rangeEnd, 'yyyy-MM-dd')}
                    </strong>
                  </span>
                ) : rangeStart ? (
                  <span className="text-amber-600 dark:text-amber-400">
                    Click end date on calendar
                  </span>
                ) : (
                  <span>Choose start and end dates</span>
                )}
              </div>

              <div className="flex items-center gap-1.5 ml-auto">
                <Button
                  variant="ghost"
                  size="sm"
                  onClick={handleReset}
                  className="h-7 px-2 text-xs text-muted-foreground hover:text-foreground gap-1"
                >
                  <RotateCcw className="h-3 w-3" />
                  Reset
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setOpen(false)}
                  className="h-7 px-2.5 text-xs"
                >
                  Cancel
                </Button>
                <Button
                  variant="default"
                  size="sm"
                  onClick={handleApply}
                  disabled={!rangeStart}
                  className="h-7 px-3 text-xs font-semibold shadow-xs"
                >
                  Apply Range
                </Button>
              </div>
            </div>
          </div>
        </div>
      </PopoverContent>
    </Popover>
  );
}

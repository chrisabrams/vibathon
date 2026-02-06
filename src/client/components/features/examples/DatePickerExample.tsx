import { useState } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addDays, subDays } from 'date-fns';
import { ChevronLeft, ChevronRight, Calendar } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

interface DatePickerProps {
  selected: Date | null;
  onChange: (date: Date) => void;
  minDate?: Date;
  maxDate?: Date;
}

function DatePicker({ selected, onChange, minDate, maxDate }: DatePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const startDate = subDays(monthStart, monthStart.getDay());
  const endDate = addDays(monthEnd, 6 - monthEnd.getDay());

  const days = eachDayOfInterval({ start: startDate, end: endDate });

  const isDisabled = (date: Date) => {
    if (minDate && date < minDate) return true;
    if (maxDate && date > maxDate) return true;
    return false;
  };

  return (
    <div className="p-3 border rounded-lg bg-background w-fit">
      {/* Header */}
      <div className="flex items-center justify-between mb-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-medium">{format(currentMonth, 'MMMM yyyy')}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      {/* Day Headers */}
      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAYS.map((day) => (
          <div key={day} className="h-8 w-8 flex items-center justify-center text-xs text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      {/* Days Grid */}
      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isSelected = selected && isSameDay(day, selected);
          const isCurrentMonth = isSameMonth(day, currentMonth);
          const disabled = isDisabled(day);

          return (
            <button
              key={day.toISOString()}
              onClick={() => !disabled && onChange(day)}
              disabled={disabled}
              className={`
                h-8 w-8 rounded-md text-sm transition-colors
                ${!isCurrentMonth ? 'text-muted-foreground/50' : ''}
                ${isSelected ? 'bg-primary text-primary-foreground' : ''}
                ${isToday(day) && !isSelected ? 'border border-primary' : ''}
                ${disabled ? 'opacity-30 cursor-not-allowed' : 'hover:bg-muted'}
              `}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>

      {/* Today Button */}
      <div className="mt-2 pt-2 border-t">
        <Button
          variant="ghost"
          size="sm"
          className="w-full text-xs"
          onClick={() => {
            setCurrentMonth(new Date());
            onChange(new Date());
          }}
        >
          Today
        </Button>
      </div>
    </div>
  );
}

interface DateRangePickerProps {
  startDate: Date | null;
  endDate: Date | null;
  onChange: (start: Date | null, end: Date | null) => void;
}

function DateRangePicker({ startDate, endDate, onChange }: DateRangePickerProps) {
  const [currentMonth, setCurrentMonth] = useState(startDate || new Date());
  const [selecting, setSelecting] = useState<'start' | 'end'>('start');

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const calendarStart = subDays(monthStart, monthStart.getDay());
  const calendarEnd = addDays(monthEnd, 6 - monthEnd.getDay());

  const days = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  const handleSelect = (date: Date) => {
    if (selecting === 'start') {
      onChange(date, null);
      setSelecting('end');
    } else {
      if (startDate && date < startDate) {
        onChange(date, startDate);
      } else {
        onChange(startDate, date);
      }
      setSelecting('start');
    }
  };

  const isInRange = (date: Date) => {
    if (!startDate || !endDate) return false;
    return date >= startDate && date <= endDate;
  };

  return (
    <div className="p-3 border rounded-lg bg-background w-fit">
      <div className="flex items-center justify-between mb-2">
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}
        >
          <ChevronLeft className="h-4 w-4" />
        </Button>
        <span className="font-medium">{format(currentMonth, 'MMMM yyyy')}</span>
        <Button
          variant="ghost"
          size="icon"
          className="h-7 w-7"
          onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}
        >
          <ChevronRight className="h-4 w-4" />
        </Button>
      </div>

      <div className="text-xs text-muted-foreground mb-2 text-center">
        {selecting === 'start' ? 'Select start date' : 'Select end date'}
      </div>

      <div className="grid grid-cols-7 gap-1 mb-1">
        {DAYS.map((day) => (
          <div key={day} className="h-8 w-8 flex items-center justify-center text-xs text-muted-foreground">
            {day}
          </div>
        ))}
      </div>

      <div className="grid grid-cols-7 gap-1">
        {days.map((day) => {
          const isStart = startDate && isSameDay(day, startDate);
          const isEnd = endDate && isSameDay(day, endDate);
          const inRange = isInRange(day);
          const isCurrentMonth = isSameMonth(day, currentMonth);

          return (
            <button
              key={day.toISOString()}
              onClick={() => handleSelect(day)}
              className={`
                h-8 w-8 rounded-md text-sm transition-colors
                ${!isCurrentMonth ? 'text-muted-foreground/50' : ''}
                ${isStart || isEnd ? 'bg-primary text-primary-foreground' : ''}
                ${inRange && !isStart && !isEnd ? 'bg-primary/20' : ''}
                ${!isStart && !isEnd && !inRange ? 'hover:bg-muted' : ''}
              `}
            >
              {format(day, 'd')}
            </button>
          );
        })}
      </div>

      {startDate && endDate && (
        <div className="mt-2 pt-2 border-t text-xs text-center text-muted-foreground">
          {format(startDate, 'MMM d')} - {format(endDate, 'MMM d, yyyy')}
        </div>
      )}
    </div>
  );
}

export function DatePickerExample() {
  const [singleDate, setSingleDate] = useState<Date | null>(new Date());
  const [rangeStart, setRangeStart] = useState<Date | null>(new Date());
  const [rangeEnd, setRangeEnd] = useState<Date | null>(addDays(new Date(), 7));
  const [showPicker, setShowPicker] = useState(false);

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Date Picker</CardTitle>
          <CardDescription>
            Calendar date pickers with single date and date range selection
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Single Date Picker */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Single Date Picker</h4>
            <div className="flex gap-4 flex-wrap">
              <DatePicker
                selected={singleDate}
                onChange={setSingleDate}
              />
              <div className="flex-1 min-w-[200px]">
                <p className="text-sm text-muted-foreground mb-2">Selected:</p>
                <p className="font-medium">
                  {singleDate ? format(singleDate, 'EEEE, MMMM d, yyyy') : 'No date selected'}
                </p>
              </div>
            </div>
          </div>

          {/* Date Range Picker */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">Date Range Picker</h4>
            <div className="flex gap-4 flex-wrap">
              <DateRangePicker
                startDate={rangeStart}
                endDate={rangeEnd}
                onChange={(start, end) => {
                  setRangeStart(start);
                  setRangeEnd(end);
                }}
              />
              <div className="flex-1 min-w-[200px]">
                <p className="text-sm text-muted-foreground mb-2">Selected Range:</p>
                <p className="font-medium">
                  {rangeStart && rangeEnd
                    ? `${format(rangeStart, 'MMM d')} - ${format(rangeEnd, 'MMM d, yyyy')}`
                    : rangeStart
                    ? `${format(rangeStart, 'MMM d, yyyy')} - ...`
                    : 'No range selected'}
                </p>
              </div>
            </div>
          </div>

          {/* Inline Trigger */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">Input with Dropdown</h4>
            <div className="relative w-fit">
              <Button
                variant="outline"
                className="w-64 justify-start text-left font-normal"
                onClick={() => setShowPicker(!showPicker)}
              >
                <Calendar className="mr-2 h-4 w-4" />
                {singleDate ? format(singleDate, 'PPP') : 'Pick a date'}
              </Button>
              {showPicker && (
                <div className="absolute top-full left-0 mt-1 z-10 shadow-lg">
                  <DatePicker
                    selected={singleDate}
                    onChange={(date) => {
                      setSingleDate(date);
                      setShowPicker(false);
                    }}
                  />
                </div>
              )}
            </div>
          </div>

          {/* With Constraints */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">With Min/Max Dates</h4>
            <p className="text-xs text-muted-foreground">
              Only dates between today and 30 days from now are selectable
            </p>
            <DatePicker
              selected={singleDate}
              onChange={setSingleDate}
              minDate={new Date()}
              maxDate={addDays(new Date(), 30)}
            />
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Date Picker with date-fns</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { format, startOfMonth, endOfMonth, eachDayOfInterval,
  isSameMonth, isSameDay, addMonths, subMonths } from 'date-fns';

function DatePicker({ selected, onChange }) {
  const [currentMonth, setCurrentMonth] = useState(selected || new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  return (
    <div className="calendar">
      <div className="header">
        <button onClick={() => setCurrentMonth(subMonths(currentMonth, 1))}>
          &lt;
        </button>
        <span>{format(currentMonth, 'MMMM yyyy')}</span>
        <button onClick={() => setCurrentMonth(addMonths(currentMonth, 1))}>
          &gt;
        </button>
      </div>
      <div className="grid grid-cols-7">
        {days.map(day => (
          <button
            key={day.toISOString()}
            onClick={() => onChange(day)}
            className={isSameDay(day, selected) ? 'selected' : ''}
          >
            {format(day, 'd')}
          </button>
        ))}
      </div>
    </div>
  );
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

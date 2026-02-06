import { useState } from 'react';
import { format, addMonths, subMonths, startOfMonth, endOfMonth, eachDayOfInterval, isSameMonth, isSameDay, isToday, addDays, subDays, startOfWeek, endOfWeek, addWeeks, subWeeks } from 'date-fns';
import { ChevronLeft, ChevronRight, Plus } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface CalendarEvent {
  id: string;
  title: string;
  date: Date;
  color: string;
}

const EVENT_COLORS = [
  'bg-blue-500',
  'bg-green-500',
  'bg-purple-500',
  'bg-orange-500',
  'bg-pink-500',
  'bg-cyan-500',
];

const INITIAL_EVENTS: CalendarEvent[] = [
  { id: '1', title: 'Team Meeting', date: new Date(), color: 'bg-blue-500' },
  { id: '2', title: 'Project Deadline', date: addDays(new Date(), 2), color: 'bg-red-500' },
  { id: '3', title: 'Lunch with Sarah', date: addDays(new Date(), 1), color: 'bg-green-500' },
  { id: '4', title: 'Code Review', date: addDays(new Date(), 3), color: 'bg-purple-500' },
  { id: '5', title: 'Sprint Planning', date: addDays(new Date(), 5), color: 'bg-orange-500' },
];

const DAYS = ['Sun', 'Mon', 'Tue', 'Wed', 'Thu', 'Fri', 'Sat'];

type ViewMode = 'month' | 'week';

export function CalendarViewExample() {
  const [currentDate, setCurrentDate] = useState(new Date());
  const [events, setEvents] = useState<CalendarEvent[]>(INITIAL_EVENTS);
  const [viewMode, setViewMode] = useState<ViewMode>('month');
  const [selectedDate, setSelectedDate] = useState<Date | null>(null);
  const [newEventTitle, setNewEventTitle] = useState('');

  // Month view calculations
  const monthStart = startOfMonth(currentDate);
  const monthEnd = endOfMonth(currentDate);
  const calendarStart = subDays(monthStart, monthStart.getDay());
  const calendarEnd = addDays(monthEnd, 6 - monthEnd.getDay());
  const monthDays = eachDayOfInterval({ start: calendarStart, end: calendarEnd });

  // Week view calculations
  const weekStart = startOfWeek(currentDate);
  const weekEnd = endOfWeek(currentDate);
  const weekDays = eachDayOfInterval({ start: weekStart, end: weekEnd });

  const getEventsForDay = (date: Date) => events.filter((e) => isSameDay(e.date, date));

  const navigate = (direction: 'prev' | 'next') => {
    if (viewMode === 'month') {
      setCurrentDate(direction === 'prev' ? subMonths(currentDate, 1) : addMonths(currentDate, 1));
    } else {
      setCurrentDate(direction === 'prev' ? subWeeks(currentDate, 1) : addWeeks(currentDate, 1));
    }
  };

  const addEvent = () => {
    if (!selectedDate || !newEventTitle.trim()) return;

    const newEvent: CalendarEvent = {
      id: crypto.randomUUID(),
      title: newEventTitle.trim(),
      date: selectedDate,
      color: EVENT_COLORS[Math.floor(Math.random() * EVENT_COLORS.length)],
    };

    setEvents([...events, newEvent]);
    setNewEventTitle('');
  };

  const deleteEvent = (id: string) => {
    setEvents(events.filter((e) => e.id !== id));
  };

  const renderDayCell = (day: Date, isWeekView: boolean = false) => {
    const dayEvents = getEventsForDay(day);
    const isSelected = selectedDate && isSameDay(day, selectedDate);
    const isCurrentMonth = isSameMonth(day, currentDate);

    return (
      <div
        key={day.toISOString()}
        className={`
          ${isWeekView ? 'min-h-[200px]' : 'min-h-[80px]'}
          p-1 border-b border-r cursor-pointer transition-colors
          ${!isCurrentMonth && !isWeekView ? 'bg-muted/30' : ''}
          ${isSelected ? 'bg-primary/10 ring-2 ring-primary ring-inset' : 'hover:bg-muted/50'}
        `}
        onClick={() => setSelectedDate(day)}
      >
        <div className={`
          text-xs font-medium mb-1 h-6 w-6 rounded-full flex items-center justify-center
          ${isToday(day) ? 'bg-primary text-primary-foreground' : ''}
        `}>
          {format(day, 'd')}
        </div>
        <div className="space-y-0.5">
          {dayEvents.slice(0, isWeekView ? 10 : 2).map((event) => (
            <div
              key={event.id}
              className={`${event.color} text-white text-xs px-1 py-0.5 rounded truncate`}
              title={event.title}
            >
              {event.title}
            </div>
          ))}
          {dayEvents.length > (isWeekView ? 10 : 2) && (
            <div className="text-xs text-muted-foreground">
              +{dayEvents.length - (isWeekView ? 10 : 2)} more
            </div>
          )}
        </div>
      </div>
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Calendar View</CardTitle>
          <CardDescription>
            Monthly and weekly calendar views with event management
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Controls */}
          <div className="flex items-center justify-between flex-wrap gap-2">
            <div className="flex items-center gap-2">
              <Button variant="outline" size="icon" onClick={() => navigate('prev')}>
                <ChevronLeft className="h-4 w-4" />
              </Button>
              <h3 className="font-medium min-w-[200px] text-center">
                {viewMode === 'month'
                  ? format(currentDate, 'MMMM yyyy')
                  : `Week of ${format(weekStart, 'MMM d')} - ${format(weekEnd, 'MMM d, yyyy')}`}
              </h3>
              <Button variant="outline" size="icon" onClick={() => navigate('next')}>
                <ChevronRight className="h-4 w-4" />
              </Button>
              <Button variant="ghost" size="sm" onClick={() => setCurrentDate(new Date())}>
                Today
              </Button>
            </div>
            <div className="flex gap-2">
              <Button
                variant={viewMode === 'month' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('month')}
              >
                Month
              </Button>
              <Button
                variant={viewMode === 'week' ? 'default' : 'outline'}
                size="sm"
                onClick={() => setViewMode('week')}
              >
                Week
              </Button>
            </div>
          </div>

          {/* Calendar Grid */}
          <div className="border rounded-lg overflow-hidden">
            {/* Day Headers */}
            <div className="grid grid-cols-7 bg-muted/50">
              {DAYS.map((day) => (
                <div key={day} className="p-2 text-center text-sm font-medium border-b border-r last:border-r-0">
                  {day}
                </div>
              ))}
            </div>

            {/* Calendar Body */}
            {viewMode === 'month' ? (
              <div className="grid grid-cols-7">
                {monthDays.map((day) => renderDayCell(day))}
              </div>
            ) : (
              <div className="grid grid-cols-7">
                {weekDays.map((day) => renderDayCell(day, true))}
              </div>
            )}
          </div>

          {/* Event Panel */}
          {selectedDate && (
            <div className="p-4 border rounded-lg bg-muted/30">
              <h4 className="font-medium mb-3">
                {format(selectedDate, 'EEEE, MMMM d, yyyy')}
              </h4>

              {/* Add Event */}
              <div className="flex gap-2 mb-3">
                <Input
                  value={newEventTitle}
                  onChange={(e) => setNewEventTitle(e.target.value)}
                  placeholder="Add event..."
                  onKeyDown={(e) => e.key === 'Enter' && addEvent()}
                />
                <Button onClick={addEvent} disabled={!newEventTitle.trim()}>
                  <Plus className="h-4 w-4" />
                </Button>
              </div>

              {/* Events List */}
              <div className="space-y-2">
                {getEventsForDay(selectedDate).length === 0 ? (
                  <p className="text-sm text-muted-foreground">No events for this day</p>
                ) : (
                  getEventsForDay(selectedDate).map((event) => (
                    <div
                      key={event.id}
                      className="flex items-center justify-between p-2 bg-background rounded-md"
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-3 h-3 rounded-full ${event.color}`} />
                        <span className="text-sm">{event.title}</span>
                      </div>
                      <Button
                        variant="ghost"
                        size="sm"
                        className="h-7 text-xs text-muted-foreground hover:text-destructive"
                        onClick={() => deleteEvent(event.id)}
                      >
                        Remove
                      </Button>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Calendar Grid</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { startOfMonth, endOfMonth, eachDayOfInterval,
  isSameDay, format } from 'date-fns';

function CalendarView({ events, onDateSelect }) {
  const [currentMonth, setCurrentMonth] = useState(new Date());

  const monthStart = startOfMonth(currentMonth);
  const monthEnd = endOfMonth(currentMonth);
  const days = eachDayOfInterval({ start: monthStart, end: monthEnd });

  const getEventsForDay = (date) =>
    events.filter(e => isSameDay(e.date, date));

  return (
    <div className="calendar-grid">
      {/* Header with day names */}
      <div className="grid grid-cols-7">
        {['Sun','Mon','Tue','Wed','Thu','Fri','Sat'].map(day => (
          <div key={day}>{day}</div>
        ))}
      </div>

      {/* Day cells */}
      <div className="grid grid-cols-7">
        {days.map(day => (
          <div
            key={day.toISOString()}
            onClick={() => onDateSelect(day)}
            className="min-h-[80px] p-1 border"
          >
            <span>{format(day, 'd')}</span>
            {getEventsForDay(day).map(event => (
              <div key={event.id} className="event-chip">
                {event.title}
              </div>
            ))}
          </div>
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

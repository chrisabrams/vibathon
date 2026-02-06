import { useState } from 'react';
import { format, addDays, isSameDay } from 'date-fns';
import { Clock, ChevronLeft, ChevronRight, Check, Calendar } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface TimeSlot {
  time: string;
  available: boolean;
}

interface DaySchedule {
  date: Date;
  slots: TimeSlot[];
}

// Generate time slots for a day
const generateTimeSlots = (startHour: number, endHour: number, intervalMinutes: number): TimeSlot[] => {
  const slots: TimeSlot[] = [];
  for (let hour = startHour; hour < endHour; hour++) {
    for (let minute = 0; minute < 60; minute += intervalMinutes) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      // Randomly mark some slots as unavailable for demo
      const available = Math.random() > 0.3;
      slots.push({ time, available });
    }
  }
  return slots;
};

// Generate schedule for multiple days
const generateWeekSchedule = (): DaySchedule[] => {
  const schedule: DaySchedule[] = [];
  for (let i = 0; i < 7; i++) {
    const date = addDays(new Date(), i);
    // Skip weekends
    const dayOfWeek = date.getDay();
    if (dayOfWeek === 0 || dayOfWeek === 6) {
      schedule.push({ date, slots: [] });
    } else {
      schedule.push({ date, slots: generateTimeSlots(9, 17, 30) });
    }
  }
  return schedule;
};

export function TimeSlotPickerExample() {
  const [schedule] = useState<DaySchedule[]>(generateWeekSchedule);
  const [selectedSlot, setSelectedSlot] = useState<{ date: Date; time: string } | null>(null);
  const [weekOffset, setWeekOffset] = useState(0);

  // Simple time picker state
  const [selectedTime, setSelectedTime] = useState('09:00');

  // Duration picker state
  const [duration, setDuration] = useState(30);
  const durations = [15, 30, 45, 60, 90, 120];

  const getDisplaySchedule = () => {
    // In a real app, you'd fetch different weeks
    return schedule;
  };

  const handleSlotSelect = (date: Date, time: string) => {
    setSelectedSlot({ date, time });
  };

  const isSlotSelected = (date: Date, time: string) => {
    return selectedSlot && isSameDay(selectedSlot.date, date) && selectedSlot.time === time;
  };

  // Generate simple time options
  const timeOptions = [];
  for (let h = 0; h < 24; h++) {
    for (let m = 0; m < 60; m += 30) {
      timeOptions.push(`${h.toString().padStart(2, '0')}:${m.toString().padStart(2, '0')}`);
    }
  }

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Time Slot Picker</CardTitle>
          <CardDescription>
            Booking and scheduling time slot selection patterns
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-6">
          {/* Simple Time Picker */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium">Simple Time Picker</h4>
            <div className="flex gap-2 items-center">
              <Clock className="h-4 w-4 text-muted-foreground" />
              <select
                value={selectedTime}
                onChange={(e) => setSelectedTime(e.target.value)}
                className="h-9 rounded-md border border-input bg-background px-3 text-sm"
              >
                {timeOptions.map((time) => (
                  <option key={time} value={time}>
                    {time}
                  </option>
                ))}
              </select>
              <span className="text-sm text-muted-foreground">
                Selected: {selectedTime}
              </span>
            </div>
          </div>

          {/* Duration Picker */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">Duration Picker</h4>
            <div className="flex flex-wrap gap-2">
              {durations.map((d) => (
                <Button
                  key={d}
                  variant={duration === d ? 'default' : 'outline'}
                  size="sm"
                  onClick={() => setDuration(d)}
                >
                  {d < 60 ? `${d} min` : `${d / 60} hr${d > 60 ? 's' : ''}`}
                </Button>
              ))}
            </div>
            <p className="text-sm text-muted-foreground">
              Selected duration: {duration} minutes
            </p>
          </div>

          {/* Weekly Slot Picker */}
          <div className="space-y-2 pt-4 border-t">
            <div className="flex items-center justify-between">
              <h4 className="text-sm font-medium">Weekly Availability</h4>
              <div className="flex items-center gap-2">
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setWeekOffset(weekOffset - 1)}
                  disabled={weekOffset <= 0}
                >
                  <ChevronLeft className="h-4 w-4" />
                </Button>
                <span className="text-sm min-w-[120px] text-center">
                  {weekOffset === 0 ? 'This Week' : `Week +${weekOffset}`}
                </span>
                <Button
                  variant="outline"
                  size="icon"
                  className="h-7 w-7"
                  onClick={() => setWeekOffset(weekOffset + 1)}
                >
                  <ChevronRight className="h-4 w-4" />
                </Button>
              </div>
            </div>

            <div className="grid grid-cols-7 gap-2">
              {getDisplaySchedule().map((day) => (
                <div key={day.date.toISOString()} className="space-y-2">
                  <div className="text-center">
                    <p className="text-xs text-muted-foreground">{format(day.date, 'EEE')}</p>
                    <p className="text-sm font-medium">{format(day.date, 'MMM d')}</p>
                  </div>
                  <div className="space-y-1 max-h-[200px] overflow-y-auto">
                    {day.slots.length === 0 ? (
                      <p className="text-xs text-muted-foreground text-center py-4">
                        Unavailable
                      </p>
                    ) : (
                      day.slots
                        .filter((slot) => slot.available)
                        .slice(0, 6)
                        .map((slot) => (
                          <button
                            key={slot.time}
                            onClick={() => handleSlotSelect(day.date, slot.time)}
                            className={`
                              w-full text-xs py-1.5 px-2 rounded border transition-colors
                              ${isSlotSelected(day.date, slot.time)
                                ? 'bg-primary text-primary-foreground border-primary'
                                : 'hover:bg-muted border-input'}
                            `}
                          >
                            {slot.time}
                          </button>
                        ))
                    )}
                  </div>
                </div>
              ))}
            </div>

            {selectedSlot && (
              <div className="p-3 bg-muted/30 rounded-md flex items-center justify-between">
                <div className="flex items-center gap-2">
                  <Calendar className="h-4 w-4 text-primary" />
                  <span className="text-sm">
                    {format(selectedSlot.date, 'EEEE, MMMM d')} at {selectedSlot.time}
                  </span>
                </div>
                <Button size="sm">
                  <Check className="h-4 w-4 mr-1" />
                  Confirm
                </Button>
              </div>
            )}
          </div>

          {/* Grid Time Slots */}
          <div className="space-y-2 pt-4 border-t">
            <h4 className="text-sm font-medium">Morning / Afternoon / Evening</h4>
            <div className="grid md:grid-cols-3 gap-4">
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Morning</p>
                <div className="grid grid-cols-3 gap-1">
                  {['08:00', '08:30', '09:00', '09:30', '10:00', '10:30', '11:00', '11:30'].map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`
                        text-xs py-1.5 rounded border transition-colors
                        ${selectedTime === time
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'hover:bg-muted border-input'}
                      `}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Afternoon</p>
                <div className="grid grid-cols-3 gap-1">
                  {['12:00', '12:30', '13:00', '13:30', '14:00', '14:30', '15:00', '15:30'].map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`
                        text-xs py-1.5 rounded border transition-colors
                        ${selectedTime === time
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'hover:bg-muted border-input'}
                      `}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
              <div className="space-y-2">
                <p className="text-xs text-muted-foreground font-medium">Evening</p>
                <div className="grid grid-cols-3 gap-1">
                  {['16:00', '16:30', '17:00', '17:30', '18:00', '18:30', '19:00', '19:30'].map((time) => (
                    <button
                      key={time}
                      onClick={() => setSelectedTime(time)}
                      className={`
                        text-xs py-1.5 rounded border transition-colors
                        ${selectedTime === time
                          ? 'bg-primary text-primary-foreground border-primary'
                          : 'hover:bg-muted border-input'}
                      `}
                    >
                      {time}
                    </button>
                  ))}
                </div>
              </div>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Time Slot Selection</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`interface TimeSlot {
  time: string;
  available: boolean;
}

// Generate time slots
const generateSlots = (start: number, end: number, interval: number) => {
  const slots: TimeSlot[] = [];
  for (let hour = start; hour < end; hour++) {
    for (let min = 0; min < 60; min += interval) {
      slots.push({
        time: \`\${hour.toString().padStart(2, '0')}:\${min.toString().padStart(2, '0')}\`,
        available: true // Check against bookings
      });
    }
  }
  return slots;
};

// Time slot grid component
function TimeSlotPicker({ slots, onSelect, selected }) {
  return (
    <div className="grid grid-cols-4 gap-1">
      {slots.map(slot => (
        <button
          key={slot.time}
          disabled={!slot.available}
          onClick={() => onSelect(slot.time)}
          className={\`
            py-2 rounded border text-sm
            \${selected === slot.time ? 'bg-primary text-white' : ''}
            \${!slot.available ? 'opacity-30 cursor-not-allowed' : ''}
          \`}
        >
          {slot.time}
        </button>
      ))}
    </div>
  );
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

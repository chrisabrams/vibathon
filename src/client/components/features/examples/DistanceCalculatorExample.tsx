import { useState } from 'react';
import { MapPin, Navigation, RotateCcw } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface Location {
  name: string;
  lat: number;
  lng: number;
}

const PRESET_LOCATIONS: Location[] = [
  { name: 'New York City', lat: 40.7128, lng: -74.006 },
  { name: 'Los Angeles', lat: 34.0522, lng: -118.2437 },
  { name: 'London', lat: 51.5074, lng: -0.1278 },
  { name: 'Paris', lat: 48.8566, lng: 2.3522 },
  { name: 'Tokyo', lat: 35.6762, lng: 139.6503 },
  { name: 'Sydney', lat: -33.8688, lng: 151.2093 },
  { name: 'Dubai', lat: 25.2048, lng: 55.2708 },
  { name: 'Singapore', lat: 1.3521, lng: 103.8198 },
];

// Haversine formula to calculate distance between two points
function calculateDistance(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const R = 6371; // Earth's radius in kilometers
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);
  const a =
    Math.sin(dLat / 2) * Math.sin(dLat / 2) +
    Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c;
}

function toRad(deg: number): number {
  return deg * (Math.PI / 180);
}

// Calculate bearing between two points
function calculateBearing(lat1: number, lng1: number, lat2: number, lng2: number): number {
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x =
    Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
    Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  const bearing = Math.atan2(y, x);
  return ((bearing * 180) / Math.PI + 360) % 360;
}

function getCompassDirection(bearing: number): string {
  const directions = ['N', 'NE', 'E', 'SE', 'S', 'SW', 'W', 'NW'];
  const index = Math.round(bearing / 45) % 8;
  return directions[index];
}

export function DistanceCalculatorExample() {
  const [origin, setOrigin] = useState<Location | null>(PRESET_LOCATIONS[0]);
  const [destination, setDestination] = useState<Location | null>(PRESET_LOCATIONS[1]);
  const [customOrigin, setCustomOrigin] = useState({ lat: '', lng: '' });
  const [customDest, setCustomDest] = useState({ lat: '', lng: '' });
  const [useCustom, setUseCustom] = useState(false);

  const getDistance = (): number | null => {
    if (useCustom) {
      const oLat = parseFloat(customOrigin.lat);
      const oLng = parseFloat(customOrigin.lng);
      const dLat = parseFloat(customDest.lat);
      const dLng = parseFloat(customDest.lng);
      if (isNaN(oLat) || isNaN(oLng) || isNaN(dLat) || isNaN(dLng)) return null;
      return calculateDistance(oLat, oLng, dLat, dLng);
    }
    if (!origin || !destination) return null;
    return calculateDistance(origin.lat, origin.lng, destination.lat, destination.lng);
  };

  const getBearing = (): number | null => {
    if (useCustom) {
      const oLat = parseFloat(customOrigin.lat);
      const oLng = parseFloat(customOrigin.lng);
      const dLat = parseFloat(customDest.lat);
      const dLng = parseFloat(customDest.lng);
      if (isNaN(oLat) || isNaN(oLng) || isNaN(dLat) || isNaN(dLng)) return null;
      return calculateBearing(oLat, oLng, dLat, dLng);
    }
    if (!origin || !destination) return null;
    return calculateBearing(origin.lat, origin.lng, destination.lat, destination.lng);
  };

  const distance = getDistance();
  const bearing = getBearing();

  const swapLocations = () => {
    if (useCustom) {
      setCustomOrigin(customDest);
      setCustomDest(customOrigin);
    } else {
      const temp = origin;
      setOrigin(destination);
      setDestination(temp);
    }
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Distance Calculator</CardTitle>
          <CardDescription>
            Calculate distance and bearing between two coordinates using the Haversine formula
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Mode Toggle */}
          <div className="flex gap-2">
            <Button
              variant={!useCustom ? 'default' : 'outline'}
              size="sm"
              onClick={() => setUseCustom(false)}
            >
              Preset Cities
            </Button>
            <Button
              variant={useCustom ? 'default' : 'outline'}
              size="sm"
              onClick={() => setUseCustom(true)}
            >
              Custom Coordinates
            </Button>
          </div>

          {/* Location Selection */}
          <div className="grid md:grid-cols-[1fr,auto,1fr] gap-4 items-end">
            {/* Origin */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-green-500" />
                Origin
              </label>
              {useCustom ? (
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Latitude"
                    value={customOrigin.lat}
                    onChange={(e) => setCustomOrigin({ ...customOrigin, lat: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Longitude"
                    value={customOrigin.lng}
                    onChange={(e) => setCustomOrigin({ ...customOrigin, lng: e.target.value })}
                  />
                </div>
              ) : (
                <select
                  value={origin?.name || ''}
                  onChange={(e) =>
                    setOrigin(PRESET_LOCATIONS.find((l) => l.name === e.target.value) || null)
                  }
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PRESET_LOCATIONS.map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              )}
            </div>

            {/* Swap Button */}
            <Button variant="ghost" size="icon" onClick={swapLocations} className="mb-0.5">
              <RotateCcw className="h-4 w-4" />
            </Button>

            {/* Destination */}
            <div className="space-y-2">
              <label className="text-sm font-medium flex items-center gap-2">
                <MapPin className="h-4 w-4 text-red-500" />
                Destination
              </label>
              {useCustom ? (
                <div className="flex gap-2">
                  <Input
                    type="number"
                    placeholder="Latitude"
                    value={customDest.lat}
                    onChange={(e) => setCustomDest({ ...customDest, lat: e.target.value })}
                  />
                  <Input
                    type="number"
                    placeholder="Longitude"
                    value={customDest.lng}
                    onChange={(e) => setCustomDest({ ...customDest, lng: e.target.value })}
                  />
                </div>
              ) : (
                <select
                  value={destination?.name || ''}
                  onChange={(e) =>
                    setDestination(PRESET_LOCATIONS.find((l) => l.name === e.target.value) || null)
                  }
                  className="w-full h-9 rounded-md border border-input bg-background px-3 text-sm"
                >
                  {PRESET_LOCATIONS.map((loc) => (
                    <option key={loc.name} value={loc.name}>
                      {loc.name}
                    </option>
                  ))}
                </select>
              )}
            </div>
          </div>

          {/* Results */}
          {distance !== null && (
            <div className="p-4 border rounded-md bg-muted/30">
              <div className="grid grid-cols-2 md:grid-cols-4 gap-4 text-center">
                <div>
                  <p className="text-2xl font-bold">{distance.toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Kilometers</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{(distance * 0.621371).toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Miles</p>
                </div>
                <div>
                  <p className="text-2xl font-bold">{(distance * 0.539957).toFixed(1)}</p>
                  <p className="text-xs text-muted-foreground">Nautical Miles</p>
                </div>
                <div>
                  <p className="text-2xl font-bold flex items-center justify-center gap-1">
                    <Navigation
                      className="h-5 w-5"
                      style={{ transform: `rotate(${bearing}deg)` }}
                    />
                    {bearing !== null && getCompassDirection(bearing)}
                  </p>
                  <p className="text-xs text-muted-foreground">
                    {bearing !== null && `${bearing.toFixed(1)}°`}
                  </p>
                </div>
              </div>

              {/* Travel Time Estimates */}
              <div className="mt-4 pt-4 border-t grid grid-cols-3 gap-4 text-center text-sm">
                <div>
                  <p className="font-medium">{Math.round(distance / 80)} hrs</p>
                  <p className="text-xs text-muted-foreground">By Car (80 km/h)</p>
                </div>
                <div>
                  <p className="font-medium">{Math.round(distance / 800)} hrs</p>
                  <p className="text-xs text-muted-foreground">By Plane (800 km/h)</p>
                </div>
                <div>
                  <p className="font-medium">{Math.round(distance / 5)} hrs</p>
                  <p className="text-xs text-muted-foreground">Walking (5 km/h)</p>
                </div>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Haversine Formula</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Haversine formula - calculate distance between two points
function calculateDistance(lat1, lng1, lat2, lng2) {
  const R = 6371; // Earth's radius in km
  const dLat = toRad(lat2 - lat1);
  const dLng = toRad(lng2 - lng1);

  const a = Math.sin(dLat/2) * Math.sin(dLat/2) +
            Math.cos(toRad(lat1)) * Math.cos(toRad(lat2)) *
            Math.sin(dLng/2) * Math.sin(dLng/2);

  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1-a));
  return R * c; // Distance in km
}

function toRad(deg) {
  return deg * (Math.PI / 180);
}

// Calculate bearing (compass direction)
function calculateBearing(lat1, lng1, lat2, lng2) {
  const dLng = toRad(lng2 - lng1);
  const y = Math.sin(dLng) * Math.cos(toRad(lat2));
  const x = Math.cos(toRad(lat1)) * Math.sin(toRad(lat2)) -
            Math.sin(toRad(lat1)) * Math.cos(toRad(lat2)) * Math.cos(dLng);
  return (Math.atan2(y, x) * 180 / Math.PI + 360) % 360;
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

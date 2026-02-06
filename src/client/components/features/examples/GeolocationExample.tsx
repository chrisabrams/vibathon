import { useState } from 'react';
import { MapPin, Navigation, Loader2, AlertCircle, Copy, Check, RefreshCw } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';

interface LocationData {
  latitude: number;
  longitude: number;
  accuracy: number;
  altitude: number | null;
  altitudeAccuracy: number | null;
  heading: number | null;
  speed: number | null;
  timestamp: number;
}

export function GeolocationExample() {
  const [location, setLocation] = useState<LocationData | null>(null);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [watchId, setWatchId] = useState<number | null>(null);
  const [copied, setCopied] = useState(false);

  const getCurrentLocation = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setLoading(true);
    setError(null);

    navigator.geolocation.getCurrentPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          altitudeAccuracy: position.coords.altitudeAccuracy,
          heading: position.coords.heading,
          speed: position.coords.speed,
          timestamp: position.timestamp,
        });
        setLoading(false);
      },
      (err) => {
        setError(getErrorMessage(err));
        setLoading(false);
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );
  };

  const startWatching = () => {
    if (!navigator.geolocation) {
      setError('Geolocation is not supported by your browser');
      return;
    }

    setError(null);

    const id = navigator.geolocation.watchPosition(
      (position) => {
        setLocation({
          latitude: position.coords.latitude,
          longitude: position.coords.longitude,
          accuracy: position.coords.accuracy,
          altitude: position.coords.altitude,
          altitudeAccuracy: position.coords.altitudeAccuracy,
          heading: position.coords.heading,
          speed: position.coords.speed,
          timestamp: position.timestamp,
        });
      },
      (err) => {
        setError(getErrorMessage(err));
      },
      {
        enableHighAccuracy: true,
        timeout: 10000,
        maximumAge: 0,
      }
    );

    setWatchId(id);
  };

  const stopWatching = () => {
    if (watchId !== null) {
      navigator.geolocation.clearWatch(watchId);
      setWatchId(null);
    }
  };

  const getErrorMessage = (error: GeolocationPositionError): string => {
    switch (error.code) {
      case error.PERMISSION_DENIED:
        return 'Location permission denied. Please enable location access in your browser settings.';
      case error.POSITION_UNAVAILABLE:
        return 'Location information is unavailable.';
      case error.TIMEOUT:
        return 'Location request timed out.';
      default:
        return 'An unknown error occurred.';
    }
  };

  const copyCoordinates = async () => {
    if (!location) return;
    await navigator.clipboard.writeText(`${location.latitude}, ${location.longitude}`);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  const openInMaps = () => {
    if (!location) return;
    window.open(
      `https://www.google.com/maps?q=${location.latitude},${location.longitude}`,
      '_blank'
    );
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Geolocation</CardTitle>
          <CardDescription>
            Get user's current location using the browser Geolocation API
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Actions */}
          <div className="flex flex-wrap gap-2">
            <Button onClick={getCurrentLocation} disabled={loading}>
              {loading ? (
                <Loader2 className="h-4 w-4 mr-2 animate-spin" />
              ) : (
                <MapPin className="h-4 w-4 mr-2" />
              )}
              Get Location
            </Button>
            {watchId === null ? (
              <Button variant="outline" onClick={startWatching}>
                <Navigation className="h-4 w-4 mr-2" />
                Watch Position
              </Button>
            ) : (
              <Button variant="outline" onClick={stopWatching}>
                <RefreshCw className="h-4 w-4 mr-2 animate-spin" />
                Stop Watching
              </Button>
            )}
          </div>

          {/* Error Display */}
          {error && (
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-md">
              <AlertCircle className="h-5 w-5 text-destructive shrink-0 mt-0.5" />
              <p className="text-sm text-destructive">{error}</p>
            </div>
          )}

          {/* Location Display */}
          {location && (
            <div className="space-y-4">
              {/* Coordinates */}
              <div className="p-4 border rounded-md bg-muted/30">
                <div className="flex items-center justify-between mb-3">
                  <h4 className="text-sm font-medium flex items-center gap-2">
                    <MapPin className="h-4 w-4 text-primary" />
                    Your Location
                  </h4>
                  <div className="flex gap-2">
                    <Button size="sm" variant="ghost" onClick={copyCoordinates}>
                      {copied ? (
                        <Check className="h-4 w-4 text-green-500" />
                      ) : (
                        <Copy className="h-4 w-4" />
                      )}
                    </Button>
                    <Button size="sm" variant="outline" onClick={openInMaps}>
                      Open in Maps
                    </Button>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div>
                    <p className="text-muted-foreground">Latitude</p>
                    <p className="font-mono font-medium">{location.latitude.toFixed(6)}</p>
                  </div>
                  <div>
                    <p className="text-muted-foreground">Longitude</p>
                    <p className="font-mono font-medium">{location.longitude.toFixed(6)}</p>
                  </div>
                </div>
              </div>

              {/* Additional Info */}
              <div className="grid grid-cols-2 md:grid-cols-4 gap-3">
                <div className="p-3 border rounded-md text-center">
                  <p className="text-lg font-bold">{location.accuracy.toFixed(0)}m</p>
                  <p className="text-xs text-muted-foreground">Accuracy</p>
                </div>
                <div className="p-3 border rounded-md text-center">
                  <p className="text-lg font-bold">
                    {location.altitude !== null ? `${location.altitude.toFixed(0)}m` : 'N/A'}
                  </p>
                  <p className="text-xs text-muted-foreground">Altitude</p>
                </div>
                <div className="p-3 border rounded-md text-center">
                  <p className="text-lg font-bold">
                    {location.heading !== null ? `${location.heading.toFixed(0)}°` : 'N/A'}
                  </p>
                  <p className="text-xs text-muted-foreground">Heading</p>
                </div>
                <div className="p-3 border rounded-md text-center">
                  <p className="text-lg font-bold">
                    {location.speed !== null ? `${(location.speed * 3.6).toFixed(1)} km/h` : 'N/A'}
                  </p>
                  <p className="text-xs text-muted-foreground">Speed</p>
                </div>
              </div>

              {/* Timestamp */}
              <p className="text-xs text-muted-foreground text-center">
                Last updated: {new Date(location.timestamp).toLocaleTimeString()}
              </p>
            </div>
          )}

          {/* Placeholder */}
          {!location && !loading && !error && (
            <div className="p-8 text-center text-muted-foreground border rounded-md">
              <MapPin className="h-12 w-12 mx-auto mb-3 opacity-50" />
              <p>Click "Get Location" to detect your position</p>
              <p className="text-xs mt-1">Your browser will ask for permission</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Geolocation API</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`// Get current position (one-time)
navigator.geolocation.getCurrentPosition(
  (position) => {
    const { latitude, longitude, accuracy } = position.coords;
    console.log(\`Lat: \${latitude}, Lng: \${longitude}\`);
  },
  (error) => {
    console.error('Error:', error.message);
  },
  {
    enableHighAccuracy: true,
    timeout: 10000,
    maximumAge: 0,
  }
);

// Watch position (continuous updates)
const watchId = navigator.geolocation.watchPosition(
  (position) => {
    // Called on each position update
    setLocation(position.coords);
  },
  (error) => console.error(error),
  { enableHighAccuracy: true }
);

// Stop watching
navigator.geolocation.clearWatch(watchId);`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

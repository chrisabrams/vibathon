import { useState, useEffect, useRef } from 'react';
import { MapPin, Plus, Trash2 } from 'lucide-react';
import { Button } from '@/client/components/ui/button';
import { Input } from '@/client/components/ui/input';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/client/components/ui/card';
import 'leaflet/dist/leaflet.css';
import L from 'leaflet';

// Fix for default marker icons
const defaultIcon = L.icon({
  iconRetinaUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon-2x.png',
  iconUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-icon.png',
  shadowUrl: 'https://cdnjs.cloudflare.com/ajax/libs/leaflet/1.7.1/images/marker-shadow.png',
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41],
});

interface MarkerData {
  id: string;
  position: [number, number];
  label: string;
}

const DEFAULT_CENTER: [number, number] = [40.7128, -74.006]; // New York City
const DEFAULT_ZOOM = 12;

const SAMPLE_MARKERS: MarkerData[] = [
  { id: '1', position: [40.7128, -74.006], label: 'New York City' },
  { id: '2', position: [40.7484, -73.9857], label: 'Empire State Building' },
  { id: '3', position: [40.6892, -74.0445], label: 'Statue of Liberty' },
];

export function InteractiveMapExample() {
  const [markers, setMarkers] = useState<MarkerData[]>(SAMPLE_MARKERS);
  const [newLabel, setNewLabel] = useState('');
  const [clickMode, setClickMode] = useState(false);
  const [pendingPosition, setPendingPosition] = useState<[number, number] | null>(null);
  const mapRef = useRef<L.Map | null>(null);
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const leafletMarkersRef = useRef<Map<string, L.Marker>>(new Map());
  const pendingMarkerRef = useRef<L.Marker | null>(null);

  // Initialize map
  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const map = L.map(mapContainerRef.current).setView(DEFAULT_CENTER, DEFAULT_ZOOM);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a>',
    }).addTo(map);

    mapRef.current = map;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  // Handle click mode
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    const handleClick = (e: L.LeafletMouseEvent) => {
      if (clickMode) {
        setPendingPosition([e.latlng.lat, e.latlng.lng]);
      }
    };

    map.on('click', handleClick);
    return () => {
      map.off('click', handleClick);
    };
  }, [clickMode]);

  // Sync markers with map
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    // Remove markers that no longer exist
    leafletMarkersRef.current.forEach((marker, id) => {
      if (!markers.find((m) => m.id === id)) {
        marker.remove();
        leafletMarkersRef.current.delete(id);
      }
    });

    // Add or update markers
    markers.forEach((markerData) => {
      let marker = leafletMarkersRef.current.get(markerData.id);
      if (!marker) {
        marker = L.marker(markerData.position, { icon: defaultIcon }).addTo(map);
        leafletMarkersRef.current.set(markerData.id, marker);
      } else {
        marker.setLatLng(markerData.position);
      }

      marker.bindPopup(`
        <div style="text-align: center;">
          <p style="font-weight: 500; margin: 0;">${markerData.label}</p>
          <p style="font-size: 12px; color: #666; margin: 4px 0;">
            ${markerData.position[0].toFixed(4)}, ${markerData.position[1].toFixed(4)}
          </p>
        </div>
      `);
    });
  }, [markers]);

  // Handle pending marker
  useEffect(() => {
    const map = mapRef.current;
    if (!map) return;

    if (pendingMarkerRef.current) {
      pendingMarkerRef.current.remove();
      pendingMarkerRef.current = null;
    }

    if (pendingPosition) {
      const marker = L.marker(pendingPosition, { icon: defaultIcon }).addTo(map);
      marker.bindPopup('<p style="font-size: 14px;">New marker location</p>').openPopup();
      pendingMarkerRef.current = marker;
    }
  }, [pendingPosition]);

  const addMarker = () => {
    if (pendingPosition && newLabel.trim()) {
      const newMarker: MarkerData = {
        id: crypto.randomUUID(),
        position: pendingPosition,
        label: newLabel.trim(),
      };
      setMarkers([...markers, newMarker]);
      setNewLabel('');
      setPendingPosition(null);
      setClickMode(false);
    }
  };

  const removeMarker = (id: string) => {
    setMarkers(markers.filter((m) => m.id !== id));
  };

  return (
    <div className="space-y-6">
      <Card>
        <CardHeader>
          <CardTitle>Interactive Map</CardTitle>
          <CardDescription>
            Leaflet map with markers, popups, and click-to-add functionality
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          {/* Controls */}
          <div className="flex flex-wrap gap-2">
            <Button
              variant={clickMode ? 'default' : 'outline'}
              size="sm"
              onClick={() => {
                setClickMode(!clickMode);
                setPendingPosition(null);
              }}
            >
              <Plus className="h-4 w-4 mr-1" />
              {clickMode ? 'Click map to place' : 'Add Marker'}
            </Button>
            {pendingPosition && (
              <div className="flex gap-2 items-center">
                <Input
                  value={newLabel}
                  onChange={(e) => setNewLabel(e.target.value)}
                  placeholder="Marker label..."
                  className="w-40 h-8"
                />
                <Button size="sm" onClick={addMarker} disabled={!newLabel.trim()}>
                  Save
                </Button>
                <Button
                  size="sm"
                  variant="ghost"
                  onClick={() => {
                    setPendingPosition(null);
                    setClickMode(false);
                  }}
                >
                  Cancel
                </Button>
              </div>
            )}
          </div>

          {/* Map */}
          <div ref={mapContainerRef} className="h-96 rounded-lg overflow-hidden border" />

          {/* Marker List */}
          <div className="space-y-2">
            <h4 className="text-sm font-medium flex items-center gap-2">
              <MapPin className="h-4 w-4" />
              Markers ({markers.length})
            </h4>
            <div className="grid gap-2 max-h-40 overflow-y-auto">
              {markers.map((marker) => (
                <div
                  key={marker.id}
                  className="flex items-center justify-between p-2 bg-muted/30 rounded-md text-sm"
                >
                  <div>
                    <span className="font-medium">{marker.label}</span>
                    <span className="text-xs text-muted-foreground ml-2">
                      ({marker.position[0].toFixed(2)}, {marker.position[1].toFixed(2)})
                    </span>
                  </div>
                  <Button
                    size="icon"
                    variant="ghost"
                    className="h-6 w-6"
                    onClick={() => removeMarker(marker.id)}
                  >
                    <Trash2 className="h-3 w-3" />
                  </Button>
                </div>
              ))}
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Code Example */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base">Pattern: Leaflet Map with React 19</CardTitle>
        </CardHeader>
        <CardContent>
          <pre className="text-xs bg-muted p-4 rounded-md overflow-x-auto">
{`import { useEffect, useRef } from 'react';
import L from 'leaflet';
import 'leaflet/dist/leaflet.css';

function MapComponent() {
  const mapRef = useRef<L.Map | null>(null);
  const containerRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!containerRef.current || mapRef.current) return;

    const map = L.map(containerRef.current)
      .setView([40.7128, -74.006], 12);

    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap'
    }).addTo(map);

    // Add markers
    L.marker([40.7128, -74.006])
      .addTo(map)
      .bindPopup('New York City');

    // Handle clicks
    map.on('click', (e) => {
      console.log(e.latlng.lat, e.latlng.lng);
    });

    mapRef.current = map;
    return () => { map.remove(); };
  }, []);

  return <div ref={containerRef} style={{ height: 400 }} />;
}`}
          </pre>
        </CardContent>
      </Card>
    </div>
  );
}

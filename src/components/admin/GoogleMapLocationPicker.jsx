import React, { useEffect, useRef, useState } from "react";
import { Crosshair, MapPin, Search } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";

const GOOGLE_MAPS_KEY = process.env.REACT_APP_GOOGLE_MAPS_API_KEY;
const JAIPUR_CENTER = { lat: 26.9124, lng: 75.7873 };
let mapsLoader;

export function loadGoogleMaps() {
  if (window.google?.maps?.places) return Promise.resolve(window.google.maps);
  if (mapsLoader) return mapsLoader;
  if (!GOOGLE_MAPS_KEY) return Promise.reject(new Error("missing-key"));

  mapsLoader = new Promise((resolve, reject) => {
    const callbackName = `plotjiGoogleMapsReady${Date.now()}`;
    window[callbackName] = () => {
      delete window[callbackName];
      if (!window.google?.maps?.places) {
        mapsLoader = null;
        reject(new Error("places-unavailable"));
        return;
      }
      resolve(window.google.maps);
    };
    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${encodeURIComponent(GOOGLE_MAPS_KEY)}&libraries=places&callback=${callbackName}`;
    script.async = true;
    script.onerror = () => {
      delete window[callbackName];
      mapsLoader = null;
      reject(new Error("load-failed"));
    };
    document.head.appendChild(script);
  });
  return mapsLoader;
}

export default function GoogleMapLocationPicker({
  latitude,
  longitude,
  onChange,
  heightClass = "h-[360px]",
  label = "Search an address, area, building or place",
  readOnly = false,
  currentLocationMode = "select",
}) {
  const mapNode = useRef(null);
  const searchNode = useRef(null);
  const mapRef = useRef(null);
  const markerRef = useRef(null);
  const previewLocationRef = useRef(null);
  const autocompleteRef = useRef(null);
  const onChangeRef = useRef(onChange);
  const [mapReady, setMapReady] = useState(false);
  const [mapError, setMapError] = useState("");
  const hasLocation = latitude !== "" && latitude !== null && latitude !== undefined
    && longitude !== "" && longitude !== null && longitude !== undefined
    && Number.isFinite(Number(latitude)) && Number.isFinite(Number(longitude));
  const [locationStatus, setLocationStatus] = useState(
    hasLocation
      ? "Saved location loaded. Search, click or drag to adjust it."
      : "No location selected yet. Search or click the map to choose one."
  );

  onChangeRef.current = onChange;

  useEffect(() => {
    let active = true;
    loadGoogleMaps().then((maps) => {
      if (!active || !mapNode.current) return;
      const initialPosition = hasLocation
        ? { lat: Number(latitude), lng: Number(longitude) }
        : JAIPUR_CENTER;
      const map = new maps.Map(mapNode.current, {
        center: initialPosition,
        zoom: hasLocation ? 16 : 12,
        mapTypeId: maps.MapTypeId.SATELLITE,
        mapTypeControl: true,
        mapTypeControlOptions: {
          mapTypeIds: [maps.MapTypeId.SATELLITE, maps.MapTypeId.ROADMAP],
          position: maps.ControlPosition.TOP_RIGHT,
        },
        fullscreenControl: true,
        streetViewControl: false,
        gestureHandling: "greedy",
      });
      mapRef.current = map;

      const updateLocation = (position, status, address) => {
        previewLocationRef.current?.setMap(null);
        previewLocationRef.current = null;
        const point = { lat: position.lat(), lng: position.lng() };
        if (!markerRef.current) {
          markerRef.current = new maps.Marker({ map, position: point, draggable: !readOnly });
          markerRef.current.addListener("dragend", () => {
            const moved = markerRef.current.getPosition();
            updateLocation(moved, "Marker moved. Coordinates updated.");
          });
        } else {
          markerRef.current.setPosition(point);
        }
        onChangeRef.current?.({ latitude: point.lat, longitude: point.lng, address: address || "" });
        setLocationStatus(status);
      };

      if (!readOnly) {
        map.addListener("click", (event) => {
          if (event.latLng) updateLocation(event.latLng, "Map location selected. Coordinates updated.");
        });
      }

      if (hasLocation) {
        markerRef.current = new maps.Marker({ map, position: initialPosition, draggable: !readOnly });
        markerRef.current.addListener("dragend", () => {
          const moved = markerRef.current.getPosition();
          updateLocation(moved, "Marker moved. Coordinates updated.");
        });
      }

      if (searchNode.current) {
        const autocomplete = readOnly ? null : new maps.places.Autocomplete(searchNode.current, {
          fields: ["geometry", "formatted_address", "name"],
        });
        autocomplete?.bindTo("bounds", map);
        autocomplete?.addListener("place_changed", () => {
          const place = autocomplete.getPlace();
          if (!place.geometry?.location) {
            setLocationStatus("Choose a suggested place to set its location.");
            return;
          }
          const point = place.geometry.location;
          map.panTo(point);
          map.setZoom(place.geometry.viewport ? 15 : 17);
          updateLocation(point, `Selected: ${place.name || place.formatted_address || "Google Maps place"}`, place.formatted_address || "");
        });
        autocompleteRef.current = autocomplete;
      }
      setMapReady(true);
    }).catch((error) => {
      if (!active) return;
      setMapError(error.message === "missing-key"
        ? "Google Maps is not configured. Set REACT_APP_GOOGLE_MAPS_API_KEY in the frontend environment, then rebuild."
        : "Google Maps could not load. Check that Maps JavaScript API and Places API are enabled, and review key restrictions and network access.");
    });

    return () => {
      active = false;
      if (window.google?.maps?.event && mapRef.current) {
        window.google.maps.event.clearInstanceListeners(mapRef.current);
      }
      previewLocationRef.current?.setMap(null);
      previewLocationRef.current = null;
      if (autocompleteRef.current && window.google?.maps?.event) {
        window.google.maps.event.clearInstanceListeners(autocompleteRef.current);
      }
    };
  // Initialize once; property changes are synchronized in the next effect.
  // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  useEffect(() => {
    if (!mapReady || !mapRef.current) return;
    const map = mapRef.current;
    const maps = window.google.maps;
    if (!hasLocation) {
      markerRef.current?.setMap(null);
      markerRef.current = null;
      map.setCenter(JAIPUR_CENTER);
      map.setZoom(12);
      setLocationStatus("No location selected yet. Search or click the map to choose one.");
      return;
    }
    const position = { lat: Number(latitude), lng: Number(longitude) };
    map.setCenter(position);
    if (!markerRef.current) {
      markerRef.current = new maps.Marker({ map, position, draggable: true });
      markerRef.current.addListener("dragend", () => {
        const moved = markerRef.current.getPosition();
        onChangeRef.current?.({ latitude: moved.lat(), longitude: moved.lng(), address: "" });
        setLocationStatus("Marker moved. Coordinates updated.");
      });
    } else {
      markerRef.current.setPosition(position);
    }
  }, [latitude, longitude, hasLocation, mapReady, readOnly]);

  const useCurrentLocation = () => {
    if (!navigator.geolocation) {
      setLocationStatus("This browser does not support location access.");
      return;
    }
    setLocationStatus("Requesting your current location…");
    navigator.geolocation.getCurrentPosition(
      ({ coords }) => {
        const position = { lat: coords.latitude, lng: coords.longitude };
        mapRef.current?.panTo(position);
        mapRef.current?.setZoom(17);
        if (currentLocationMode === "preview" && mapRef.current && window.google?.maps) {
          previewLocationRef.current?.setMap(null);
          const maps = window.google.maps;
          const previewOverlay = new maps.OverlayView();
          previewOverlay.onAdd = function onAdd() {
            const element = document.createElement("div");
            element.className = "plotji-location-pulse";
            element.setAttribute("role", "img");
            element.setAttribute("aria-label", "Your current location preview");
            element.innerHTML = '<span class="plotji-location-pulse__ring"></span><span class="plotji-location-pulse__dot"></span>';
            this.element = element;
            this.getPanes().overlayLayer.appendChild(element);
          };
          previewOverlay.draw = function draw() {
            const pixel = this.getProjection()?.fromLatLngToDivPixel(position);
            if (pixel && this.element) {
              this.element.style.left = `${pixel.x}px`;
              this.element.style.top = `${pixel.y}px`;
            }
          };
          previewOverlay.onRemove = function onRemove() {
            this.element?.remove();
            this.element = null;
          };
          previewOverlay.setMap(mapRef.current);
          previewLocationRef.current = previewOverlay;
          setLocationStatus("Current location is blinking blue. Tap the map to place the property marker.");
          return;
        }
        if (!markerRef.current && window.google?.maps) {
          markerRef.current = new window.google.maps.Marker({ map: mapRef.current, position, draggable: true });
          markerRef.current.addListener("dragend", () => {
            const moved = markerRef.current.getPosition();
            onChangeRef.current?.({ latitude: moved.lat(), longitude: moved.lng(), address: "" });
            setLocationStatus("Marker moved. Coordinates updated.");
          });
        } else {
          markerRef.current?.setPosition(position);
        }
        onChangeRef.current?.({ latitude: position.lat, longitude: position.lng, address: "" });
        setLocationStatus("Current location selected.");
      },
      (error) => {
        const message = error.code === error.PERMISSION_DENIED
          ? "Location permission was denied. Allow location access in your browser or choose a place on the map."
          : error.code === error.TIMEOUT
            ? "Finding your location timed out. Try again or choose a place on the map."
            : "Your location is unavailable. Try again or choose a place on the map.";
        setLocationStatus(message);
      },
      { enableHighAccuracy: true, timeout: 12000, maximumAge: 60000 }
    );
  };

  return (
    <section className="space-y-3" aria-label="Location picker">
      <div className="flex flex-col gap-2 sm:flex-row">
        <div className="relative min-w-0 flex-1">
          <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-slate-400" />
          <Input ref={searchNode} placeholder={label} aria-label={label} disabled={!mapReady || readOnly} className="h-11 pl-9" />
        </div>
        <Button type="button" variant="outline" onClick={useCurrentLocation} disabled={!mapReady || readOnly} className="min-h-11 shrink-0">
          <Crosshair className="mr-2 h-4 w-4" /> My Current Location
        </Button>
      </div>

      {mapError ? (
        <div className="flex min-h-48 flex-col items-center justify-center rounded-xl border border-amber-200 bg-amber-50 p-5 text-center text-sm text-amber-900">
          <MapPin className="mb-2 h-6 w-6" />
          <p>{mapError}</p>
          {hasLocation && <p className="mt-2 text-xs">Saved coordinates remain: {Number(latitude).toFixed(6)}, {Number(longitude).toFixed(6)}</p>}
        </div>
      ) : (
        <div ref={mapNode} className={`${heightClass} w-full overflow-hidden rounded-xl border border-slate-200 bg-slate-100`} aria-label="Google Map location selector" />
      )}

      <div className="flex flex-col gap-1 rounded-lg bg-slate-50 px-3 py-2 text-xs sm:flex-row sm:items-center sm:justify-between">
        <span className="font-medium text-slate-700">{locationStatus}</span>
        <span className="tabular-nums text-slate-600">
          Latitude: {hasLocation ? Number(latitude).toFixed(6) : "—"} · Longitude: {hasLocation ? Number(longitude).toFixed(6) : "—"}
        </span>
      </div>
    </section>
  );
}

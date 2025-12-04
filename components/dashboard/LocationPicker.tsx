"use client";

import { useEffect, useRef, useState } from "react";
import { Input } from "@/components/ui/input"; // Assuming you have basic UI components or use raw input
import { cn } from "@/lib/utils";

// We need to load the Google Maps script. 
// In a real app, this might be handled by a library like @react-google-maps/api or next-google-maps-api.
// For simplicity, we'll assume the script is loaded in the layout or we'll implement a simple loader here if needed.
// Given the constraints, I'll implement a simple script loader if window.google is not available.

const GOOGLE_MAPS_API_KEY = process.env.NEXT_PUBLIC_GOOGLE_MAPS_API_KEY;

type LocationPickerProps = {
  defaultValue?: string | any;
  onLocationSelect: (location: any) => void;
  className?: string;
};

export function LocationPicker({
  defaultValue,
  onLocationSelect,
  className,
}: LocationPickerProps) {
  const inputRef = useRef<HTMLInputElement>(null);
  const [inputValue, setInputValue] = useState(
    typeof defaultValue === "string" 
      ? defaultValue 
      : defaultValue?.formatted_address || ""
  );
  const [scriptLoaded, setScriptLoaded] = useState(false);

  useEffect(() => {
    // Check if script is already loaded
    if (window.google && window.google.maps && window.google.maps.places) {
      setScriptLoaded(true);
      return;
    }

    if (!GOOGLE_MAPS_API_KEY) {
      console.warn("Google Maps API Key is missing");
      return;
    }

    // Check if script is already present in DOM to prevent duplicates
    const existingScript = document.querySelector(
      `script[src^="https://maps.googleapis.com/maps/api/js"]`
    );
    if (existingScript) {
      // Wait for it to load if it's there but window.google isn't ready
      existingScript.addEventListener("load", () => setScriptLoaded(true));
      return;
    }

    const script = document.createElement("script");
    script.src = `https://maps.googleapis.com/maps/api/js?key=${GOOGLE_MAPS_API_KEY}&libraries=places`;
    script.async = true;
    script.defer = true;
    script.onload = () => setScriptLoaded(true);
    document.head.appendChild(script);

    return () => {
      // Cleanup if needed, though usually we keep the script
    };
  }, []);

  useEffect(() => {
    if (!scriptLoaded || !inputRef.current) return;

    const autocomplete = new window.google.maps.places.Autocomplete(inputRef.current, {
      types: ["establishment", "geocode"], // Allow businesses and addresses
      fields: ["place_id", "geometry", "name", "formatted_address", "address_components"],
    });

    const listener = autocomplete.addListener("place_changed", () => {
      const place = autocomplete.getPlace();
      
      if (!place.geometry || !place.geometry.location) {
        // User entered the name of a Place that was not suggested and
        // pressed the Enter key, or the Place Details request failed.
        return;
      }

      // Extract city from address components
      let city = "";
      if (place.address_components) {
        for (const component of place.address_components) {
          if (component.types.includes("locality")) {
            city = component.long_name;
            break;
          }
          // Fallback to administrative_area_level_1 if locality is missing?
          if (!city && component.types.includes("administrative_area_level_1")) {
             // city = component.long_name; 
          }
        }
      }

      const locationData = {
        address: place.formatted_address,
        lat: place.geometry.location.lat(),
        lng: place.geometry.location.lng(),
        placeId: place.place_id,
        city: city || place.name, // Fallback to name if city not found
        formatted_address: place.formatted_address,
      };

      setInputValue(place.formatted_address || place.name || "");
      onLocationSelect(locationData);
    });

    return () => {
      window.google.maps.event.removeListener(listener);
    };
  }, [scriptLoaded, onLocationSelect]);

  // Update input if defaultValue changes externally
  useEffect(() => {
    if (defaultValue) {
       setInputValue(
        typeof defaultValue === "string" 
          ? defaultValue 
          : defaultValue.formatted_address || defaultValue.address || ""
      );
    }
  }, [defaultValue]);

  return (
    <div className={cn("relative", className)}>
      <input
        ref={inputRef}
        type="text"
        value={inputValue}
        onChange={(e) => setInputValue(e.target.value)}
        placeholder="Search for a location..."
        className="flex h-10 w-full rounded-md border border-input bg-background px-3 py-2 text-sm ring-offset-background file:border-0 file:bg-transparent file:text-sm file:font-medium placeholder:text-muted-foreground focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 disabled:cursor-not-allowed disabled:opacity-50"
        disabled={!scriptLoaded}
      />
      {!scriptLoaded && !inputValue && (
        <span className="absolute right-3 top-2.5 text-xs text-muted-foreground">
          Loading Maps...
        </span>
      )}
    </div>
  );
}


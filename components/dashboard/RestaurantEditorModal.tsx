"use client";

import { X, MapPin, AlertCircle } from "lucide-react";
import { useState, useEffect } from "react";
import { useRouter } from "next/navigation";

import { HeroImageGenerator } from "@/components/dashboard/HeroImageGenerator";
import { LocationPicker } from "@/components/dashboard/LocationPicker";
import { cn } from "@/lib/utils";

type RestaurantEditorModalProps = {
  isOpen: boolean;
  onClose: () => void;
  currentImage?: string;
  restaurantId: string;
  location?: any;
  name?: string;
  description?: string;
};

type Tab = "details" | "visuals";

export function RestaurantEditorModal({
  isOpen,
  onClose,
  currentImage,
  restaurantId,
  location,
  name: initialName = "",
  description: initialDescription = "",
}: RestaurantEditorModalProps) {
  const router = useRouter();
  const [activeTab, setActiveTab] = useState<Tab>("details");
  
  // State for Details
  const [name, setName] = useState(initialName);
  const [description, setDescription] = useState(initialDescription);
  const [selectedLocation, setSelectedLocation] = useState(location);
  
  // State for Visuals
  const [heroImageUrl, setHeroImageUrl] = useState<string | null>(currentImage ?? null);
  const [history, setHistory] = useState<string[]>(currentImage ? [currentImage] : []);

  // Dirty State Tracking
  const [isDirty, setIsDirty] = useState(false);
  const [showUnsavedWarning, setShowUnsavedWarning] = useState(false);

  useEffect(() => {
    if (isOpen) {
        // Reset state on open if needed, or sync with props
        setName(initialName);
        setDescription(initialDescription);
        setSelectedLocation(location);
        setHeroImageUrl(currentImage ?? null);
        setIsDirty(false);
        setShowUnsavedWarning(false);
    }
  }, [isOpen, initialName, initialDescription, location, currentImage]);

  useEffect(() => {
      // Simple dirty check
      const hasChanged = 
        name !== initialName || 
        description !== initialDescription || 
        JSON.stringify(selectedLocation) !== JSON.stringify(location) ||
        heroImageUrl !== currentImage;
      
      setIsDirty(hasChanged);
  }, [name, description, selectedLocation, heroImageUrl, initialName, initialDescription, location, currentImage]);


  if (!isOpen) return null;

  const handleClose = () => {
    if (isDirty) {
      setShowUnsavedWarning(true);
    } else {
      onClose();
    }
  };

  const confirmClose = () => {
    setShowUnsavedWarning(false);
    onClose();
  };

  const handleSaveDetails = async () => {
    try {
      if (!name.trim()) {
          // Provide visual feedback instead of alert if possible, but alert is better than silent failure
          // Ideally we would set an error state here, but for now alert is consistent with prior code
          // However, user requested validation feedback
          // Let's rely on browser validation or custom UI if we had it.
          // Since we are moving away from disabled buttons, we should show an error message.
          alert("Restaurant name is required.");
          return;
      }
      
      if (!isDirty && !heroImageUrl) {
          // No changes to save
          return;
      }

      const response = await fetch(`/api/restaurants/${restaurantId}/hero`, {
        method: "PATCH",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ 
            name,
            description,
            location: selectedLocation,
            heroImageUrl: heroImageUrl
        }),
      });

      if (!response.ok) throw new Error("Failed to update restaurant details");

      router.refresh();
      onClose();
    } catch (error) {
      console.error(error);
      alert("Failed to save changes. Please try again.");
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center bg-black/50 p-4 backdrop-blur-sm">
      {showUnsavedWarning && (
        <div className="absolute inset-0 z-[60] flex items-center justify-center bg-black/20 backdrop-blur-[1px]">
            <div className="w-full max-w-sm rounded-2xl bg-surface-container-high p-6 shadow-elevation-4">
                <div className="flex flex-col items-center gap-4 text-center">
                    <div className="flex h-12 w-12 items-center justify-center rounded-full bg-error/10 text-error">
                        <AlertCircle className="h-6 w-6" />
                    </div>
                    <div className="space-y-1">
                        <h3 className="text-lg font-semibold text-foreground">Unsaved Changes</h3>
                        <p className="text-sm text-foreground/70">You have unsaved changes. Are you sure you want to discard them?</p>
                    </div>
                    <div className="flex w-full gap-3 pt-2">
                        <button
                            onClick={() => setShowUnsavedWarning(false)}
                            className="flex-1 rounded-full border border-outline/50 px-4 py-2 text-sm font-medium text-foreground hover:bg-surface-container-highest"
                        >
                            Keep Editing
                        </button>
                        <button
                            onClick={confirmClose}
                            className="flex-1 rounded-full bg-error px-4 py-2 text-sm font-medium text-on-error hover:bg-error/90"
                        >
                            Discard
                        </button>
                    </div>
                </div>
            </div>
        </div>
      )}

      <div className="relative flex h-full max-h-[90vh] w-full max-w-4xl flex-col overflow-hidden rounded-[40px] bg-surface-container-low shadow-elevation-3">
        {/* Header */}
        <div className="flex items-center justify-between border-b border-outline/10 px-8 py-5">
          <h2 className="font-display text-2xl text-foreground">Edit Restaurant</h2>
          <button
            onClick={handleClose}
            className="rounded-full bg-surface-container-high p-2 text-foreground/70 transition hover:bg-surface-container hover:text-foreground"
          >
            <X className="h-5 w-5" />
          </button>
        </div>

        {/* Tabs */}
        <div className="flex border-b border-outline/10 bg-surface-container-lowest/50 px-8">
            <button
                onClick={() => setActiveTab("details")}
                className={cn(
                    "border-b-2 px-4 py-4 text-sm font-medium transition-colors",
                    activeTab === "details" 
                        ? "border-primary text-primary" 
                        : "border-transparent text-foreground/60 hover:text-foreground"
                )}
            >
                Details
            </button>
            <button
                onClick={() => setActiveTab("visuals")}
                className={cn(
                    "border-b-2 px-4 py-4 text-sm font-medium transition-colors",
                    activeTab === "visuals" 
                        ? "border-primary text-primary" 
                        : "border-transparent text-foreground/60 hover:text-foreground"
                )}
            >
                Visuals
            </button>
        </div>
        
        {/* Content */}
        <div className="flex-1 overflow-y-auto p-8">
            {activeTab === "details" ? (
                <div className="mx-auto max-w-2xl space-y-6">
                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Restaurant Name</label>
                        <input
                            type="text"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            className="w-full rounded-xl border border-outline/20 bg-surface-container-lowest px-4 py-3 text-foreground placeholder:text-foreground/40 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10"
                            placeholder="e.g. The Culinary Atelier"
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground">Description</label>
                        <textarea
                            value={description}
                            onChange={(e) => setDescription(e.target.value)}
                            rows={4}
                            className="w-full rounded-xl border border-outline/20 bg-surface-container-lowest px-4 py-3 text-foreground placeholder:text-foreground/40 focus:border-primary/50 focus:outline-none focus:ring-4 focus:ring-primary/10"
                            placeholder="Describe your restaurant..."
                        />
                    </div>

                    <div className="space-y-2">
                        <label className="text-sm font-medium text-foreground flex items-center gap-2">
                            <MapPin className="h-4 w-4 text-primary" />
                            Location
                        </label>
                        <LocationPicker 
                            defaultValue={selectedLocation}
                            onLocationSelect={setSelectedLocation}
                            className="w-full"
                        />
                        {selectedLocation && (
                            <div className="mt-2 rounded-lg bg-surface-container p-3 text-xs text-foreground/70">
                                <p className="font-medium">Selected: {selectedLocation.formatted_address || selectedLocation.address}</p>
                                <p className="mt-1 font-mono opacity-60">
                                    Lat: {selectedLocation.lat?.toFixed(4)}, Lng: {selectedLocation.lng?.toFixed(4)}
                                </p>
                            </div>
                        )}
                    </div>
                </div>
            ) : (
                <div className="h-full">
                    <HeroImageGenerator
                        currentImage={heroImageUrl ?? undefined}
                        history={history}
                        onSave={(url, newHistory) => {
                            setHeroImageUrl(url);
                            setHistory(newHistory);
                            // Note: We don't save to DB immediately here in the new flow, 
                            // we just update local state. The user must click "Save Changes" at the bottom.
                            // However, the generator has its own "Save" button which currently calls onSave.
                            // We might want to suppress the generator's internal save or treat it as "Apply".
                            // For now, let's treat it as "Apply to Preview".
                        }}
                        onCancel={() => {
                            // Revert to initial if cancelled inside generator? 
                            // Or just switch tabs?
                            setActiveTab("details");
                        }}
                        restaurantId={restaurantId}
                        location={selectedLocation} // Pass the potentially updated location
                    />
                </div>
            )}
        </div>

        {/* Footer Actions */}
        <div className="flex items-center justify-between border-t border-outline/10 bg-surface-container-lowest/50 px-8 py-4">
            <button
                onClick={handleClose}
                className="rounded-full px-6 py-2 text-sm font-medium text-foreground/70 transition hover:text-foreground"
            >
                Cancel
            </button>
            <button
                onClick={handleSaveDetails}
                className={cn(
                    "rounded-full bg-primary px-6 py-2 text-sm font-semibold text-primary-foreground shadow-sm transition hover:bg-primary/90",
                    (!isDirty && !heroImageUrl) && "opacity-50 cursor-not-allowed" // Visually disabled but clickable if we wanted to show "No changes" toast
                )}
            >
                Save Changes
            </button>
        </div>
      </div>
    </div>
  );
}

"use client";

import { MapContainer, TileLayer, Marker, Popup, useMapEvents } from "react-leaflet";
import "leaflet/dist/leaflet.css";
import L from "leaflet";
import { useEffect, useState } from "react";
import Link from "next/link";

// Fix default Leaflet marker icon issue in Next.js
const customIcon = new L.Icon({
  iconUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon.png",
  iconRetinaUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-icon-2x.png",
  shadowUrl: "https://unpkg.com/leaflet@1.7.1/dist/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

const userIcon = new L.Icon({
  iconUrl: "https://raw.githubusercontent.com/pointhi/leaflet-color-markers/master/img/marker-icon-red.png",
  shadowUrl: "https://cdnjs.cloudflare.com/ajax/libs/leaflet/0.7.7/images/marker-shadow.png",
  iconSize: [25, 41],
  iconAnchor: [12, 41],
  popupAnchor: [1, -34],
  shadowSize: [41, 41]
});

interface Property {
  id: string | number;
  title: string;
  price: string;
  latitude?: number | null;
  longitude?: number | null;
  image?: string;
}

interface MapProps {
  properties: Property[];
  onLocationSelect: (lat: number, lng: number) => void;
  selectedLocation: { lat: number, lng: number } | null;
}

function LocationMarker({ onSelect, selectedLoc }: { onSelect: (lat: number, lng: number) => void, selectedLoc: any }) {
  useMapEvents({
    click(e) {
      onSelect(e.latlng.lat, e.latlng.lng);
    },
  });

  return selectedLoc ? (
    <Marker position={[selectedLoc.lat, selectedLoc.lng]} icon={userIcon}>
      <Popup>
        <div className="font-semibold text-center">Vị trí của bạn</div>
        <div className="text-xs text-muted-foreground mt-1">Đang tìm các căn hộ gần nhất...</div>
      </Popup>
    </Marker>
  ) : null;
}

export default function InteractiveMap({ properties, onLocationSelect, selectedLocation }: MapProps) {
  // Default to Vietnam center
  const center = [16.054, 108.202]; // Da Nang center

  return (
    <div className="w-full h-full relative rounded-[calc(2rem-0.375rem)] overflow-hidden">
      {/* Add a CSS filter to make the map dark mode style */}
      <style dangerouslySetInnerHTML={{__html: `
        .leaflet-layer,
        .leaflet-control-zoom-in,
        .leaflet-control-zoom-out,
        .leaflet-control-attribution {
          filter: invert(100%) hue-rotate(180deg) brightness(95%) contrast(90%);
        }
      `}} />
      <MapContainer 
        center={center as [number, number]} 
        zoom={6} 
        scrollWheelZoom={true} 
        style={{ height: "100%", width: "100%", zIndex: 10 }}
      >
        <TileLayer
          attribution='&copy; <a href="https://www.openstreetmap.org/copyright">OpenStreetMap</a> contributors'
          url="https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png"
        />
        
        <LocationMarker onSelect={onLocationSelect} selectedLoc={selectedLocation} />

        {properties.map((prop, idx) => {
          if (!prop.latitude || !prop.longitude) return null;
          return (
            <Marker key={prop.id || idx} position={[prop.latitude, prop.longitude]} icon={customIcon}>
              <Popup>
                <div className="flex flex-col gap-2 w-48">
                  {prop.image && (
                    <img src={prop.image} alt={prop.title} className="w-full h-24 object-cover rounded-md" />
                  )}
                  <Link href={`/property/${prop.id}`} className="font-semibold text-sm hover:underline">{prop.title}</Link>
                  <span className="text-primary font-medium text-xs">{prop.price}</span>
                </div>
              </Popup>
            </Marker>
          );
        })}
      </MapContainer>
    </div>
  );
}

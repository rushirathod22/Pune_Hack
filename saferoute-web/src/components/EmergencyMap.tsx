import React, { useEffect, useRef } from 'react';
import L from 'leaflet';
import type { Coordinates, HelpFacility } from '../types';

interface EmergencyMapProps {
  location?: Coordinates;
  userName: string;
  policeStations: HelpFacility[];
  hospitals: HelpFacility[];
}

export const EmergencyMap: React.FC<EmergencyMapProps> = ({
  location,
  userName,
  policeStations,
  hospitals,
}) => {
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const mapRef = useRef<L.Map | null>(null);
  const layerGroupRef = useRef<L.LayerGroup | null>(null);

  useEffect(() => {
    if (!mapContainerRef.current || mapRef.current) return;

    const initialLat = location?.latitude ?? 12.9716;
    const initialLng = location?.longitude ?? 77.5946;

    const map = L.map(mapContainerRef.current).setView([initialLat, initialLng], 15);
    L.tileLayer('https://{s}.tile.openstreetmap.org/{z}/{x}/{y}.png', {
      attribution: '&copy; OpenStreetMap contributors',
      maxZoom: 19,
    }).addTo(map);

    const layerGroup = L.layerGroup().addTo(map);
    mapRef.current = map;
    layerGroupRef.current = layerGroup;

    return () => {
      map.remove();
      mapRef.current = null;
    };
  }, []);

  useEffect(() => {
    if (!mapRef.current || !layerGroupRef.current) return;
    const group = layerGroupRef.current;
    group.clearLayers();

    if (location) {
      const latLng: [number, number] = [location.latitude, location.longitude];
      mapRef.current.setView(latLng, 15, { animate: true });

      // Accuracy circle
      L.circle(latLng, {
        radius: location.accuracy_meters || 15,
        color: '#d32f2f',
        fillColor: '#d32f2f',
        fillOpacity: 0.15,
        weight: 1,
      }).addTo(group);

      // User emergency pin
      const userIcon = L.divIcon({
        className: 'custom-user-pin',
        html: `<div style="background:#d32f2f;width:18px;height:18px;border-radius:50%;border:3px solid #fff;box-shadow:0 2px 6px rgba(0,0,0,0.4);"></div>`,
        iconSize: [18, 18],
        iconAnchor: [9, 9],
      });

      L.marker(latLng, { icon: userIcon })
        .bindPopup(`<strong>${userName}</strong><br/>Latest Emergency Location<br/>Accuracy: ±${location.accuracy_meters}m`)
        .addTo(group)
        .openPopup();
    }

    // Police Stations
    policeStations.forEach((p) => {
      const policeIcon = L.divIcon({
        className: 'custom-police-pin',
        html: `<div style="background:#1d4ed8;color:#fff;width:22px;height:22px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:11px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);">P</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([p.latitude, p.longitude], { icon: policeIcon })
        .bindPopup(`<strong>${p.name}</strong><br/>Police Station (${p.distance_meters}m)`)
        .addTo(group);
    });

    // Hospitals
    hospitals.forEach((h) => {
      const hospIcon = L.divIcon({
        className: 'custom-hosp-pin',
        html: `<div style="background:#104f38;color:#fff;width:22px;height:22px;border-radius:6px;display:flex;align-items:center;justify-content:center;font-weight:bold;font-size:11px;border:2px solid #fff;box-shadow:0 1px 4px rgba(0,0,0,0.3);">H</div>`,
        iconSize: [22, 22],
        iconAnchor: [11, 11],
      });
      L.marker([h.latitude, h.longitude], { icon: hospIcon })
        .bindPopup(`<strong>${h.name}</strong><br/>Hospital (${h.distance_meters}m)`)
        .addTo(group);
    });
  }, [location, userName, policeStations, hospitals]);

  return <div ref={mapContainerRef} className="map-wrapper" />;
};

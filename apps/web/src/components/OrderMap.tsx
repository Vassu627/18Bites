"use client";

import Image from "next/image";
import { useEffect, useState } from "react";
import { io, Socket } from "socket.io-client";
import { api, getToken } from "@/lib/api";

interface Props {
  orderId: string;
  groundLat: number;
  groundLng: number;
}

export function OrderMap({ orderId, groundLat, groundLng }: Props) {
  const [rider, setRider] = useState<{ lat: number; lng: number; recordedAt: string } | null>(
    null
  );

  useEffect(() => {
    api<{
      riderLocation: { lat: number; lng: number; recordedAt: string } | null;
    }>(`/orders/${orderId}/tracking`).then((t) => {
      if (t.riderLocation) setRider(t.riderLocation);
    });
  }, [orderId]);

  useEffect(() => {
    const token = getToken();
    if (!token) return;
    const wsUrl = process.env.NEXT_PUBLIC_WS_URL || "http://localhost:4000";
    const socket: Socket = io(wsUrl, { auth: { token } });
    socket.emit("subscribe:order", orderId);
    socket.on("rider:location", (payload: { lat: number; lng: number; recordedAt: string }) => {
      setRider(payload);
    });
    return () => {
      socket.disconnect();
    };
  }, [orderId]);

  const mapToken = process.env.NEXT_PUBLIC_MAPBOX_TOKEN;
  const riderLat = rider?.lat ?? groundLat;
  const riderLng = rider?.lng ?? groundLng;

  if (mapToken) {
    const overlay = `pin-l+2DD4A8(${groundLng},${groundLat}),pin-l+FF6B5F(${riderLng},${riderLat})`;
    const src = `https://api.mapbox.com/styles/v1/mapbox/streets-v12/static/${overlay}/${groundLng},${groundLat},13,0/600x320@2x?access_token=${mapToken}`;
    return (
      <div className="space-y-2">
        <Image
          src={src}
          alt="Delivery map"
          width={1200}
          height={640}
          className="w-full rounded-lg border border-brand-border"
          unoptimized
        />
        {rider && (
          <p className="text-xs text-brand-muted">
            Rider last seen {new Date(rider.recordedAt).toLocaleTimeString()}
          </p>
        )}
      </div>
    );
  }

  return (
    <div className="card-player text-sm text-brand-muted">
      <p>
        Ground: {groundLat.toFixed(4)}, {groundLng.toFixed(4)}
      </p>
      {rider ? (
        <p>
          Rider: {rider.lat.toFixed(4)}, {rider.lng.toFixed(4)} (updated{" "}
          {new Date(rider.recordedAt).toLocaleTimeString()})
        </p>
      ) : (
        <p>Waiting for rider location…</p>
      )}
      <p className="mt-2 text-xs">Set NEXT_PUBLIC_MAPBOX_TOKEN for live map tiles.</p>
    </div>
  );
}

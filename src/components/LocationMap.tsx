"use client";

export function LocationMap({
  latitude,
  longitude,
  heightClass = "h-40",
}: {
  latitude: number;
  longitude: number;
  heightClass?: string;
}) {
  return (
    <div className="space-y-1.5">
      <iframe
        title={`Map ${latitude}, ${longitude}`}
        className={`w-full ${heightClass} rounded-xl border border-slate-200 dark:border-slate-800`}
        loading="lazy"
        src={`https://maps.google.com/maps?q=${latitude},${longitude}&z=15&output=embed`}
      />
      <p className="text-[11px] font-mono text-slate-500">
        Lat: {latitude} · Lng: {longitude}
      </p>
    </div>
  );
}

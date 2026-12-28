"use client";

import { Seat } from "@/types/cinema";
import { Crown } from "lucide-react";

interface SeatMapProps {
  seats: Seat[];
  selectedSeatIds: number[];
  onToggleSeat: (seat: Seat) => void;
}

export default function SeatMap({ seats, selectedSeatIds, onToggleSeat }: SeatMapProps) {
  const rowsMap = seats.reduce<Record<string, Seat[]>>((acc, seat) => {
    if (!acc[seat.row]) acc[seat.row] = [];
    acc[seat.row].push(seat);
    return acc;
  }, {});

  const sortedRows = Object.keys(rowsMap).sort();

  return (
    <div className="space-y-6">
      {/* Screen */}
      <div className="mx-auto max-w-2xl">
        <div className="h-2.5 rounded-full bg-gradient-to-r from-transparent via-rose-500/80 to-transparent shadow-[0_0_25px_rgba(244,63,94,0.4)]" />
        <p className="mt-2 text-center text-xs font-medium text-zinc-500">پرده نمایش سینما</p>
      </div>

      {/* Rows */}
      <div className="flex flex-col items-center gap-3 overflow-x-auto py-2">
        {sortedRows.map((rowKey) => (
          <div key={rowKey} className="flex items-center gap-2">
            <span className="w-6 text-center text-xs font-bold text-zinc-500">{rowKey}</span>
            <div className="flex gap-2">
              {rowsMap[rowKey]
                .sort((a, b) => a.number - b.number)
                .map((seat) => {
                  const isSelected = selectedSeatIds.includes(seat.id);
                  return (
                    <button
                      key={seat.id}
                      type="button"
                      disabled={seat.is_booked}
                      onClick={() => onToggleSeat(seat)}
                      title={
                        seat.is_booked
                          ? "رزرو شده"
                          : seat.is_vip
                          ? `صندلی VIP ${seat.label} (+${seat.extra_charge.toLocaleString("fa-IR")} تومان)`
                          : `صندلی ${seat.label}`
                      }
                      className={`relative flex h-10 w-10 items-center justify-center rounded-xl text-xs font-bold transition ${
                        seat.is_booked
                          ? "cursor-not-allowed bg-zinc-900/50 text-zinc-700 line-through"
                          : isSelected
                          ? "bg-rose-600 text-white shadow-lg shadow-rose-600/35 ring-2 ring-rose-400"
                          : seat.is_vip
                          ? "border border-amber-500/50 bg-amber-500/10 text-amber-300 hover:border-amber-400"
                          : "border border-zinc-700 bg-zinc-800/90 text-zinc-200 hover:border-rose-400"
                      }`}
                    >
                      {seat.is_vip && !seat.is_booked && (
                        <Crown className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-amber-400" />
                      )}
                      {seat.label}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      {/* Legend */}
      <div className="flex flex-wrap items-center justify-center gap-5 pt-2 text-xs text-zinc-400">
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-zinc-700 bg-zinc-800" /> عادی آزاد
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-amber-500/50 bg-amber-500/15" /> صندلی VIP
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-rose-600" /> انتخاب شما
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-zinc-900 opacity-50" /> رزرو شده
        </span>
      </div>
    </div>
  );
}

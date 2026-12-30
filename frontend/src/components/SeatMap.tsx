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
      <div className="mx-auto max-w-2xl">
        <div className="h-2.5 rounded-full bg-accent opacity-80 shadow-lg" />
        <p className="mt-2 text-center text-xs font-medium text-muted">پرده نمایش سینما</p>
      </div>

      <div className="flex flex-col items-center gap-3 overflow-x-auto py-2">
        {sortedRows.map((rowKey) => (
          <div key={rowKey} className="flex items-center gap-2">
            <span className="w-6 text-center text-xs font-bold text-muted">{rowKey}</span>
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
                          ? "cursor-not-allowed bg-surface2 text-muted opacity-40 line-through"
                          : isSelected
                          ? "bg-accent text-accent-fg shadow-md ring-2 ring-accent"
                          : seat.is_vip
                          ? "border border-amber-500/60 bg-amber-500/15 text-amber-500 hover:border-amber-500"
                          : "border border-line bg-surface2 text-ink hover:border-accent"
                      }`}
                    >
                      {seat.is_vip && !seat.is_booked && (
                        <Crown className="absolute -top-1.5 -right-1.5 h-3.5 w-3.5 text-amber-500" />
                      )}
                      {seat.label}
                    </button>
                  );
                })}
            </div>
          </div>
        ))}
      </div>

      <div className="flex flex-wrap items-center justify-center gap-5 pt-2 text-xs text-ink2">
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-line bg-surface2" /> عادی آزاد
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded border border-amber-500/60 bg-amber-500/20" /> صندلی VIP
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-accent" /> انتخاب شما
        </span>
        <span className="flex items-center gap-1.5">
          <span className="h-3.5 w-3.5 rounded bg-surface2 opacity-40" /> رزرو شده
        </span>
      </div>
    </div>
  );
}

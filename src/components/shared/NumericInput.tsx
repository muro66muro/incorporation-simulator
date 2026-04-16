import { useState } from "react";
import { formatYen } from "../../lib/format";

/** 全角数字→半角数字、非数字を除去 */
function normalizeNumericInput(input: string): string {
  return input
    .replace(/[０-９]/g, (ch) => String.fromCharCode(ch.charCodeAt(0) - 0xfee0))
    .replace(/[^0-9]/g, "");
}

interface NumericInputProps {
  label: string;
  value: number;
  min: number;
  max: number;
  step: number;
  onChange: (v: number) => void;
  showSlider?: boolean;
  id?: string;
}

export function NumericInput({
  label,
  value,
  min,
  max,
  step,
  onChange,
  showSlider = true,
  id,
}: NumericInputProps) {
  const [editing, setEditing] = useState(false);
  const [draft, setDraft] = useState("");

  const displayValue = editing ? draft : value.toLocaleString();

  const handleFocus = () => {
    setEditing(true);
    setDraft(value === 0 ? "" : value.toString());
  };

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const normalized = normalizeNumericInput(e.target.value);
    const trimmed = normalized.replace(/^0+/, "");
    setDraft(trimmed);
  };

  const handleBlur = () => {
    setEditing(false);
    const parsed = Number(draft);
    if (draft === "" || isNaN(parsed)) {
      onChange(min);
    } else {
      onChange(Math.max(min, Math.min(max, parsed)));
    }
  };

  const handleKeyDown = (e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Enter") {
      (e.target as HTMLInputElement).blur();
    }
  };

  const handleSlider = (e: React.ChangeEvent<HTMLInputElement>) => {
    onChange(Number(e.target.value));
  };

  const inputId = id ?? label.replace(/\s+/g, "-").toLowerCase();

  return (
    <div>
      <label className="text-sm text-gray-600 block mb-1">{label}</label>
      {showSlider && (
        <div className="flex items-center gap-4 mb-2">
          <input
            type="range"
            min={min}
            max={max}
            step={step}
            value={value}
            onChange={handleSlider}
            aria-label={`${label}スライダー`}
            className="flex-1 h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer accent-blue-600"
          />
          <span className="text-lg font-bold text-blue-600 min-w-[8rem] text-right">
            {formatYen(value)}
          </span>
        </div>
      )}
      <div className="flex items-center gap-2">
        {!showSlider && (
          <span className="text-lg font-bold text-blue-600 min-w-[8rem]">
            {formatYen(value)}
          </span>
        )}
        <input
          id={inputId}
          type="text"
          inputMode="numeric"
          value={displayValue}
          onFocus={handleFocus}
          onChange={handleChange}
          onBlur={handleBlur}
          onKeyDown={handleKeyDown}
          className="border border-gray-300 rounded-lg px-3 py-2 w-48 text-right focus:outline-none focus:ring-2 focus:ring-blue-500"
        />
        <span className="text-sm text-gray-500">円</span>
      </div>
    </div>
  );
}

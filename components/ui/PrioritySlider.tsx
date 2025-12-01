import React, { FC } from "react";
import { PrioritySliderProps } from "@/types";

/** Reusable UI component for the priority sliders */
export const PrioritySlider: FC<PrioritySliderProps> = ({
  label,
  value,
  onChange,
}) => (
  <div>
    <div className="flex justify-between items-center mb-1">
      <label className="text-sm font-medium text-gray-700">{label}</label>
      <span className="text-sm font-bold text-teal-700 bg-teal-100 px-2 py-0.5 rounded-md">
        {value}
      </span>
    </div>
    <input
      type="range"
      min="0"
      max="100"
      value={value}
      onChange={onChange}
      className="w-full h-2 bg-gray-200 rounded-lg appearance-none cursor-pointer range-lg"
      style={{
        // This CSS trick colors the slider track
        background: `linear-gradient(to right, #0D9488 ${value}%, #D1D5DB ${value}%)`,
      }}
    />
  </div>
);

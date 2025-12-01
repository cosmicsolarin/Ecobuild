import React, { FC } from "react";
import { ChevronDown } from "lucide-react";
import { TextFieldProps, SelectFieldProps, CheckboxFieldProps } from "@/types";

/** Reusable UI component for a section of a form */
export const FormSection: FC<{
  title: string;
  children: React.ReactNode;
  id: string;
}> = ({ title, children, id }) => (
  // --- UPDATED: Added id and scroll-mt-24 ---
  <div id={id} className="bg-white p-6 rounded-lg shadow-md scroll-mt-24">
    {/* --- END UPDATE --- */}
    <h3 className="text-xl font-semibold text-gray-800 mb-5 border-b pb-3">
      {title}
    </h3>
    <div className="space-y-4">{children}</div>
  </div>
);

/** Reusable UI component for a row in a form */
export const InputRow: FC<{ children: React.ReactNode }> = ({ children }) => (
  <div className="grid grid-cols-1 md:grid-cols-2 gap-6">{children}</div>
);

/** Reusable UI component for a text input field */
export const TextField: FC<TextFieldProps> = ({
  label,
  icon: Icon,
  type = "text",
  value,
  placeholder,
  onChange,
  disabled = false,
}) => (
  <div className="w-full">
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <input
        type={type}
        value={value}
        onChange={onChange}
        placeholder={placeholder}
        disabled={disabled}
        className="w-full pl-10 pr-4 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 disabled:bg-gray-50"
      />
    </div>
  </div>
);

/** Reusable UI component for a dropdown/select field */
export const SelectField: FC<SelectFieldProps> = ({
  label,
  icon: Icon,
  value,
  onChange,
  children,
  disabled = false,
}) => (
  <div className="w-full">
    <label className="block text-sm font-medium text-gray-700 mb-1.5">
      {label}
    </label>
    <div className="relative">
      <div className="absolute inset-y-0 left-0 pl-3 flex items-center pointer-events-none">
        <Icon className="h-5 w-5 text-gray-400" />
      </div>
      <select
        value={value}
        onChange={onChange}
        disabled={disabled}
        className="w-full pl-10 pr-10 py-2.5 border border-gray-300 rounded-lg shadow-sm focus:outline-none focus:ring-2 focus:ring-teal-500 focus:border-teal-500 appearance-none disabled:bg-gray-50"
      >
        {children}
      </select>
      <div className="absolute inset-y-0 right-0 pr-3 flex items-center pointer-events-none">
        <ChevronDown className="h-5 w-5 text-gray-400" />
      </div>
    </div>
  </div>
);

/** Reusable UI component for a checkbox field */
export const CheckboxField: FC<CheckboxFieldProps> = ({
  label,
  checked,
  onChange,
  disabled = false,
}) => (
  <div className="flex items-center space-x-3 pt-6">
    <input
      type="checkbox"
      id={label}
      checked={checked}
      onChange={onChange}
      disabled={disabled}
      className="h-5 w-5 text-teal-600 rounded border-gray-300 focus:ring-teal-500"
    />
    <div>
      <label htmlFor={label} className="text-sm font-medium text-gray-800">
        {label}
      </label>
    </div>
  </div>
);

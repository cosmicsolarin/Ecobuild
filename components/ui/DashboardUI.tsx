import React, { FC } from "react";
import { InfoCardProps, StatusBadgeProps } from "@/types";

/** Reusable UI component for the dashboard info cards */
export const InfoCard: FC<InfoCardProps> = ({ title, value, icon: Icon }) => (
  <div className="bg-white p-6 rounded-lg shadow-md flex items-center space-x-4">
    <div className="p-3 bg-teal-100 rounded-full">
      <Icon className="h-6 w-6 text-teal-700" />
    </div>
    <div>
      <p className="text-sm text-gray-500 font-medium">{title}</p>
      <p className="text-2xl font-bold text-gray-800">{value}</p>
    </div>
  </div>
);

/** Reusable UI component for the status badges in the table */
export const StatusBadge: FC<StatusBadgeProps> = ({ status }) => {
  let colorClasses = "bg-gray-100 text-gray-800";
  if (status === "Completed") {
    colorClasses = "bg-green-100 text-green-800";
  } else if (status === "In Progress") {
    colorClasses = "bg-blue-100 text-blue-800";
  } else if (status === "Not Started") {
    colorClasses = "bg-yellow-100 text-yellow-800";
  }

  return (
    <span
      className={`px-3 py-1 text-xs font-medium rounded-full ${colorClasses}`}
    >
      {status}
    </span>
  );
};

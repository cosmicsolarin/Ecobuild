"use client";

import React, { FC, useState, useEffect } from "react";
import {
  FormSection,
  InputRow,
  TextField,
} from "@/components/ui/FormComponents";
import { User } from "lucide-react";

/**
 * A helper function to get the user name from local storage
 */
const getUserName = (): string => {
  if (typeof window === "undefined") return "Default User";
  return localStorage.getItem("ecoBuildUserName") || "Default User";
};

/**
 * A helper function to save the user name to local storage
 */
const setUserName = (name: string) => {
  if (typeof window === "undefined") return;
  localStorage.setItem("ecoBuildUserName", name);
};

/** The "Settings" page component */
export const SettingsView: FC = () => {
  const [userName, setUserNameState] = useState(getUserName());
  const [saveStatus, setSaveStatus] = useState<"idle" | "saved">("idle");

  const handleSave = (e: React.FormEvent) => {
    e.preventDefault();
    setUserName(userName);
    setSaveStatus("saved");
    // We can dispatch a global event to tell the sidebar to update
    // For now, a page reload or navigating away will show the new name.
    window.dispatchEvent(new Event("storage")); // Notifies sidebar
    setTimeout(() => setSaveStatus("idle"), 2000);
  };

  return (
    <div
      className="max-w-4xl mx-auto space-y-8 animate-fadeIn"
      style={{ animation: "fadeIn 0.5s ease-out" }}
    >
      <h2 className="text-3xl font-bold text-gray-800">Settings</h2>

      <form onSubmit={handleSave}>
        <FormSection id="user_profile" title="User Profile">
          <InputRow>
            <TextField
              label="Your Name"
              icon={User}
              type="text"
              value={userName}
              onChange={(e) => setUserNameState(e.target.value)}
              placeholder="e.g., Prajyothidh M S"
            />
          </InputRow>
          <div className="pt-4 flex justify-end items-center gap-4">
            {saveStatus === "saved" && (
              <p className="text-sm text-green-600">Saved!</p>
            )}
            <button
              type="submit"
              className="bg-teal-600 text-white px-6 py-2.5 rounded-lg shadow-md hover:bg-teal-700 transition duration-150 font-medium"
            >
              Save Settings
            </button>
          </div>
        </FormSection>
      </form>
    </div>
  );
};

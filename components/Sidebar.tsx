import React, {
  FC,
  Dispatch,
  SetStateAction,
  useState,
  useEffect,
} from "react";
import {
  FileText,
  SlidersHorizontal,
  Columns,
  Sheet,
  Settings,
  Building,
  PlusCircle,
  LayoutDashboard,
  UploadCloud, // <-- NEW ICON
} from "lucide-react";
import { Page, Project } from "@/types";

interface SidebarProps {
  currentPage: Page;
  setCurrentPage: (page: Page) => void;
  projects: Project[];
  activeProjectId: string | undefined;
  setActiveProjectId: Dispatch<SetStateAction<string | undefined>>;
}

// --- UPDATED: Added UPLOAD_CAD ---
const navItems = [
  { name: "Dashboard", page: "DASHBOARD", icon: LayoutDashboard },
  { name: "Upload CAD", page: "UPLOAD_CAD", icon: UploadCloud }, // <-- NEW
  { name: "Input Parameters", page: "INPUT_PARAMETERS", icon: FileText },
  { name: "Material Strategy", page: "STRATEGY", icon: SlidersHorizontal },
  { name: "Compare Materials", page: "COMPARE", icon: Columns },
  { name: "Summary Report", page: "REPORT", icon: Sheet },
];

// --- NEW: Helper to get user name ---
const getUserName = (): string => {
  if (typeof window === "undefined") return "Default User";
  return localStorage.getItem("ecoBuildUserName") || "Default User";
};

/** The main navigation sidebar for the application */
export const Sidebar: FC<SidebarProps> = ({
  currentPage,
  setCurrentPage,
  projects,
  activeProjectId,
  setActiveProjectId,
}) => {
  // --- NEW: State to manage the user's name ---
  const [userName, setUserName] = useState("Default User");

  useEffect(() => {
    // Set the initial name on mount
    setUserName(getUserName());

    // Listen for the 'storage' event from the Settings page
    const handleStorageChange = () => {
      setUserName(getUserName());
    };

    window.addEventListener("storage", handleStorageChange);

    // Clean up the listener
    return () => {
      window.removeEventListener("storage", handleStorageChange);
    };
  }, []);
  // --- END NEW ---

  return (
    <nav className="w-64 h-full bg-white shadow-lg flex flex-col shrink-0">
      {/* Logo Area */}
      <div className="flex items-center justify-center p-6 border-b">
        <Building className="text-teal-600 h-8 w-8" />
        <h1 className="text-xl font-bold text-gray-800 ml-2">EcoBuild AI</h1>
      </div>

      {/* --- Project Switcher --- */}
      <div className="p-4 border-b">
        <label
          htmlFor="project-switcher"
          className="text-xs font-medium text-gray-500 uppercase"
        >
          Active Project
        </label>
        <select
          id="project-switcher"
          value={activeProjectId || ""}
          onChange={(e) => {
            setActiveProjectId(e.target.value);
            setCurrentPage("DASHBOARD");
          }}
          className="w-full mt-1.5 p-2 border border-gray-300 rounded-lg shadow-sm text-sm font-medium text-gray-800 focus:outline-none focus:ring-2 focus:ring-teal-500"
        >
          {!activeProjectId && (
            <option value="" disabled>
              Select a project
            </option>
          )}
          {projects.map((project) => (
            <option key={project.id} value={project.id}>
              {project.projectName}
            </option>
          ))}
        </select>
        <button
          onClick={() => setCurrentPage("PROJECT_SELECTION")}
          className="w-full mt-3 flex items-center justify-center gap-2 px-4 py-2 text-sm font-medium text-white bg-teal-600 rounded-lg shadow-sm hover:bg-teal-700 transition-colors"
        >
          <PlusCircle className="h-4 w-4" />
          <span>New Project</span>
        </button>
      </div>
      {/* --- END: Project Switcher --- */}

      {/* Navigation Items (Pipeline Steps) */}
      <div className="flex-1 py-4">
        {navItems.map((item) => (
          <button
            key={item.page}
            onClick={() => setCurrentPage(item.page as Page)}
            title={item.name}
            // Disable pipeline steps if no project is active
            // (but don't disable UPLOAD_CAD)
            disabled={!activeProjectId && item.page !== "UPLOAD_CAD"}
            className={`flex items-center w-full px-6 py-3 text-left text-sm font-medium ${
              currentPage === item.page
                ? "bg-teal-50 border-r-4 border-teal-600 text-teal-700"
                : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
            } transition-colors duration-150 disabled:text-gray-300 disabled:hover:bg-transparent disabled:cursor-not-allowed`}
          >
            <item.icon className="h-5 w-5 mr-3" />
            <span>{item.name}</span>
          </button>
        ))}
      </div>

      {/* User/Settings Area */}
      <div className="p-4 border-t">
        <button
          onClick={() => setCurrentPage("SETTINGS")}
          title="Settings"
          className={`flex items-center w-full px-4 py-3 text-left text-sm font-medium ${
            currentPage === "SETTINGS"
              ? "bg-gray-100 text-teal-700"
              : "text-gray-600 hover:bg-gray-50 hover:text-gray-900"
          } rounded-lg transition-colors duration-150`}
        >
          <Settings className="h-5 w-5 mr-3" />
          <span>Settings</span>
        </button>
        <div className="flex items-center mt-4 pt-4 border-t">
          <img
            // --- UPDATED: Dynamic placeholder ---
            src={`https://placehold.co/40x40/E0F2F1/374151?text=${userName.charAt(
              0
            )}`}
            alt="User Avatar"
            className="rounded-full"
          />
          <div className="ml-3">
            {/* --- UPDATED: Dynamic name --- */}
            <p className="text-sm font-medium text-gray-800">{userName}</p>
            <p className="text-xs text-gray-500">Project Engineer</p>
          </div>
        </div>
      </div>
    </nav>
  );
};

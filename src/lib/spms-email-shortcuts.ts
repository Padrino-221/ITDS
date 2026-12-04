export const spmsEmailShortcuts = [
  { id: "sign-in", label: "Open SPMS", path: "/spms/login" },
  { id: "reset-password", label: "Reset Password", path: "/spms/forgot-password" },
  { id: "new-project", label: "Upload New Project", path: "/spms/projects/new" },
  { id: "projects", label: "View My Projects", path: "/spms/projects" },
  { id: "dashboard", label: "View Dashboard", path: "/spms/dashboard" },
  { id: "profile", label: "Update My Profile", path: "/spms/profile" },
] as const;

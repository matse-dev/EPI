export async function getRoles() {
  return [
    "Admin",
    "Manager",
    "Engineer",
    "Analyst",
    "Viewer",
  ];
}

export async function getPermissions() {
  return [
    "Energy Balance Access",
    "Asset Management Access",
    "Statistics & Intelligence Access",
    "Executive Dashboard Access",
    "System Administration Access",
  ];
}
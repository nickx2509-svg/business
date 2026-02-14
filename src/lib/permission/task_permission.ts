export function canAssignTask(role: string, targetRole: string) {
  // ADMIN CAN ASSIGN ANYONE
  if (role === "ADMIN") return true;

  // MANAGER CAN ASSIGN ONLY MANAGER AND EMPLOYEE
  if (role === "MANAGER") {
    return targetRole === "MANAGER" || targetRole === "EMPLOYEE";
  }

  // EMPLOYEE CANNOT ASSIGN TO ANYONE
  if (role === "EMPLOYEE") {
    return false;
  }
  return false;
}

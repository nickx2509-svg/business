import React from "react";
import CompanyPage from "../dashboard/CompanyPage";
import EmployeeCompanyPage from "../employee/EmployeeCompanyPage";
import ManagerCompanyPage from "../manager/ManagerCompanyPage";
type Props = {
  role: "ADMIN" | "MANAGER" | "EMPLOYEE";
};
function DashboardCompany({ role }: Props) {
  if (!role) return <p>ERROR</p>;
  return (
    <>
      {role === "ADMIN" && <CompanyPage />}
      {role === "EMPLOYEE" && <EmployeeCompanyPage />}
      {role === "MANAGER" && <ManagerCompanyPage />}
    </>
  );
}

export default DashboardCompany;

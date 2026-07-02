import { auth } from "../../../../auth";
import AdminPeople from "../../../../components/Admin/People-admin/AdminPeople";
import ManagerPeople from "../../../../components/Managers/my-people/ManagerPeople";

const People = async () => {
  const session = await auth();

  const role = session.user.role;
  return (
    <div>
      {role === "ADMIN" && <AdminPeople />}
      {role === "MANAGER" && <ManagerPeople />}
    </div>
  );
};
export default People;

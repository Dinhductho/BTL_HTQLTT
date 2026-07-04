import { getUsers } from "@/actions/admin";
import UsersTable from "@/components/admin/UsersTable";

export default async function AdminUsersPage() {
  const users = await getUsers();

  return (
    <div className="flex flex-col gap-8 max-w-7xl mx-auto">
      <div className="flex justify-between items-end">
        <div>
          <h2 className="text-3xl font-semibold tracking-tight mb-2">Quản lý Thành viên</h2>
          <p className="text-white/60">Thêm, xoá và quản lý quyền của người dùng & môi giới.</p>
        </div>
      </div>

      <UsersTable initialUsers={users} />
    </div>
  );
}

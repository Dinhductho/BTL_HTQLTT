"use client";

import { useState } from "react";
import { addUser, deleteUser } from "@/actions/admin";
import { UserPlus, Trash, Shield, Buildings, User } from "@phosphor-icons/react";

interface UserType {
  id: string;
  name: string | null;
  email: string | null;
  role: string;
  createdAt: Date;
  properties: { id: string }[];
}

export default function UsersTable({ initialUsers }: { initialUsers: UserType[] }) {
  const [isAdding, setIsAdding] = useState(false);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleAddUser = async (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    setLoading(true);
    setError("");
    const formData = new FormData(e.currentTarget);
    
    const res = await addUser(formData);
    if (res.error) {
      setError(res.error);
    } else {
      setIsAdding(false);
      // Wait for server action to revalidate
    }
    setLoading(false);
  };

  const handleDelete = async (id: string, name: string) => {
    if (confirm(`Bạn có chắc muốn xoá người dùng ${name}? Hành động này sẽ xoá toàn bộ BĐS của họ.`)) {
      await deleteUser(id);
    }
  };

  const getRoleIcon = (role: string) => {
    switch(role) {
      case 'ADMIN': return <Shield size={16} className="text-red-400" />;
      case 'AGENT': return <Buildings size={16} className="text-blue-400" />;
      default: return <User size={16} className="text-gray-400" />;
    }
  };

  return (
    <div className="flex flex-col gap-6">
      <div className="flex justify-between items-center bg-white/5 p-4 rounded-xl border border-white/10">
        <h3 className="font-semibold text-lg">Danh sách thành viên ({initialUsers.length})</h3>
        <button 
          onClick={() => setIsAdding(!isAdding)}
          className="flex items-center gap-2 px-4 py-2 bg-white text-black rounded-lg text-sm font-medium hover:bg-white/90 transition-colors"
        >
          <UserPlus size={18} /> Thêm mới
        </button>
      </div>

      {isAdding && (
        <form onSubmit={handleAddUser} className="p-6 bg-black/50 border border-white/10 rounded-2xl flex flex-col gap-4">
          <h4 className="font-medium text-lg">Thêm thành viên mới</h4>
          {error && <div className="text-red-400 text-sm bg-red-500/10 p-3 rounded-lg">{error}</div>}
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60">Họ và tên</label>
              <input name="name" required className="bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-white/30" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60">Email</label>
              <input name="email" type="email" required className="bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-white/30" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60">Mật khẩu</label>
              <input name="password" type="password" required className="bg-white/5 border border-white/10 rounded-lg p-3 outline-none focus:border-white/30" />
            </div>
            <div className="flex flex-col gap-1.5">
              <label className="text-sm text-white/60">Vai trò</label>
              <select name="role" className="bg-[#111] border border-white/10 rounded-lg p-3 outline-none focus:border-white/30 text-white">
                <option value="CUSTOMER">Khách hàng</option>
                <option value="AGENT">Môi giới</option>
                <option value="ADMIN">Quản trị viên</option>
              </select>
            </div>
          </div>
          
          <div className="flex justify-end gap-3 mt-2">
            <button type="button" onClick={() => setIsAdding(false)} className="px-6 py-2 rounded-lg border border-white/10 text-sm hover:bg-white/5 transition-colors">Huỷ</button>
            <button type="submit" disabled={loading} className="px-6 py-2 rounded-lg bg-white text-black text-sm font-medium hover:bg-white/90 disabled:opacity-50 transition-colors">
              {loading ? "Đang xử lý..." : "Xác nhận tạo"}
            </button>
          </div>
        </form>
      )}

      <div className="overflow-x-auto rounded-2xl border border-white/10 bg-white/5">
        <table className="w-full text-left text-sm">
          <thead className="bg-black/40 text-white/60">
            <tr>
              <th className="p-4 font-medium">Người dùng</th>
              <th className="p-4 font-medium">Vai trò</th>
              <th className="p-4 font-medium">Đã đăng</th>
              <th className="p-4 font-medium">Ngày tham gia</th>
              <th className="p-4 font-medium text-right">Thao tác</th>
            </tr>
          </thead>
          <tbody className="divide-y divide-white/10">
            {initialUsers.map((user) => (
              <tr key={user.id} className="hover:bg-white/5 transition-colors">
                <td className="p-4">
                  <div className="flex flex-col">
                    <span className="font-semibold">{user.name}</span>
                    <span className="text-xs text-white/50">{user.email}</span>
                  </div>
                </td>
                <td className="p-4">
                  <div className="flex items-center gap-2">
                    {getRoleIcon(user.role)}
                    <span className="font-medium text-xs tracking-wider">{user.role}</span>
                  </div>
                </td>
                <td className="p-4">
                  <span className="font-medium">{user.properties.length} BĐS</span>
                </td>
                <td className="p-4 text-white/60">
                  {new Date(user.createdAt).toLocaleDateString('vi-VN')}
                </td>
                <td className="p-4 text-right">
                  <button 
                    onClick={() => handleDelete(user.id, user.name || user.email || "Không tên")}
                    className="p-2 rounded-lg text-red-400 hover:bg-red-400/10 transition-colors"
                  >
                    <Trash size={18} />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

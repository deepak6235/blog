import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [search, setSearch] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [selectedUser, setSelectedUser] = useState(null);
  const [activityModalOpen, setActivityModalOpen] = useState(false);
  const navigate = useNavigate();

  const isInitialMount = useRef(true);
  const searchTimeout = useRef(null);

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      setDebouncedSearch(search);
    }, 1000);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [search]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchUsers();
      return;
    }

    fetchUsers();
  }, [debouncedSearch]);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:3000/user/manage", {
        params: { search: debouncedSearch },
      });
      setUsers(res.data.users);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      setDebouncedSearch(search);
    }
  };

  const viewActivity = (user) => {
    setSelectedUser(user);
    setActivityModalOpen(true);
  };

  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-6 text-center">
        Manage Users
      </h1>

      {/* Search */}
      <input
        type="text"
        value={search}
        onChange={(e) => setSearch(e.target.value)}
        onKeyPress={handleSearchKeyPress}
        placeholder="Search by name, email or username..."
        className="w-full px-4 py-2 mb-4 border rounded-lg focus:outline-none focus:ring-2 focus:ring-blue-400"
      />

      {/* Users Table */}
      <div className="overflow-x-auto bg-white shadow-md rounded-lg">
        <table className="min-w-full divide-y divide-gray-200">
          <thead className="bg-blue-500 text-white">
            <tr>
              <th>#</th>
              <th>Name</th>
              <th>Age</th>
              <th>Email</th>
              <th>Phone</th>
              <th>Auth Username</th>
              <th>Activity</th>
              <th>Profile</th>
            </tr>
          </thead>
          <tbody>
            {users.length > 0 ? (
              users.map((u, idx) => (
                <tr key={u.user.id} className="hover:bg-gray-50">
                  <td className="px-4 py-2">{idx + 1}</td>
                  <td className="px-4 py-2">{u.user.name}</td>
                  <td className="px-4 py-2">{u.user.age}</td>
                  <td className="px-4 py-2">{u.user.email}</td>
                  <td className="px-4 py-2">{u.user.phone}</td>
                  <td className="px-4 py-2">{u.user.auth?.username || "-"}</td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => viewActivity(u)}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      View Activity
                    </button>
                  </td>
                  <td className="px-4 py-2">
                    <button
                      onClick={() => navigate(`/admin-view-user/${u.user.id}`)}
                      className="bg-blue-500 text-white px-3 py-1 rounded"
                    >
                      View Profile
                    </button>
                  </td>
                </tr>
              ))
            ) : (
              <tr>
                <td colSpan={8} className="text-center py-4 text-gray-500">
                  No users found.
                </td>
              </tr>
            )}
          </tbody>
        </table>
      </div>

      {/* Activity Modal */}
      {activityModalOpen && selectedUser && (
        <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center z-50">
          <div className="bg-white p-6 rounded-xl max-w-2xl w-full relative">
            <h3 className="text-xl font-bold mb-4">📝 Activity: {selectedUser.user.name}</h3>

            {/* Liked Blogs */}
            <div className="mb-4">
              <h4 className="font-semibold text-blue-600 mb-2">❤️ Liked Blogs</h4>
              {selectedUser.activity.likedBlogs?.length ? (
                <ul className="list-disc list-inside space-y-1">
                  {selectedUser.activity.likedBlogs.map((blog) => (
                    <li
                      key={blog.blog.id}
                      className="text-blue-500 hover:underline cursor-pointer"
                      onClick={() => navigate(`/admin-view-single-blog/${blog.blog.id}`)}
                    >
                      {blog.blog.title}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No liked blogs.</p>
              )}
            </div>

            {/* Commented Blogs */}
            <div className="mb-4">
              <h4 className="font-semibold text-green-600 mb-2">💬 Commented Blogs</h4>
              {selectedUser.activity.commentedBlogs?.length ? (
                <ul className="list-disc list-inside space-y-1">
                  {selectedUser.activity.commentedBlogs.map((c) => (
                    <li key={c.blog.id}>
                      <span
                        className="font-semibold text-green-500 hover:underline cursor-pointer"
                        onClick={() => navigate(`/admin-view-single-blog/${c.blog.id}`)}
                      >
                        {c.blog.title}
                      </span>
                      : {c.comment}
                    </li>
                  ))}
                </ul>
              ) : (
                <p className="text-gray-500">No commented blogs.</p>
              )}
            </div>

            <button
              onClick={() => setActivityModalOpen(false)}
              className="absolute top-2 right-2 text-gray-500 hover:text-gray-800 font-bold"
            >
              ✖
            </button>
          </div>
        </div>
      )}
    </div>
  );
};

export default ManageUsers;
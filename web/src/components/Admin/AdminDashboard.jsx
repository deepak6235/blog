import React, { useEffect } from "react";
import { useNavigate } from "react-router-dom";

const AdminDashboard = () => {
  const navigate = useNavigate();

  const handleLogout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };


  useEffect(() => {

    const token = localStorage.getItem("token");
    if (!token) {
      alert('please login')
      navigate("/", { replace: true });
    }

  }, []);



  return (
    <div className="min-h-screen bg-gray-100 p-8">
      <h1 className="text-3xl font-bold text-gray-800 mb-8 text-center">
        Admin Dashboard
      </h1>

      <div className="grid grid-cols-1 md:grid-cols-3 gap-8">
        {/* Manage Blogs Tile */}
        <div
          className="bg-blue-500 hover:bg-blue-600 cursor-pointer rounded-xl shadow-lg p-8 flex flex-col items-center justify-center transition duration-300"
          onClick={() => navigate("/admin-view-blog")}
        >
          <svg
            className="w-16 h-16 mb-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M19 21H5a2 2 0 01-2-2V7a2 2 0 012-2h4l2 2h6a2 2 0 012 2v10a2 2 0 01-2 2z"
            />
          </svg>
          <h2 className="text-white text-2xl font-semibold">Manage Blogs</h2>
        </div>

        {/* Manage Users Tile */}
        <div
          className="bg-green-500 hover:bg-green-600 cursor-pointer rounded-xl shadow-lg p-8 flex flex-col items-center justify-center transition duration-300"
          onClick={() => navigate("/admin-manage-users")}
        >
          <svg
            className="w-16 h-16 mb-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M5.121 17.804A9 9 0 1116.95 6.878M12 12v.01"
            />
          </svg>
          <h2 className="text-white text-2xl font-semibold">Manage Users</h2>
        </div>

        {/* Logout Tile */}
        <div
          className="bg-red-500 hover:bg-red-600 cursor-pointer rounded-xl shadow-lg p-8 flex flex-col items-center justify-center transition duration-300"
          onClick={handleLogout}
        >
          <svg
            className="w-16 h-16 mb-4 text-white"
            fill="none"
            stroke="currentColor"
            viewBox="0 0 24 24"
            xmlns="http://www.w3.org/2000/svg"
          >
            <path
              strokeLinecap="round"
              strokeLinejoin="round"
              strokeWidth={2}
              d="M17 16l4-4m0 0l-4-4m4 4H7m6 4v1a2 2 0 01-2 2H5a2 2 0 01-2-2V7a2 2 0 012-2h6a2 2 0 012 2v1"
            />
          </svg>
          <h2 className="text-white text-2xl font-semibold">Logout</h2>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;

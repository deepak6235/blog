import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";

const AdminViewBlog = () => {
  const { id } = useParams(); // blog id from route
  const navigate = useNavigate();
  const token = localStorage.getItem("token");

  const [blog, setBlog] = useState(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    fetchBlog();
  }, [id]);

  const fetchBlog = async () => {
    try {
      const res = await axios.get(`http://localhost:3000/homeData/blog/${id}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      setBlog(res.data);
    } catch (err) {
      console.error("Error fetching blog:", err);
      alert("Failed to fetch blog data");
    } finally {
      setLoading(false);
    }
  };

  if (loading) return <p className="text-center mt-10">Loading blog...</p>;
  if (!blog) return <p className="text-center mt-10">Blog not found</p>;

  return (
    <div className="p-6 min-h-screen bg-gray-50">
      <button
        onClick={() => navigate(-1)}
        className="mb-4 px-4 py-2 bg-sky-500 text-white rounded"
      >
        ← Back
      </button>

      <div className="bg-white p-6 rounded-xl shadow-md">
        <h1 className="text-3xl font-bold mb-2">{blog.title}</h1>
        <p className="text-gray-600 mb-2">{blog.description}</p>
        <img
          src={blog.image ? `http://localhost:3000/uploads/${blog.image}` : ""}
          alt={blog.title}
          className="w-full h-64 object-cover rounded-lg mb-4"
        />

        <div className="flex gap-4 mb-4">
          <span>📂 Category: {blog.category}</span>
          <span>📌 Stage: {blog.stage}</span>
          <span>🕒 Created At: {new Date(blog.created_at).toLocaleString()}</span>
        </div>

        {/* Likes */}
        <div className="mb-4">
          <h3 className="font-semibold text-red-600 mb-2">
            ❤️ Likes ({blog.likeCount})
          </h3>
          {blog.likes?.length ? (
            <ul className="list-disc list-inside">
              {blog.likes.map((like) => (
                 <li
                 key={like.user.id}
                 className="text-blue-500 cursor-pointer hover:underline"
                 onClick={() => navigate(`/admin-view-user/${like.user.id}`)}
               >
                 {like.user.name} ({like.user.email})
               </li>
              ))}
            </ul>
          ) : (
            <p>No likes yet.</p>
          )}
        </div>

        {/* Comments */}
        <div className="mb-4">
          <h3 className="font-semibold text-blue-600 mb-2">
            💬 Comments ({blog.commentCount})
          </h3>
          {blog.comments?.length ? (
            <ul className="list-disc list-inside">
              {blog.comments.map((c) => (
               <li key={c.id}>
               <span
                 className="text-blue-500 cursor-pointer hover:underline"
                 onClick={() => navigate(`/admin-view-user/${c.user.id}`)}
               >
                 {c.user.name}
               </span>
               : {c.comment}
             </li>
              ))}
            </ul>
          ) : (
            <p>No comments yet.</p>
          )}
        </div>

        {/* Reviews */}
        <div className="mb-4">
          <h3 className="font-semibold text-purple-600 mb-2">
            ⭐ Reviews (Avg: {blog.avgRating?.toFixed(1) || 0} / 5)
          </h3>
          {blog.reviews?.length ? (
            <ul className="list-disc list-inside">
              {blog.reviews.map((r) => (
                <li key={r.id}>
                <span
                  className="text-blue-500 cursor-pointer hover:underline"
                  onClick={() => navigate(`/admin-view-user/${r.user.id}`)}
                >
                  {r.user.name}
                </span>{" "}
                - ⭐ {r.rating} - {r.review}
              </li>
              ))}
            </ul>
          ) : (
            <p>No reviews yet.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default AdminViewBlog;

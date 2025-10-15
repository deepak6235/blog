import React, { useEffect, useState, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const AdminHome = () => {
  const [blogs, setBlogs] = useState([]);
  const [filter, setFilter] = useState("all"); 
  const [category, setCategory] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState(""); 
  const [debouncedSearch, setDebouncedSearch] = useState("");

  const [selectedBlog, setSelectedBlog] = useState(null);
  const [likesModalOpen, setLikesModalOpen] = useState(false);
  const [commentsModalOpen, setCommentsModalOpen] = useState(false);
  const [reviewsModalOpen, setReviewsModalOpen] = useState(false);



  const navigate = useNavigate();
  const token = localStorage.getItem("token");
  const isInitialMount = useRef(true);
  const searchTimeout = useRef(null);

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 800);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [searchQuery]);

  useEffect(() => {
    if (!token) {
      alert("Please login");
      navigate("/", { replace: true });
      return;
    }

    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchAllData();
      return;
    }

    fetchAllData();
  }, [filter, category, fromDate, toDate, debouncedSearch]);

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      setDebouncedSearch(searchQuery);
    }
  };

  const Logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  const fetchAllData = async () => {
    try {
      let url = "http://localhost:3000/homeData/all/data";
      const params = new URLSearchParams();

      if (filter !== "all") params.append("stage", filter);
      if (category !== "all") params.append("category", category);
      if (fromDate && toDate) {
        params.append("fromDate", fromDate);
        params.append("toDate", toDate);
      }
      if (debouncedSearch.trim()) params.append("search", debouncedSearch.trim());

      if (params.toString()) url += `?${params.toString()}`;

      const res = await axios.get(url, { headers: { Authorization: `Bearer ${token}` } });
      setBlogs(res.data);
    } catch (err) {
      console.error("Error fetching admin data:", err);
    }
  };

  const viewLikes = (blog) => {
    setSelectedBlog(blog);
    setLikesModalOpen(true);
  };
  const viewComments = (blog) => {
    setSelectedBlog(blog);
    setCommentsModalOpen(true);
  };
  const viewReviews = (blog) => {
    setSelectedBlog(blog);
    setReviewsModalOpen(true);
  };

  return (
    <div className="min-h-screen p-6 bg-sky-50">
      <h2 className="text-3xl font-bold text-sky-600 mb-6">Manage Blogs</h2>

      {/* Filters + Search */}
      <div className="flex flex-col md:flex-row gap-4 mb-6 items-center flex-wrap">
  {/* Stage Filter */}
  <div className="flex flex-col">
    <label className="mb-1 font-medium text-gray-700">Stage:</label>
    <select
      value={filter}
      onChange={(e) => setFilter(e.target.value)}
      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <option value="all">All</option>
      <option value="draft">Draft</option>
      <option value="published">Published</option>
      <option value="deleted">Deleted</option>
      <option value="scheduled">Scheduled</option>
    </select>
  </div>

  {/* Category Filter */}
  <div className="flex flex-col">
    <label className="mb-1 font-medium text-gray-700">Category:</label>
    <select
      value={category}
      onChange={(e) => setCategory(e.target.value)}
      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
    >
      <option value="all">All</option>
      <option value="Technology">Technology</option>
      <option value="Business">Business</option>
      <option value="Health">Health</option>
      <option value="Entertainment">Entertainment</option>
      <option value="Lifestyle">Lifestyle</option>
    </select>
  </div>

  {/* Date Range */}
  <div className="flex flex-col">
    <label className="mb-1 font-medium text-gray-700">Date Range:</label>
    <div className="flex items-center gap-2">
      <input
        type="date"
        value={fromDate}
        onChange={(e) => setFromDate(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
      <span className="text-gray-500">to</span>
      <input
        type="date"
        value={toDate}
        onChange={(e) => setToDate(e.target.value)}
        className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
      />
    </div>
  </div>

  {/* Search */}
  <div className="flex flex-col">
    <label className="mb-1 font-medium text-gray-700">Search:</label>
    <input
      type="text"
      placeholder="Search blogs"
      value={searchQuery}
      onChange={(e) => setSearchQuery(e.target.value)}
      onKeyPress={handleSearchKeyPress}
      className="border border-gray-300 rounded-lg px-3 py-2 focus:outline-none focus:ring-2 focus:ring-blue-400"
    />
  </div>

  {/* Buttons */}
  <div className="flex gap-2 flex-wrap mt-2 md:mt-0">
    <button
      onClick={() => navigate("/admin-add-blog")}
      className="bg-blue-500 text-white px-4 py-2 rounded-lg hover:bg-blue-600 transition"
    >
      ➕ Add New Blog
    </button>
    <button
      onClick={Logout}
      className="bg-red-500 text-white px-4 py-2 rounded-lg hover:bg-red-600 transition"
    >
      Logout
    </button>
  </div>
</div>


      {/* Blogs Grid */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
        {blogs.length > 0 ? (
          blogs.map((blog) => (
            <div key={blog.id} className="bg-white shadow-md rounded-2xl overflow-hidden">
              <img
                src={blog.image ? `http://localhost:3000/uploads/${blog.image}` : ""}
                alt={blog.title}
                className="w-full h-48 object-cover"
              />
              <div className="p-4">
                <h3 className="font-bold text-xl mb-2">{blog.title}</h3>
                <p>{blog.description}</p>

                {/* Stats from single API */}
                <div className="flex justify-between mt-2">
                  <span style={{ cursor: "pointer", color: "red" }} onClick={() => viewLikes(blog)}>
                    ❤️ {blog.likeCount || 0} Likes
                  </span>
                  <span style={{ cursor: "pointer", color: "blue" }} onClick={() => viewComments(blog)}>
                    💬 {blog.commentCount || 0} Comments
                  </span>
                  <span style={{ cursor: "pointer", color: "purple" }} onClick={() => viewReviews(blog)}>
                  ⭐ {blog.avgRating?.toFixed(1) || 0} / 5 Reviews
                  {/* ⭐ {(Number(blog.avgRating) || 0).toFixed(1)} / 5 */}

                  </span>
                </div>

                <div className="mt-2">
                  <span>📂 {blog.category}</span> |{" "}
                  <span>🕒 {new Date(blog.created_at).toLocaleString("en-IN")}</span> |{" "}
                  <span>📌 {blog.stage}</span>
                </div>

                {/* Update/Delete buttons */}
                <div className="flex gap-2 mt-2">
                  <button
                    onClick={() => navigate(`/admin-update-blog/${blog.id}`)}
                    className="bg-sky-500 text-white px-2 py-1 rounded"
                  >
                    ✏️ Update
                  </button>
                  <button
                    onClick={async () => {
                      if (window.confirm("Confirm delete?")) {
                        try {
                          await axios.patch(`http://localhost:3000/homeData/blog/${blog.id}`, {}, { headers: { Authorization: `Bearer ${token}` } });
                          setBlogs(blogs.filter((b) => b.id !== blog.id));
                        } catch (err) {
                          console.error("Error deleting blog:", err);
                        }
                      }
                    }}
                    className="bg-red-500 text-white px-2 py-1 rounded"
                  >
                    🗑 Delete
                  </button>
                </div>
              </div>
            </div>
          ))
        ) : (
          <p className="text-center col-span-3 text-gray-500">No blogs found.</p>
        )}
      </div>


{/* ❤️ Likes Modal */}
{likesModalOpen && selectedBlog && (
  <div className="modal-overlay">
    <div className="modal-content likes-modal">
      <h3 className="modal-title">❤️ Likes</h3>

      {selectedBlog.likes && selectedBlog.likes.length > 0 ? (
        <ul className="likes-list">
          {selectedBlog.likes.map((like) => (
            <li key={like.user.id} className="like-item">
              <div
                className="like-user"
                onClick={() => navigate(`/admin-view-user/${like.user.id}`)}
              >
                <div className="avatar">
                  {like.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="like-username">{like.user.name}</span>
                  <p className="like-email">{like.user.email}</p>
                </div>
              </div>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-likes">No likes yet.</p>
      )}

      <button className="close-btn" onClick={() => setLikesModalOpen(false)}>
        Close
      </button>
    </div>
  </div>
)}


{reviewsModalOpen && selectedBlog && (
  <div className="modal-overlay">
    <div className="modal-content reviews-modal">
      <h3 className="modal-title">
        Reviews (Avg: {selectedBlog.avgRating?.toFixed(1) || 0} / 5)
      </h3>

      {selectedBlog.reviews && selectedBlog.reviews.length > 0 ? (
        <ul className="reviews-list space-y-4">
          {selectedBlog.reviews.map((review) => (
            <li key={review.id} className="review-item border-b pb-3">
              {/* User info and rating */}
              <div className="flex items-center justify-between mb-2">
                <div
                  className="review-user flex items-center cursor-pointer"
                  onClick={() => navigate(`/admin-view-user/${review.user.id}`)}
                >
                  <div className="avatar w-10 h-10 rounded-full bg-gray-400 flex items-center justify-center text-white font-bold mr-3">
                    {review.user.name.charAt(0).toUpperCase()}
                  </div>
                  <div className="flex flex-col">
                    <span className="review-username font-semibold">
                      {review.user.name}
                    </span>
                    <span className="review-date text-gray-500 text-sm">
                      {new Date(review.reviewed_at).toLocaleString("en-IN")}
                    </span>
                  </div>
                </div>

                <div className="review-rating text-purple-600 font-semibold">
                  ⭐ {review.rating} / 5
                </div>
              </div>

              {/* Review text */}
              <p className="review-text text-gray-700 ml-[3.5rem]">{review.review}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-reviews text-gray-500">No reviews yet.</p>
      )}

      <button
        className="close-btn mt-4"
        onClick={() => setReviewsModalOpen(false)}
      >
        Close
      </button>
    </div>
  </div>
)}





{/* 💬 Comments Modal */}
{commentsModalOpen && selectedBlog && (
  <div className="modal-overlay">
    <div className="modal-content comments-modal">
      <h3 className="modal-title">💬 Comments</h3>

      {selectedBlog.comments && selectedBlog.comments.length > 0 ? (
        <ul className="comment-list">
          {selectedBlog.comments.map((comment) => (
            <li key={comment.id} className="comment-item">
              <div
                className="comment-header"
                onClick={() => navigate(`/admin-view-user/${comment.user.id}`)}
              >
                <div className="avatar">
                  {comment.user.name.charAt(0).toUpperCase()}
                </div>
                <div>
                  <span className="comment-username">{comment.user.name}</span>
                  <span className="comment-date">
                    {new Date(comment.commented_at).toLocaleString("en-IN")}
                  </span>
                </div>
              </div>
              <p className="comment-text">{comment.comment}</p>
            </li>
          ))}
        </ul>
      ) : (
        <p className="no-comments">No comments yet.</p>
      )}

      <button className="close-btn" onClick={() => setCommentsModalOpen(false)}>
        Close
      </button>
    </div>
  </div>
)}
    </div>
  );
};

export default AdminHome;
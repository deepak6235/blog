import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Home.css";

const Home = () => {
  const [profile, setProfile] = useState({ name: "", email: "" });
  const [blogs, setBlogs] = useState([]);
  const [filteredBlogs, setFilteredBlogs] = useState([]);
  const [categoryFilter, setCategoryFilter] = useState("all");
  const [fromDate, setFromDate] = useState("");
  const [toDate, setToDate] = useState("");
  const [searchQuery, setSearchQuery] = useState("");
  const [debouncedSearch, setDebouncedSearch] = useState("");
  const [loading, setLoading] = useState(true);
  
  const navigate = useNavigate();
  const isInitialMount = useRef(true);
  const searchTimeout = useRef(null);

  const getAuthConfig = () => ({
    headers: { Authorization: `Bearer ${localStorage.getItem("token")}` },
  });

  const fetchHomeData = async (isInitial = false) => {
    if (isInitial) {
      setLoading(true);
    }
    
    try {
      const token = localStorage.getItem("token");
      if (!token) {
        alert("Please login");
        navigate("/");
        return;
      }
  
      const params = new URLSearchParams();
      if (categoryFilter && categoryFilter !== "all")
        params.append("category", categoryFilter);
      if (fromDate && toDate) {
        params.append("fromDate", fromDate);
        params.append("toDate", toDate);
      }
      if (debouncedSearch.trim()) {
        params.append("search", debouncedSearch.trim());
      }
  
      const res = await axios.get(`http://localhost:3000/homeData?${params.toString()}`, {
        headers: {
          Authorization: `Bearer ${token}`,
          "Cache-Control": "no-cache",
        },
      });
  
      console.log("Response:", res.data);
  
      setProfile(res.data.profile);
      setBlogs(res.data.blogs);
      setFilteredBlogs(res.data.blogs);
      
      if (loading) {
        setLoading(false);
      }
    } catch (err) {
      console.error("Error fetching home data:", err);
      if (loading) {
        setLoading(false);
      }
    }
  };

  useEffect(() => {
    if (searchTimeout.current) {
      clearTimeout(searchTimeout.current);
    }

    searchTimeout.current = setTimeout(() => {
      setDebouncedSearch(searchQuery);
    }, 2000);

    return () => {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
    };
  }, [searchQuery]);

  useEffect(() => {
    if (isInitialMount.current) {
      isInitialMount.current = false;
      fetchHomeData(true); 
      return;
    }

    fetchHomeData(false); 
  }, [categoryFilter, fromDate, toDate, debouncedSearch]);

  const handleSearchKeyPress = (e) => {
    if (e.key === "Enter") {
      if (searchTimeout.current) {
        clearTimeout(searchTimeout.current);
      }
      setDebouncedSearch(searchQuery);
    }
  };

  useEffect(() => {
    let updatedBlogs = [...blogs];

    if (categoryFilter !== "all") {
      updatedBlogs = updatedBlogs.filter(
        b => b.category?.toLowerCase() === categoryFilter.toLowerCase()
      );
    }

    if (fromDate && toDate) {
      updatedBlogs = updatedBlogs.filter(b => {
        const blogDate = new Date(b.created_at);
        return blogDate >= new Date(fromDate) && blogDate <= new Date(toDate);
      });
    }

    setFilteredBlogs(updatedBlogs);
  }, [blogs, categoryFilter, fromDate, toDate]);

  const toggleLike = async blogId => {
    try {
      const res = await axios.post(
        `http://localhost:3000/like/toggle/${blogId}`,
        {},
        getAuthConfig()
      );

      const liked = res.data.liked;

      setBlogs(prev =>
        prev.map(blog =>
          blog.id === blogId
            ? {
                ...blog,
                likeCount: liked ? blog.likeCount + 1 : Math.max(blog.likeCount - 1, 0),
                userLiked: liked,
              }
            : blog
        )
      );
    } catch (err) {
      console.error("Error toggling like:", err);
    }
  };

  const Logout = () => {
    localStorage.removeItem("token");
    navigate("/");
  };

  if (loading) return <p className="text-center mt-10 text-lg">Loading...</p>;

  return (
    <div className="min-h-screen bg-sky-50 p-6">
      <div className="max-w-8xl mx-auto">
        {/* Profile + Buttons */}
        <div className="flex justify-between items-center mb-6">
          <h2 className="text-3xl font-bold text-sky-600">
            Welcome, {profile.name || "User"}!
          </h2>
          <div className="flex gap-2">
            <button
              onClick={() => navigate("/user-profile")}
              className="bg-sky-500 hover:bg-sky-600 text-white py-2 px-4 rounded-xl font-semibold"
            >
              View / Update Profile
            </button>
            <button
              onClick={Logout}
              className="bg-red-500 hover:bg-sky-600 text-white py-2 px-4 rounded-xl font-semibold"
            >
              Logout
            </button>
          </div>
        </div>

        {/* Filters */}
        <div className="bg-white p-4 rounded-2xl shadow-md flex flex-col md:flex-row md:items-center md:justify-between gap-4 mb-6">
          <div className="flex items-center gap-2">
            <span className="font-semibold">Category:</span>
            <select
              value={categoryFilter}
              onChange={e => setCategoryFilter(e.target.value)}
              className="p-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
            >
              <option value="all">All</option>
              <option value="technology">Technology</option>
              <option value="business">Business</option>
              <option value="health">Health</option>
              <option value="entertainment">Entertainment</option>
              <option value="lifestyle">Lifestyle</option>
            </select>
          </div>

          <div className="flex-1 flex justify-center">
            <input
              type="text"
              placeholder="Search blogs"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              onKeyPress={handleSearchKeyPress}
              className="border rounded px-2 py-1 w-full md:w-2/3"
            />
          </div>

          <div className="flex items-center gap-2">
            <span className="font-semibold">Date Range:</span>
            <input
              type="date"
              value={fromDate}
              onChange={e => setFromDate(e.target.value)}
              className="p-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
            <span>-</span>
            <input
              type="date"
              value={toDate}
              onChange={e => setToDate(e.target.value)}
              className="p-2 border rounded-xl focus:outline-none focus:ring-2 focus:ring-sky-400"
            />
          </div>
        </div>

        {/* Blog Cards */}
        <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
          {filteredBlogs.length > 0 ? (
            filteredBlogs.map(blog => (
              <div key={blog.id} className="bg-white rounded-2xl shadow-md overflow-hidden hover:scale-[1.02] transition">
                <img
                  src={blog.image ? `http://localhost:3000/uploads/${blog.image}` : ""}
                  alt={blog.title}
                  className="w-full h-48 object-cover"
                />
                <div className="p-4">
                  <h3 className="text-xl font-bold mb-2">{blog.title}</h3>
                  <p className="text-gray-600 mb-2">{blog.description.slice(0, 100)}...</p>
                  <div className="flex justify-between text-sm text-gray-500 mb-2">
                    <span>📂 {blog.category}</span>
                    <span>🕒 {new Date(blog.created_at).toLocaleDateString()}</span>
                  </div>
                  <div className="flex items-center justify-between mb-2">
                    <button
                      onClick={() => toggleLike(blog.id)}
                      className={`like-btn ${blog.userLiked ? "liked" : ""}`}
                    >
                      {blog.userLiked ? "❤️" : "🤍"} {blog.likeCount || 0}
                    </button>
                    <span>⭐ {blog.avgRating?.toFixed(1) || 0} / 5</span>
                    <span>💬 {blog.commentCount || 0}</span>
                  </div>
                  <button
                    onClick={() => navigate(`/blog-details/${blog.id}`)}
                    className="bg-sky-500 hover:bg-sky-600 text-white py-2 px-4 rounded-xl font-semibold w-full"
                  >
                    Read More
                  </button>
                </div>
              </div>
            ))
          ) : (
            <p className="text-center col-span-3 text-gray-500">No blogs found.</p>
          )}
        </div>
      </div>
    </div>
  );
};

export default Home;
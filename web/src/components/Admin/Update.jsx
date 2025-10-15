import React, { useEffect, useState } from "react";
import { useParams, useNavigate } from "react-router-dom";
import axios from "axios";
import "./Add.css"; 

const Update = () => {
  const { id } = useParams();
  const navigate = useNavigate();

  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    image: null,
    stage: "draft",
    scheduled_at: "",
  });

  const [currentImage, setCurrentImage] = useState("");


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert('please login')
      navigate("/", { replace: true });
    }


    const fetchBlog = async () => {
      try {
        const res = await axios.get(`http://localhost:3000/homeData/viewupdate/${id}`);
        const blog = res.data;
        setFormData({
          title: blog.title,
          description: blog.description,
          category: blog.category,
          image: null,
          stage: blog.stage,
          scheduled_at: blog.scheduled_at
            ? new Date(
                new Date(blog.scheduled_at).getTime() -
                  new Date().getTimezoneOffset() * 60000
              )
                .toISOString()
                .slice(0, 16)
            : "",

          created_at: blog.created_at
              ? new Date(
                  new Date(blog.created_at).getTime() -
                    new Date().getTimezoneOffset() * 60000
                )
                  .toISOString()
                  .slice(0, 16)
              : "",


        });
        
        setCurrentImage(blog.image);
        
      } catch (err) {
        console.error(err);
      }
    };
    fetchBlog();
  }, [id]);

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };

    const handleSubmit = async (e) => {
      e.preventDefault();
    
      try {
        const data = new FormData();
        data.append("title", formData.title);
        data.append("description", formData.description);
        data.append("category", formData.category);
        if (formData.image) data.append("image", formData.image);
        data.append("stage", formData.stage);
        if (formData.created_at) data.append("created_at", formData.created_at);
        if (formData.scheduled_at) data.append("scheduled_at", formData.scheduled_at);
    
  
        console.log("Updating blog with ID:", id);
        for (let [key, value] of data.entries()) {
          console.log(key, value);
        }
        
    

        const res = await axios.patch(`http://localhost:3000/homeData/update/${id}`, data, {
          headers: { "Content-Type": "multipart/form-data" },
        });
    

        if (res.status === 200 && res.data) {
          console.log(res.status)
          alert("Blog updated successfully!");
          navigate("/admin-view-blog");
        } else {
          alert("Update failed! Please try again.");
        }
      } catch (err) {
        console.error("Error updating blog:", err);
        alert("Something went wrong while updating.");
      }
    };
  

  return (
    <div className="addpost-container">
      <div className="addpost-card">
        <h2 className="addpost-title">✏️ Update Blog</h2>
        <form onSubmit={handleSubmit}>
          <table className="addpost-table">
            <tbody>
              <tr>
                <td><label>Title</label></td>
                <td>
                  <input
                    type="text"
                    name="title"
                    value={formData.title}
                    onChange={handleChange}
                    required
                  />
                </td>
              </tr>
              <tr>
                <td><label>Description</label></td>
                <td>
                  <textarea
                    name="description"
                    value={formData.description}
                    onChange={handleChange}
                    required
                    rows="4"
                  ></textarea>
                </td>
              </tr>
              <tr>
                <td><label>Category</label></td>
                <td>
                <select
                    name="category"
                    value={formData.category}
                    onChange={handleChange}
                  >
                    <option value="technology">Technology</option>
                    <option value="business">Business</option>
                    <option value="health">Published</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </td>
              </tr>
              <tr>
                <td><label>Current Image</label></td>
                <td>
                  {currentImage ? (
                    <img
                      src={`http://localhost:3000/uploads/${currentImage}`}
                      alt="current"
                      style={{ width: "150px", borderRadius: "6px" }}
                    />
                  ) : (
                    "No image"
                  )}
                </td>
              </tr>
              <tr>
                <td><label>Upload New Image</label></td>
                <td>
                  <input
                    type="file"
                    name="image"
                    accept="image/*"
                    onChange={handleChange}
                  />
                </td>
              </tr>
              <tr>
                <td><label>Stage</label></td>
                <td>
                  <select
                    name="stage"
                    value={formData.stage}
                    onChange={handleChange}
                  >
                    <option value="draft">Draft</option>
                    <option value="published">Published</option>
                    <option value="scheduled">Scheduled</option>
                    <option value="deleted">Deleted</option>
                  </select>
                </td>
              </tr>
              <tr>
                <td><label>Scheduled At</label></td>
                <td>
                  <input
                    type="datetime-local"
                    name="scheduled_at"
                    value={formData.scheduled_at}
                    onChange={handleChange}
                  />
                </td>
              </tr>
              <tr>
                <td colSpan="2" className="submit-cell">
                  <button type="submit">💾 Update Blog</button>
                </td>
              </tr>
            </tbody>
          </table>
        </form>
      </div>
    </div>
  );
};

export default Update;

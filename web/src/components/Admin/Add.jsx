import React, { useEffect, useState } from "react";
import axios from "axios";
import "./Add.css";
import { Navigate, useNavigate } from "react-router-dom";

const Add = () => {


  useEffect(() => {
    const token = localStorage.getItem("token");
    if (!token) {
      alert('please login')
      navigate("/login", { replace: true }); 
    }
  }, []);
  


  const [formData, setFormData] = useState({
    title: "",
    description: "",
    category: "",
    image: null,
    stage: "draft",
    scheduled_at: "",
  });

  const handleChange = (e) => {
    const { name, value, files } = e.target;
    if (files) {
      setFormData({ ...formData, [name]: files[0] });
    } else {
      setFormData({ ...formData, [name]: value });
    }
  };




const navigate = useNavigate()

const handleSubmit = async (e) => {
  e.preventDefault();
  try {
    const form = new FormData();
    form.append("title", formData.title);
    form.append("description", formData.description);
    form.append("category", formData.category);
    form.append("stage", formData.stage);
    form.append("scheduled_at", formData.scheduled_at || new Date().toISOString());
    if (formData.image) {
      form.append("image", formData.image);
    }


    console.log("FormData going to backend:");
    for (let pair of form.entries()) {
      if (pair[1] instanceof File) {
        console.log(pair[0], pair[1].name, pair[1].size + " bytes");
      } else {
        console.log(pair[0], pair[1]);
      }
    }
    
console.log('aclklnkdjnkjvnkjdnk')
    await axios.post("http://localhost:3000/homeData", form, {
      headers: {
        "Content-Type": "multipart/form-data",
      },
    });

    alert("Post added successfully!");
    navigate('/admin-view-blog')
    
    setFormData({
      title: "",
      description: "",
      category: "",
      image: null,
      stage: "draft",
      scheduled_at: "",
    });
  } catch (err) {
    console.error("Error adding post:", err);
    alert("Error adding post");
  }
};





  return (
    <div className="addpost-container">
      <div className="addpost-card">
        <h2 className="addpost-title">Add New Post</h2>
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
                    placeholder="Enter post title"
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
                    placeholder="Enter description..."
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
                    <option value="health">Health</option>
                    <option value="entertainment">Entertainment</option>
                    <option value="lifestyle">Lifestyle</option>
                  </select>
                </td>
              </tr>

              <tr>
                <td><label>Upload Image</label></td>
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
                  <button type="submit">📤 Publish Post</button>
                </td>
              </tr>
            </tbody>
          </table>
        </form>
      </div>
    </div>
  );
};

export default Add;

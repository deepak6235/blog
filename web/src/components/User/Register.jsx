import React, { useState } from "react";
import { Eye, EyeOff, UserPlus } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const countryCodes = [
  { code: "+91", name: "India" },
  { code: "+1", name: "USA" },
  { code: "+44", name: "UK" },
];

const Register = () => {
  const [showPassword, setShowPassword] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    phone: "",
    countryCode: "+91",
    age: "",
    username: "",
    password: "",
  });
  const [errors, setErrors] = useState({});
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState("");
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const validateForm = () => {
    const newErrors = {};

    if (!form.name.trim()) newErrors.name = "Name is required";

    if (!form.email.trim()) newErrors.email = "Email is required";
    else if (!form.email.endsWith("@gmail.com"))
      newErrors.email = "Email must be a valid @gmail.com address";

    if (!form.phone.trim()) newErrors.phone = "Phone is required";
    else if (!/^\d{6,15}$/.test(form.phone))
      newErrors.phone = "Phone number must be 6-15 digits";

    if (!form.age) newErrors.age = "Age is required";
    else if (Number(form.age) <= 0) newErrors.age = "Age must be greater than 0";

    if (!form.username.trim()) newErrors.username = "Username is required";

    const passwordRegex = /^(?=.*[a-z])(?=.*[A-Z]).{6,}$/;
    if (!form.password.trim()) newErrors.password = "Password is required";
    else if (!passwordRegex.test(form.password))
      newErrors.password =
        "Password must be at least 6 characters and include 1 uppercase and 1 lowercase letter";

    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");
    if (!validateForm()) return;

    setLoading(true);
    try {
      const res = await axios.post("http://localhost:3000/user/register", {
        name: form.name,
        email: form.email,
        phone: form.countryCode + form.phone,
        age: Number(form.age),
        username: form.username,
        password: form.password,
      });

      setMessage("Registration successful!");
      setForm({
        name: "",
        email: "",
        phone: "",
        countryCode: "+91",
        age: "",
        username: "",
        password: "",
      });
      setErrors({});
      navigate("/");
    } catch (err) {
      console.error(err);
      setMessage(err.response?.data?.message || "Registration failed!");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-white to-sky-100 p-4">
      <div className="bg-white border border-sky-100 shadow-2xl rounded-3xl p-10 w-full max-w-lg transition-transform hover:scale-[1.02] duration-300 ease-in-out">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-sky-600 tracking-tight">
            Create Account
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Join Blogify and start sharing your stories 📖
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleSubmit}>
          {/* Name */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Name</label>
            <input
              type="text"
              name="name"
              value={form.name}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-xl ${
                errors.name ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your name"
            />
            {errors.name && <p className="text-red-500 text-sm mt-1">{errors.name}</p>}
          </div>

          {/* Email */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Email</label>
            <input
              type="email"
              name="email"
              value={form.email}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-xl ${
                errors.email ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your email"
            />
            {errors.email && <p className="text-red-500 text-sm mt-1">{errors.email}</p>}
          </div>

          {/* Phone with country code */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Phone</label>
            <div className="flex gap-2">
              <select
                name="countryCode"
                value={form.countryCode}
                onChange={handleChange}
                className="px-3 py-2 border rounded-xl"
              >
                {countryCodes.map((c) => (
                  <option key={c.code} value={c.code}>
                    {c.name} ({c.code})
                  </option>
                ))}
              </select>
              <input
                type="text"
                name="phone"
                value={form.phone}
                onChange={handleChange}
                className={`flex-1 px-4 py-2.5 border rounded-xl ${
                  errors.phone ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Phone number"
              />
            </div>
            {errors.phone && <p className="text-red-500 text-sm mt-1">{errors.phone}</p>}
          </div>

          {/* Age */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Age</label>
            <input
              type="number"
              name="age"
              value={form.age}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-xl ${
                errors.age ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter your age"
            />
            {errors.age && <p className="text-red-500 text-sm mt-1">{errors.age}</p>}
          </div>

          {/* Username */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Username</label>
            <input
              type="text"
              name="username"
              value={form.username}
              onChange={handleChange}
              className={`w-full px-4 py-2.5 border rounded-xl ${
                errors.username ? "border-red-500" : "border-gray-300"
              }`}
              placeholder="Enter a username"
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username}</p>
            )}
          </div>

          {/* Password */}
          <div>
            <label className="block text-gray-700 font-semibold mb-2">Password</label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                name="password"
                value={form.password}
                onChange={handleChange}
                className={`w-full px-4 py-2.5 border rounded-xl ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
                placeholder="Create a password"
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-500 hover:text-sky-500 transition"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {/* Submit Button */}
          <button
            type="submit"
            disabled={loading}
            className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 transition text-white font-semibold py-2.5 rounded-xl shadow-md"
          >
            <UserPlus size={18} /> {loading ? "Registering..." : "Register"}
          </button>

          {message && <p className="text-center mt-2 text-sm text-red-500">{message}</p>}
        </form>

        {/* Login Link */}
        <p className="text-center text-gray-600 text-sm mt-8">
          Already have an account?{" "}
          <a href="/" className="text-sky-600 hover:underline font-semibold">
            Login
          </a>
        </p>
      </div>
    </div>
  );
};

export default Register;

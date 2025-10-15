import React, { useEffect, useState } from "react";
import { Eye, EyeOff, LogIn } from "lucide-react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const Login = () => {
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState({ username: "", password: "" });
  const [serverError, setServerError] = useState("");

  const navigate = useNavigate();
  const port = window.location.hostname;

  useEffect(() => {
    localStorage.removeItem("token");
  }, []);

  const validateForm = () => {
    const newErrors = { username: "", password: "" };
    let isValid = true;
  
    const trimmedUsername = username.trim();
    const trimmedPassword = password.trim();
  
    if (!trimmedUsername) {
      newErrors.username = "Username or email is required";
      isValid = false;
    } else if (
      trimmedUsername.includes("@") &&
      !/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(trimmedUsername)
    ) {
      newErrors.username = "Please enter a valid email address";
      isValid = false;
    }
  
    const passwordRegex = /^(?=.*[A-Z])(?=.*[a-z]).{6,}$/;
    if (!trimmedPassword) {
      newErrors.password = "Password is required";
      isValid = false;
    } else if (!passwordRegex.test(trimmedPassword)) {
      newErrors.password =
        "Password must be at least 6 characters and include at least 1 uppercase and 1 lowercase letter";
      isValid = false;
    }
  
    setErrors(newErrors);
    return isValid;
  };
  

  const handleLogin = async (e) => {
    e.preventDefault();
    setServerError("");

    if (!validateForm()) return;

    try {
      const res = await axios.post(`http://${port}:3000/auth/login`, {
        username: username.trim(),
        password: password.trim(),
      });

      if (res.data.token) {
        localStorage.setItem("token", res.data.token);
        localStorage.setItem("role", res.data.role);
        localStorage.setItem("username", res.data.username);
        localStorage.setItem("id", res.data.id);

        alert("Login successful!");

        if (res.data.role === "admin") navigate("/admin-dash");
        else navigate("/user-dash");
      }
    } catch (err) {
      console.error(err);
      setServerError(
        err.response?.data?.message || "Invalid username or password"
      );
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gradient-to-br from-sky-50 via-white to-sky-100 p-4">
      <div className="bg-white border border-sky-100 shadow-2xl rounded-3xl p-10 w-full max-w-md">
        <div className="text-center mb-10">
          <h1 className="text-4xl font-extrabold text-sky-600 tracking-tight">
            Blog App
          </h1>
          <p className="text-gray-500 mt-2 text-sm">
            Welcome back! Please login to continue ✍️
          </p>
        </div>

        <form className="space-y-6" onSubmit={handleLogin}>
          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Username or Email
            </label>
            <input
              type="text"
              placeholder="Enter your username or email"
              value={username}
              onChange={(e) => setUsername(e.target.value)}
              className={`w-full px-4 py-2.5 border rounded-xl ${
                errors.username ? "border-red-500" : "border-gray-300"
              }`}
            />
            {errors.username && (
              <p className="text-red-500 text-sm mt-1">{errors.username}</p>
            )}
          </div>

          <div>
            <label className="block text-gray-700 font-semibold mb-2">
              Password
            </label>
            <div className="relative">
              <input
                type={showPassword ? "text" : "password"}
                placeholder="Enter your password"
                value={password}
                onChange={(e) => setPassword(e.target.value)}
                className={`w-full px-4 py-2.5 border rounded-xl ${
                  errors.password ? "border-red-500" : "border-gray-300"
                }`}
              />
              <button
                type="button"
                onClick={() => setShowPassword(!showPassword)}
                className="absolute right-3 top-2.5 text-gray-500"
              >
                {showPassword ? <EyeOff size={20} /> : <Eye size={20} />}
              </button>
            </div>
            {errors.password && (
              <p className="text-red-500 text-sm mt-1">{errors.password}</p>
            )}
          </div>

          {serverError && (
            <p className="text-red-600 text-center text-sm">{serverError}</p>
          )}

          <button
            type="submit"
            className="w-full flex items-center justify-center gap-2 bg-sky-500 hover:bg-sky-600 text-white font-semibold py-2.5 rounded-xl transition-all"
          >
            <LogIn size={18} /> Login
          </button>
        </form>

        <p className="text-center text-gray-600 text-sm mt-8">
          Don’t have an account?{" "}
          <a
            href="/register"
            className="text-sky-600 hover:underline font-semibold"
          >
            Register
          </a>
        </p>
        <p className="text-center text-gray-600 text-sm mt-3">
          Forgot Password?{" "}
          <a
            href="/forget-password"
            className="text-sky-600 hover:underline font-semibold"
          >
            Reset
          </a>
        </p>
      </div>
    </div>
  );
};

export default Login;


import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";

const ForgotPassword = () => {
  const [step, setStep] = useState(1); 
  const [email, setEmail] = useState("");
  const [code, setCode] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [timer, setTimer] = useState(0);
  const navigate = useNavigate();

  useEffect(() => {
    if (timer > 0) {
      const countdown = setInterval(() => setTimer((t) => t - 1), 1000);
      return () => clearInterval(countdown);
    }
  }, [timer]);

  const handleForgotPassword = async () => {
    if (!email) return alert("Enter your email!");

    setLoading(true);
    try {
      let payload = { email };

      if (step === 2) payload.code = Number(code);
      if (step === 3) payload = { email, code: Number(code), newPassword };

      const res = await axios.post("http://localhost:3000/auth/forgot-password", payload);

      setMessage(res.data.message);

      if (step === 1) {
        setStep(2);
        setTimer(60);
      } else if (step === 2) {
        setStep(3);
      } else if (step === 3) {
        alert(res.data.message + " Please login again.");
        setStep(1);
        setEmail("");
        setCode("");
        setNewPassword("");
        navigate("/");
      }
    } catch (err) {
      console.error(err);
      alert(err.response?.data?.message || "Error occurred");
    } finally {
      setLoading(false);
    }
  };

  const passwordValid = (pw) => /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[\W_]).{6,}$/.test(pw);

  return (
    <div className="min-h-screen flex items-center justify-center bg-sky-50">
      <div className="bg-white p-8 rounded-xl shadow-lg w-96">
        <h1 className="text-2xl font-bold text-center text-sky-600 mb-6">Forgot Password</h1>

        {/* STEP 1: Send Code */}
        {step === 1 && (
          <>
            <input
              type="email"
              placeholder="Enter your email"
              className="w-full border p-2 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
            />
            <button
              onClick={handleForgotPassword}
              className={`w-full py-2 rounded-xl font-semibold text-white ${
                loading ? "bg-gray-400 cursor-not-allowed" : "bg-sky-500 hover:bg-sky-600"
              }`}
              disabled={loading}
            >
              {loading ? "Sending..." : "Send Code"}
            </button>
          </>
        )}

        {/* STEP 2: Verify Code */}
        {step === 2 && (
          <>
            <p className="text-green-600 mb-4">{message}</p>
            <input
              type="text"
              placeholder="Enter code"
              className="w-full border p-2 rounded-xl mb-4 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={code}
              onChange={(e) => setCode(e.target.value)}
            />
            <button
              onClick={handleForgotPassword}
              className="w-full bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-xl font-semibold mb-2"
            >
              Verify Code
            </button>

            {timer > 0 ? (
              <p className="text-sm text-gray-500 text-center">
                You can resend the code in <b>{timer}</b> seconds
              </p>
            ) : (
              <button
                onClick={() => handleForgotPassword()}
                className="w-full bg-gray-300 hover:bg-gray-400 text-black py-2 rounded-xl font-semibold"
              >
                Resend Code
              </button>
            )}
          </>
        )}

        {/* STEP 3: Reset Password */}
        {step === 3 && (
          <>
            <p className="text-green-600 mb-4">{message}</p>
            <input
              type="password"
              placeholder="Enter new password"
              className="w-full border p-2 rounded-xl mb-2 focus:outline-none focus:ring-2 focus:ring-sky-400"
              value={newPassword}
              onChange={(e) => setNewPassword(e.target.value)}
            />
            {!passwordValid(newPassword) && newPassword.length > 0 && (
              <p className="text-red-500 text-sm mb-2">
                Password must be at least 6 chars, with 1 uppercase, 1 lowercase, 1 number, 1 special char.
              </p>
            )}
            <button
              onClick={handleForgotPassword}
              className="w-full bg-sky-500 hover:bg-sky-600 text-white py-2 rounded-xl font-semibold"
              disabled={!passwordValid(newPassword)}
            >
              Reset Password
            </button>
          </>
        )}
      </div>
    </div>
  );
};

export default ForgotPassword;

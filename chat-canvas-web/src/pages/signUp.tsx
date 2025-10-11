import React, { useState, ChangeEvent, FormEvent } from "react";
import axios from "axios";
import { ToastContainer, toast } from "react-toastify";
import { useNavigate } from "react-router-dom";
import "react-toastify/dist/ReactToastify.css";
import { API_ENDPOINTS } from "../lib/config";

interface UserInfo {
  userName: string;
  firstName: string;
  lastName: string;
  emailId: string;
  password: string;
  confirm_password: string;
  gender: string;
  mobile: string;
  profilePic: string;
}

const SignUp: React.FC = () => {
  const navigate = useNavigate();
  const apiUrl = API_ENDPOINTS.AUTH_SIGNUP();

  const [userInfo, setUserInfo] = useState<UserInfo>({
    userName: "",
    firstName: "",
    lastName: "",
    emailId: "",
    password: "",
    confirm_password: "",
    gender: "",
    mobile: "",
    profilePic: "",
  });

  const updateFieldValue = (e: ChangeEvent<HTMLInputElement | HTMLSelectElement>) => {
    const { name, value } = e.target;
    setUserInfo((prev) => ({ ...prev, [name]: value }));
  };

  const signUser = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    const { userName, emailId, password } = userInfo;
    if (!userName || !emailId || !password) {
      toast.error("Please fill in all required fields");
      return;
    }

    try {
      axios.defaults.withCredentials = true;
      const res = await axios.post(apiUrl, userInfo, {
        headers: { "Content-Type": "application/json" },
      });

      if (res.data.status === 200) {
        toast.success("User Created Successfully");
        setTimeout(() => navigate("/login"), 3000);
      } else {
        toast.error("User Creation Failed");
      }
    } catch (err) {
      toast.error("An error occurred while creating user");
      console.error("signUp => Exception:", err);
    }
  };

  return (
    <div className="flex min-h-screen bg-gradient-to-br from-slate-900 via-indigo-900 to-slate-800 text-gray-100">
      <ToastContainer />

      {/* Left Panel */}
      <div className="hidden md:flex w-1/2 items-center justify-center relative overflow-hidden">
        <div className="absolute inset-0 bg-gradient-to-tr from-indigo-600/40 via-purple-500/30 to-transparent backdrop-blur-sm"></div>
        <div className="relative z-10 text-center p-10">
          <h1 className="text-5xl font-extrabold mb-4 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
            Welcome to ChatVerse
          </h1>
          <p className="text-lg text-gray-300 max-w-md mx-auto">
            Create your account and start connecting instantly.  
            Experience elegant design, security, and speed in one place.
          </p>
        </div>
      </div>

      {/* Right Panel (Form Section) */}
      <div className="w-full md:w-1/2 flex items-center justify-center p-6">
        <div className="w-full max-w-md bg-white/10 backdrop-blur-xl border border-white/20 shadow-xl rounded-2xl p-8">
          <h2 className="text-3xl font-semibold text-center mb-6 bg-gradient-to-r from-indigo-300 to-purple-300 bg-clip-text text-transparent">
            Create Account
          </h2>

          <form onSubmit={signUser} className="space-y-4">
            <div className="grid grid-cols-2 gap-3">
              <input
                type="text"
                name="userName"
                value={userInfo.userName}
                onChange={updateFieldValue}
                placeholder="Username"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
              />
              <input
                type="text"
                name="firstName"
                value={userInfo.firstName}
                onChange={updateFieldValue}
                placeholder="First Name"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
              />
              <input
                type="text"
                name="lastName"
                value={userInfo.lastName}
                onChange={updateFieldValue}
                placeholder="Last Name"
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
              />
              <select
                name="gender"
                value={userInfo.gender}
                onChange={updateFieldValue}
                className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none text-gray-100"
              >
                <option value="" className="bg-slate-900 text-gray-300">
                  Select Gender
                </option>
                <option value="Male" className="bg-slate-900 text-gray-300">
                  Male
                </option>
                <option value="Female" className="bg-slate-900 text-gray-300">
                  Female
                </option>
                <option value="Other" className="bg-slate-900 text-gray-300">
                  Other
                </option>
              </select>
            </div>

            <input
              type="email"
              name="emailId"
              value={userInfo.emailId}
              onChange={updateFieldValue}
              placeholder="Email Address"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
            />

            <input
              type="password"
              name="password"
              value={userInfo.password}
              onChange={updateFieldValue}
              placeholder="Password"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
            />

            <input
              type="password"
              name="confirm_password"
              value={userInfo.confirm_password}
              onChange={updateFieldValue}
              placeholder="Confirm Password"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
            />

            <input
              type="number"
              name="mobile"
              value={userInfo.mobile}
              onChange={updateFieldValue}
              placeholder="Mobile Number"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
            />

            <input
              type="text"
              name="profilePic"
              value={userInfo.profilePic}
              onChange={updateFieldValue}
              placeholder="Profile Picture URL"
              className="w-full px-4 py-2.5 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 focus:outline-none placeholder-gray-400 text-gray-100"
            />

            <button
              type="submit"
              className="w-full py-3 bg-gradient-to-r from-indigo-500 to-purple-500 text-white font-semibold rounded-lg shadow-md hover:from-indigo-600 hover:to-purple-600 transition-all duration-200"
            >
              Sign Up
            </button>

            <p className="text-center text-sm text-gray-300">
              Already have an account?{" "}
              <span
                onClick={() => navigate("/login")}
                className="text-indigo-300 hover:text-indigo-400 cursor-pointer font-medium"
              >
                Log in
              </span>
            </p>
          </form>
        </div>
      </div>
    </div>
  );
};

export default SignUp;

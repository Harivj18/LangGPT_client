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

  // Password visibility toggles
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);

  const updateFieldValue = (
    e: ChangeEvent<HTMLInputElement | HTMLSelectElement>
  ) => {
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
    
      // ✅ Handle success or backend custom errors
      if (res.data.status === 200) {
        toast.success("User Created Successfully");
        setTimeout(() => navigate("/login"), 3000);
      } else if (res.data.message) {
        // ✅ Show backend-provided message (e.g., Username already taken)
        toast.error(res.data.message);
      } else {
        toast.error("User Creation Failed. Please try again.");
      }
    } catch (err: any) {
      console.error("signUp => Exception:", err);
    
      // ✅ Handle network or unexpected errors gracefully
      if (err.response && err.response.data && err.response.data.message) {
        toast.error(err.response.data.message);
      } else {
        toast.error("Something went wrong while creating the user.");
      }
    }
  };

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white relative overflow-hidden">
      <ToastContainer />

      {/* Animated Background */}
      <div className="absolute inset-0 overflow-hidden">
        <div className="absolute -top-40 -right-40 w-80 h-80 bg-purple-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob"></div>
        <div className="absolute -bottom-40 -left-40 w-80 h-80 bg-blue-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-2000"></div>
        <div className="absolute top-40 left-40 w-80 h-80 bg-pink-500 rounded-full mix-blend-multiply filter blur-xl opacity-70 animate-blob animation-delay-4000"></div>
      </div>

      {/* Floating Particles */}
      <div className="absolute inset-0">
        {[...Array(20)].map((_, i) => (
          <div
            key={i}
            className="absolute w-2 h-2 bg-white/20 rounded-full animate-pulse"
            style={{
              left: `${Math.random() * 100}%`,
              top: `${Math.random() * 100}%`,
              animationDelay: `${Math.random() * 3}s`,
              animationDuration: `${2 + Math.random() * 3}s`,
            }}
          />
        ))}
      </div>

      {/* Main Content */}
      <div className="relative z-10 flex min-h-screen">
        {/* Left Panel */}
        <div className="hidden lg:flex w-1/2 items-center justify-center relative">
          <div className="text-center space-y-8 p-12">
            <div className="relative">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-2xl flex items-center justify-center shadow-2xl">
                <svg
                  className="w-12 h-12 text-white"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path d="M10 2a8 8 0 100 16A8 8 0 0010 2zM8 11H5V9h3V6h2v3h3v2h-3v3H8v-3z" />
                </svg>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-400 to-purple-400 rounded-2xl blur-lg opacity-50"></div>
            </div>

            <h1 className="text-6xl font-black bg-gradient-to-r from-indigo-400 via-pink-400 to-purple-400 bg-clip-text text-transparent leading-tight">
              Create Account
            </h1>
            <p className="text-xl text-gray-300 max-w-lg mx-auto leading-relaxed">
              Join our vibrant community and start connecting instantly.
            </p>
          </div>
        </div>

        {/* Right Panel (Form) */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-indigo-500/20 via-pink-500/20 to-purple-500/20 rounded-3xl blur-sm"></div>
              <div className="relative z-10">
                <div className="text-center mb-8">
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-indigo-400 via-pink-400 to-purple-400 bg-clip-text text-transparent mb-2">
                    Sign Up
                  </h2>
                  <p className="text-gray-400">
                    Fill in your details to continue
                  </p>
                </div>

                <form onSubmit={signUser} className="space-y-4">
                  {/* Basic Info */}
                  <div className="grid grid-cols-2 gap-3">
                    <input
                      type="text"
                      name="userName"
                      value={userInfo.userName}
                      onChange={updateFieldValue}
                      placeholder="Username"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                    />
                    <input
                      type="text"
                      name="firstName"
                      value={userInfo.firstName}
                      onChange={updateFieldValue}
                      placeholder="First Name"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                    />
                    <input
                      type="text"
                      name="lastName"
                      value={userInfo.lastName}
                      onChange={updateFieldValue}
                      placeholder="Last Name"
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                    />
                    <select
                      name="gender"
                      value={userInfo.gender}
                      onChange={updateFieldValue}
                      className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 text-white"
                    >
                      <option value="" className="bg-slate-900 text-gray-300">
                        Select Gender
                      </option>
                      <option value="male" className="bg-slate-900 text-gray-300">
                        Male
                      </option>
                      <option value="female" className="bg-slate-900 text-gray-300">
                        Female
                      </option>
                      <option value="other" className="bg-slate-900 text-gray-300">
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
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                  />

                  {/* Password with toggle */}
                  <div className="relative">
                    <input
                      type={showPassword ? "text" : "password"}
                      name="password"
                      value={userInfo.password}
                      onChange={updateFieldValue}
                      placeholder="Password"
                      className="w-full px-4 py-3 pr-10 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowPassword(!showPassword)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-400"
                    >
                      {showPassword ? "🙈" : "👁️"}
                    </button>
                  </div>

                  {/* Confirm Password with toggle */}
                  <div className="relative">
                    <input
                      type={showConfirm ? "text" : "password"}
                      name="confirm_password"
                      value={userInfo.confirm_password}
                      onChange={updateFieldValue}
                      placeholder="Confirm Password"
                      className="w-full px-4 py-3 pr-10 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                    />
                    <button
                      type="button"
                      onClick={() => setShowConfirm(!showConfirm)}
                      className="absolute inset-y-0 right-3 flex items-center text-gray-400"
                    >
                      {showConfirm ? "🙈" : "👁️"}
                    </button>
                  </div>

                  {/* Mobile (no slider) */}
                  <input
                    type="number"
                    name="mobile"
                    value={userInfo.mobile}
                    onChange={updateFieldValue}
                    placeholder="Mobile Number"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg 
               focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white 
               appearance-none [&::-webkit-inner-spin-button]:appearance-none 
               [&::-webkit-outer-spin-button]:appearance-none 
               [&::-moz-appearance]:textfield"
                  />

                  <input
                    type="text"
                    name="profilePic"
                    value={userInfo.profilePic}
                    onChange={updateFieldValue}
                    placeholder="Profile Picture URL"
                    className="w-full px-4 py-3 bg-white/10 border border-white/20 rounded-lg focus:ring-2 focus:ring-indigo-400 placeholder-gray-400 text-white"
                  />

                  {/* Submit */}
                  <button
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-indigo-500 via-pink-500 to-purple-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300 relative overflow-hidden group"
                  >
                    <span className="relative z-10 flex items-center justify-center space-x-2">
                      <span>Sign Up</span>
                      <svg
                        className="w-5 h-5 group-hover:translate-x-1 transition-transform duration-300"
                        fill="currentColor"
                        viewBox="0 0 20 20"
                      >
                        <path
                          fillRule="evenodd"
                          d="M10.293 3.293a1 1 0 011.414 0l6 6a1 1 0 010 1.414l-6 6a1 1 0 01-1.414-1.414L14.586 11H3a1 1 0 110-2h11.586l-4.293-4.293a1 1 0 010-1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                    </span>
                    <div className="absolute inset-0 bg-gradient-to-r from-indigo-600 via-pink-600 to-purple-600 opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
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
        </div>
      </div>
    </div>
  );
};

export default SignUp;

import React, { useState, useEffect, ChangeEvent, FormEvent } from 'react';
import { useNavigate, useParams } from 'react-router-dom';
import { ToastContainer, toast } from 'react-toastify';
import axios from 'axios';
import 'react-toastify/dist/ReactToastify.css';
import { API_ENDPOINTS } from '../lib/config';

interface ResetData {
  newPassword: string;
  confirmPassword: string;
}

const ResetPassword: React.FC = () => {
  const navigate = useNavigate();
  const { token } = useParams<{ token: string }>();

  const [loading, setLoading] = useState<boolean>(true);
  const [tokenValid, setTokenValid] = useState<boolean>(false);
  const [resetData, setResetData] = useState<ResetData>({
    newPassword: '',
    confirmPassword: '',
  });
  const [showPassword, setShowPassword] = useState<{ newPassword: boolean; confirmPassword: boolean }>({
    newPassword: false,
    confirmPassword: false,
  });

  // Validate reset token
  useEffect(() => {
    if (!token) {
      toast.error('Invalid password reset link.');
      navigate('/login');
      return;
    }

    const validateToken = async () => {
      try {
        const res = await axios.post(API_ENDPOINTS.VERIFY_RESET_TOKEN(), { token });
        if (res.data.status?.toUpperCase() === 'SUCCESS') {
          setTokenValid(true);
        } else {
          toast.error('Invalid or expired reset link.');
          navigate('/login');
        }
      } catch (err) {
        console.error('Token validation error:', err);
        toast.error('Error validating reset link.');
        navigate('/login');
      } finally {
        setLoading(false);
      }
    };

    validateToken();
  }, [token, navigate]);

  const updatePassword = (e: ChangeEvent<HTMLInputElement>) => {
    const { name, value } = e.target;
    setResetData((prev) => ({ ...prev, [name]: value }));
  };

  const togglePassword = (field: 'newPassword' | 'confirmPassword') => {
    setShowPassword((prev) => ({ ...prev, [field]: !prev[field] }));
  };

  const resetPassword = async (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();

    if (!resetData.newPassword || !resetData.confirmPassword) {
      toast.error('Please fill in all fields.');
      return;
    }

    if (resetData.newPassword !== resetData.confirmPassword) {
      toast.error('Passwords do not match.');
      return;
    }

    setLoading(true);

    try {
      const res = await axios.post(API_ENDPOINTS.AUTH_RESET_PASSWORD(), {
        ...resetData,
        resetToken: token,
      });

      if (res.status === 200 && res.data.status?.toUpperCase() === 'SUCCESS') {
        toast.success('Password reset successfully!');
        setTimeout(() => navigate('/login'), 2000);
      } else {
        toast.error(res.data.message || 'Failed to reset password.');
      }
    } catch (err) {
      console.error('ResetPassword => Error:', err);
      toast.error('Error while resetting password.');
    } finally {
      setLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white flex items-center justify-center">
        <div className="text-center">
          <div className="w-16 h-16 border-4 border-purple-500 border-t-transparent rounded-full animate-spin mx-auto mb-4"></div>
          <p className="text-xl text-gray-300">Validating link...</p>
        </div>
      </div>
    );
  }

  if (!tokenValid) return null;

  return (
    <div className="min-h-screen bg-gradient-to-br from-slate-900 via-purple-900 to-slate-900 text-white relative overflow-hidden">
      <ToastContainer />

      {/* Animated Background Blobs */}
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

      <div className="relative z-10 flex min-h-screen">
        {/* Left Panel */}
        <div className="hidden lg:flex w-1/2 items-center justify-center relative">
          <div className="text-center space-y-8 p-12">
            <div className="relative">
              <div className="w-24 h-24 mx-auto mb-6 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl flex items-center justify-center shadow-2xl">
                <svg className="w-12 h-12 text-white" fill="currentColor" viewBox="0 0 20 20">
                  <path
                    fillRule="evenodd"
                    d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z"
                    clipRule="evenodd"
                  />
                </svg>
              </div>
              <div className="absolute inset-0 bg-gradient-to-r from-purple-400 to-pink-400 rounded-2xl blur-lg opacity-50"></div>
            </div>

            <div className="space-y-6">
              <h1 className="text-6xl font-black bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent leading-tight">
                Reset Password
              </h1>
              <p className="text-xl text-gray-300 max-w-lg mx-auto leading-relaxed">
                Create a new secure password and regain access to your account.
              </p>
            </div>
          </div>
        </div>

        {/* Right Panel */}
        <div className="w-full lg:w-1/2 flex items-center justify-center p-6">
          <div className="w-full max-w-md">
            <div className="bg-white/5 backdrop-blur-xl border border-white/10 shadow-2xl rounded-3xl p-8 relative overflow-hidden">
              <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 via-pink-500/20 to-blue-500/20 rounded-3xl blur-sm"></div>
              <div className="relative z-10">
                <div className="text-center mb-8">
                  <h2 className="text-4xl font-bold bg-gradient-to-r from-purple-400 via-pink-400 to-blue-400 bg-clip-text text-transparent mb-2">
                    Create New Password
                  </h2>
                  <p className="text-gray-400">Enter and confirm your new password below</p>
                </div>

                <form onSubmit={resetPassword} className="space-y-6">
                  {['newPassword', 'confirmPassword'].map((field) => (
                    <div key={field} className="relative group">
                      <div className="absolute inset-0 bg-gradient-to-r from-purple-500/20 to-pink-500/20 rounded-xl blur opacity-0 group-hover:opacity-100 transition-opacity duration-300"></div>
                      <div className="relative">
                        <input
                          type={showPassword[field as keyof typeof showPassword] ? 'text' : 'password'}
                          placeholder={field === 'newPassword' ? 'New Password' : 'Confirm Password'}
                          name={field}
                          value={resetData[field as keyof ResetData]}
                          onChange={updatePassword}
                          className="w-full px-12 py-4 bg-white/10 border border-white/20 rounded-xl focus:ring-2 focus:ring-purple-400 focus:outline-none placeholder-gray-400 text-white backdrop-blur-sm transition-all duration-300 hover:bg-white/15"
                        />
                        <div className="absolute left-4 top-1/2 transform -translate-y-1/2 text-gray-400">
                          <svg className="w-5 h-5" fill="currentColor" viewBox="0 0 20 20">
                            <path
                              fillRule="evenodd"
                              d="M5 9V7a5 5 0 0110 0v2a2 2 0 012 2v5a2 2 0 01-2 2H5a2 2 0 01-2-2v-5a2 2 0 012-2zm8-2v2H7V7a3 3 0 016 0z"
                              clipRule="evenodd"
                            />
                          </svg>
                        </div>

                        <button
                          type="button"
                          onClick={() => togglePassword(field as 'newPassword' | 'confirmPassword')}
                          className="absolute right-4 top-1/2 transform -translate-y-1/2 text-gray-400 hover:text-purple-400 transition-colors"
                        >
                          {showPassword[field as keyof typeof showPassword] ? (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 12a3 3 0 11-6 0 3 3 0 016 0z" />
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M2.458 12C3.732 7.943 7.523 5 12 5c4.477 0 8.268 2.943 9.542 7
                                -1.274 4.057-5.065 7-9.542 7
                                -4.477 0-8.268-2.943-9.542-7z"
                              />
                            </svg>
                          ) : (
                            <svg className="w-5 h-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                              <path
                                strokeLinecap="round"
                                strokeLinejoin="round"
                                strokeWidth={2}
                                d="M13.875 18.825A10.05 10.05 0 0112 19c
                                -4.477 0-8.268-2.943-9.542-7
                                a9.964 9.964 0 012.485-3.982m2.957-1.97
                                A9.953 9.953 0 0112 5
                                c4.477 0 8.268 2.943 9.542 7
                                a9.97 9.97 0 01-4.132 5.225M15 12
                                a3 3 0 11-6 0 3 3 0 016 0zM3 3l18 18"
                              />
                            </svg>
                          )}
                        </button>
                      </div>
                    </div>
                  ))}

                  <button
                    type="submit"
                    className="w-full py-4 bg-gradient-to-r from-purple-500 via-pink-500 to-blue-500 text-white font-bold rounded-xl shadow-lg hover:shadow-xl transform hover:scale-[1.02] transition-all duration-300"
                  >
                    Reset Password
                  </button>

                  <div className="text-center mt-4">
                    <button
                      type="button"
                      onClick={() => navigate('/login')}
                      className="text-purple-300 hover:text-purple-200 font-medium transition-colors duration-300 flex items-center justify-center space-x-2 mx-auto"
                    >
                      <svg className="w-4 h-4" fill="currentColor" viewBox="0 0 20 20">
                        <path
                          fillRule="evenodd"
                          d="M9.707 16.707a1 1 0 01-1.414 0l-6-6a1 1 0 010
                          -1.414l6-6a1 1 0 011.414 1.414L5.414 9H17a1
                          1 0 110 2H5.414l4.293 4.293a1 1 0
                          010 1.414z"
                          clipRule="evenodd"
                        />
                      </svg>
                      <span>Back to Login</span>
                    </button>
                  </div>
                </form>
              </div>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default ResetPassword;

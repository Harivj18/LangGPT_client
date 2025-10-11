import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import Spinner from "../components/custom/Spinner";
const Logout = () => {
  const navigate = useNavigate();
  const [loaderMsg] = useState<string>("Logging Out ....");

  useEffect(() => {
    // Clear local storage
    localStorage.clear();

    // Clear all cookies
    document.cookie.split(";").forEach((c) => {
      document.cookie = c
        .replace(/^ +/, "")
        .replace(/=.*/, `=;expires=${new Date(0).toUTCString()};path=/`);
    });

    // Small delay for spinner effect
    const timer = setTimeout(() => {
      navigate("/login", { replace: true });
    }, 1500);

    return () => clearTimeout(timer);
  }, [navigate]);

  return (
    <Spinner loaderMsg={loaderMsg} />
  );
};

export default Logout;

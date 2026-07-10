import { useEffect, useRef } from "react";
import { useLocation, useNavigate } from "react-router-dom";
import { api } from "@/lib/api";
import { useAuth } from "@/context/AuthContext";

export default function AuthCallback() {
  const location = useLocation();
  const navigate = useNavigate();
  const { setUser } = useAuth();
  const hasProcessed = useRef(false);

  useEffect(() => {
    if (hasProcessed.current) return;
    hasProcessed.current = true;

    const hash = location.hash || window.location.hash;
    const match = hash.match(/session_id=([^&]+)/);
    if (!match) {
      navigate("/admin/login", { replace: true });
      return;
    }
    const session_id = decodeURIComponent(match[1]);
    api
      .post("/auth/session", { session_id }, { withCredentials: true })
      .then((r) => {
        setUser(r.data);
        window.history.replaceState({}, "", "/admin");
        navigate("/admin", { replace: true, state: { user: r.data } });
      })
      .catch(() => {
        navigate("/admin/login?error=1", { replace: true });
      });
  }, []); // eslint-disable-line react-hooks/exhaustive-deps

  return (
    <div className="min-h-screen grid place-items-center hatka-text">
      <div className="text-center">
        <div className="w-10 h-10 rounded-full border-4 border-[#2A4D3E] border-t-transparent animate-spin mx-auto mb-3" />
        <p className="hatka-muted">Авторизація...</p>
      </div>
    </div>
  );
}

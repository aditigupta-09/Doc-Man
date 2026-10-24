import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";
import "../styles/login.css";

function Login() {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showForgotModal, setShowForgotModal] = useState(false);
  const [forgotEmail, setForgotEmail] = useState("");
  const [forgotStep, setForgotStep] = useState("form"); // 'form' | 'submitted' | 'approved'
  const [forgotTempPassword, setForgotTempPassword] = useState("");
  const [checkingStatus, setCheckingStatus] = useState(false);
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!email || !password) {
      alert("Please enter both email and password.");
      return;
    }
    try {
      const res = await fetch("http://127.0.0.1:5000/login", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password }),
      });
      const data = await res.json();
      if (res.ok && data.success) {
        localStorage.setItem("userEmail", data.email);
        localStorage.setItem("userRole", data.role);
        toast.success(`Welcome back, ${data.email}! 🚀`);
        navigate("/dashboard");
      } else {
        alert(data.error || "Invalid Credentials ❌");
      }
    } catch (err) {
      console.error(err);
      alert("Backend not connected ❌");
    }
  };

  const handleForgotSubmit = async () => {
    if (!forgotEmail.trim()) {
      toast.warning("Please enter your registered email.");
      return;
    }
    try {
      const res = await fetch("http://127.0.0.1:5000/password-reset/request", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email: forgotEmail.trim() }),
      });
      const data = await res.json();
      if (data.success) {
        setForgotStep("submitted");
        toast.success("Reset request sent! Admin will set a temporary password.");
      } else {
        toast.error(data.error || "Failed to send request.");
      }
    } catch {
      toast.error("Backend not connected.");
    }
  };

  const handleCheckStatus = async () => {
    setCheckingStatus(true);
    try {
      const res = await fetch(`http://127.0.0.1:5000/password-reset/status?email=${encodeURIComponent(forgotEmail.trim())}`);
      const data = await res.json();
      if (data.success && data.approved) {
        setForgotTempPassword(data.temp_password);
        setForgotStep("approved");
      } else {
        toast.info("Not approved yet. Please wait for the admin.");
      }
    } catch {
      toast.error("Error checking status.");
    } finally {
      setCheckingStatus(false);
    }
  };

  const closeForgotModal = () => {
    setShowForgotModal(false);
    setForgotStep("form");
    setForgotEmail("");
    setForgotTempPassword("");
  };

  return (
    <div className="login-page">
      <div className="left-section">
        <div className="overlay">
          <h1>Doc-Man</h1>
        </div>
      </div>

      <div className="right-section">
        <div className="login-card">
          <div className="logo">📄</div>
          <h2>Welcome Back</h2>
          <p>Sign in to continue</p>

          <div className="input-group">
            <label>Email Address</label>
            <input
              type="email"
              value={email}
              onChange={(e) => setEmail(e.target.value)}
              placeholder="example@test.com"
            />
          </div>

          <div className="input-group" style={{ marginBottom: '8px' }}>
            <label>Password</label>
            <input
              type="password"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
              placeholder="••••••••"
              onKeyDown={(e) => e.key === 'Enter' && handleLogin()}
            />
          </div>

          <div style={{ textAlign: 'right', marginBottom: '20px' }}>
            <button
              type="button"
              onClick={() => setShowForgotModal(true)}
              style={{ background: 'none', border: 'none', color: '#4f46e5', fontWeight: 600, fontSize: '12px', cursor: 'pointer', padding: 0 }}
            >
              Forgot Password?
            </button>
          </div>

          <button className="login-btn" onClick={handleLogin}>
            Login
          </button>
        </div>
      </div>

      {/* Forgot Password Modal */}
      {showForgotModal && (
        <div style={{
          position: 'fixed', inset: 0, backgroundColor: 'rgba(0,0,0,0.5)',
          display: 'flex', alignItems: 'center', justifyContent: 'center', zIndex: 1000
        }}>
          <div style={{
            backgroundColor: '#fff', borderRadius: '16px', padding: '32px',
            width: '400px', maxWidth: '90vw', boxShadow: '0 25px 50px -12px rgba(0,0,0,0.3)',
            position: 'relative'
          }}>
            <button
              onClick={closeForgotModal}
              style={{ position: 'absolute', top: '16px', right: '16px', background: 'none', border: 'none', cursor: 'pointer', fontSize: '18px', color: '#64748b' }}
            >✕</button>

            <div style={{ fontSize: '32px', marginBottom: '12px', textAlign: 'center' }}>🔑</div>
            <h3 style={{ margin: '0 0 6px', fontSize: '20px', fontWeight: 700, color: '#0f172a', textAlign: 'center' }}>
              Forgot Password
            </h3>

            {forgotStep === "form" && (
              <>
                <p style={{ fontSize: '13px', color: '#64748b', textAlign: 'center', marginBottom: '20px' }}>
                  Enter your email and we'll notify the admin to set a temporary password for you.
                </p>
                <div style={{ marginBottom: '16px' }}>
                  <label style={{ fontSize: '13px', fontWeight: 600, color: '#374151', display: 'block', marginBottom: '6px' }}>
                    Registered Email
                  </label>
                  <input
                    type="email"
                    value={forgotEmail}
                    onChange={(e) => setForgotEmail(e.target.value)}
                    placeholder="your@email.com"
                    style={{ width: '100%', padding: '10px 12px', border: '1px solid #d1d5db', borderRadius: '8px', fontSize: '14px', boxSizing: 'border-box', outline: 'none' }}
                    onKeyDown={(e) => e.key === 'Enter' && handleForgotSubmit()}
                  />
                </div>
                <button
                  onClick={handleForgotSubmit}
                  style={{ width: '100%', padding: '11px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
                >
                  Send Reset Request
                </button>
              </>
            )}

            {forgotStep === "submitted" && (
              <>
                <div style={{ backgroundColor: '#f0fdf4', border: '1px solid #bbf7d0', borderRadius: '10px', padding: '16px', marginBottom: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>✅</div>
                  <p style={{ fontSize: '13px', color: '#15803d', fontWeight: 600, margin: 0 }}>
                    Request sent to admin!
                  </p>
                  <p style={{ fontSize: '12px', color: '#64748b', margin: '6px 0 0' }}>
                    The admin will set a temporary password. Click below to check if it's ready.
                  </p>
                </div>
                <button
                  onClick={handleCheckStatus}
                  disabled={checkingStatus}
                  style={{ width: '100%', padding: '11px', backgroundColor: '#0f172a', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '14px', cursor: 'pointer', opacity: checkingStatus ? 0.7 : 1 }}
                >
                  {checkingStatus ? "Checking..." : "Check Status"}
                </button>
              </>
            )}

            {forgotStep === "approved" && (
              <>
                <div style={{ backgroundColor: '#eff6ff', border: '1px solid #bfdbfe', borderRadius: '10px', padding: '16px', marginBottom: '16px', textAlign: 'center' }}>
                  <div style={{ fontSize: '24px', marginBottom: '6px' }}>🎉</div>
                  <p style={{ fontSize: '13px', color: '#1d4ed8', fontWeight: 700, margin: '0 0 8px' }}>
                    Admin has approved your request!
                  </p>
                  <p style={{ fontSize: '12px', color: '#374151', margin: '0 0 8px' }}>Your temporary password:</p>
                  <div style={{ backgroundColor: '#fff', border: '2px dashed #6366f1', borderRadius: '8px', padding: '10px', fontFamily: 'monospace', fontSize: '18px', fontWeight: 700, color: '#4f46e5', letterSpacing: '2px' }}>
                    {forgotTempPassword}
                  </div>
                  <p style={{ fontSize: '11px', color: '#f59e0b', marginTop: '8px', fontWeight: 600 }}>
                    ⚠️ Log in with this password and change it from your Profile immediately.
                  </p>
                </div>
                <button
                  onClick={closeForgotModal}
                  style={{ width: '100%', padding: '11px', backgroundColor: '#4f46e5', color: '#fff', border: 'none', borderRadius: '8px', fontWeight: 700, fontSize: '14px', cursor: 'pointer' }}
                >
                  Got it, Log In Now
                </button>
              </>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

export default Login;
// src/components/VerificationBanner.jsx
import { useState, useRef } from "react";

const API_BASE = import.meta.env.VITE_API_BASE_URL ?? "";

function getCookie(name) {
  let v = null;
  if (document.cookie && document.cookie !== "") {
    document.cookie.split(";").forEach((c) => {
      c = c.trim();
      if (c.substring(0, name.length + 1) === name + "=")
        v = decodeURIComponent(c.substring(name.length + 1));
    });
  }
  return v;
}

export default function VerificationBanner({ user, onVerified, inlineTrigger = false }) {
  const [scanning, setScanning] = useState(false);
  const [result, setResult] = useState(null);
  const [preview, setPreview] = useState(null);
  const fileRef = useRef(null);

  if (!user) return null;
  if (user.can_donate_medicine) return null;

  // In inlineTrigger mode (dashboard card) - show for ALL donors regardless of type
  // In full-banner mode - only show for classified medical donors
  const isMedicalDonor = ["pharmacy", "clinic_hospital", "organization"].includes(user.donor_type);
  if (!inlineTrigger && !isMedicalDonor) return null;
  if (!inlineTrigger && user.verification_status === "pending") return null;

  const handleFileChange = async (e) => {
    const file = e.target.files[0];
    if (!file) return;
    setPreview(URL.createObjectURL(file));
    setScanning(true);
    setResult(null);

    const formData = new FormData();
    formData.append("license_image", file);

    try {
      const resp = await fetch(`${API_BASE}/api/users/verify-license/`, {
        method: "POST",
        headers: { "X-CSRFToken": getCookie("csrftoken") || "" },
        credentials: "include",
        body: formData,
      });
      const data = await resp.json();
      setResult(data);
      if (data.can_donate_medicine && onVerified) onVerified();
    } catch (err) {
      setResult({ success: false, message: "Network error: " + err.message });
    } finally {
      setScanning(false);
    }
  };

  // Inline trigger variant - compact button only, no heavy wrapper
  if (inlineTrigger) {
    return (
      <div>
        <label className="cursor-pointer inline-block w-full">
          <div
            className="w-full flex items-center justify-center gap-2 py-2.5 rounded-xl text-sm font-semibold transition-opacity"
            style={{
              background: scanning ? "rgba(99,102,241,0.3)" : "rgba(99,102,241,0.15)",
              color: "#818cf8",
              border: "1px solid rgba(99,102,241,0.3)",
              opacity: scanning ? 0.7 : 1,
              cursor: scanning ? "not-allowed" : "pointer",
            }}
          >
            {scanning ? (
              <>
                <span>scanning...</span>
              </>
            ) : (
              <>
                <span>Upload License / Certificate</span>
              </>
            )}
          </div>
          <input
            ref={fileRef}
            type="file"
            accept="image/jpeg,image/png,image/webp"
            className="hidden"
            disabled={scanning}
            onChange={handleFileChange}
          />
        </label>

        {preview && !result && (
          <img
            src={preview}
            alt="License preview"
            className="mt-2 max-h-20 rounded-lg object-contain w-full"
            style={{ border: "1px solid rgba(255,255,255,0.08)" }}
          />
        )}

        {result && (
          <div
            className="mt-2 p-2.5 rounded-xl text-xs"
            style={{
              background: result.can_donate_medicine ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
              color: result.can_donate_medicine ? "#10b981" : "#f87171",
              border: result.can_donate_medicine ? "1px solid rgba(16,185,129,0.25)" : "1px solid rgba(239,68,68,0.2)",
            }}
          >
            <p className="font-semibold">{result.message}</p>
            {result.license_number && <p className="mt-0.5 opacity-70">License No: {result.license_number}</p>}
            {result.license_authority && <p className="opacity-70">Authority: {result.license_authority}</p>}
            {result.confidence != null && <p className="opacity-70">Confidence: {Math.round(result.confidence * 100)}%</p>}
            {result.flags?.length > 0 && <p className="opacity-70">Flags: {result.flags.join(", ")}</p>}
          </div>
        )}
      </div>
    );
  }

  // Full banner variant (shown in main content area for pharmacy/clinic donors)
  const statusColors = {
    pending: { bg: "rgba(251,191,36,0.08)", border: "#f59e0b", icon: "🔍", text: "#f59e0b" },
    rejected: { bg: "rgba(239,68,68,0.08)", border: "#ef4444", icon: "❌", text: "#ef4444" },
    unverified: { bg: "rgba(99,102,241,0.08)", border: "#6366f1", icon: "🔒", text: "#818cf8" },
  };
  const s = statusColors[user.verification_status] ?? statusColors.unverified;

  return (
    <div
      className="rounded-2xl p-5 mb-6"
      style={{ background: s.bg, border: `1px solid ${s.border}` }}
    >
      <div className="flex items-start gap-4">
        <span className="text-3xl">{s.icon}</span>
        <div className="flex-1">
          <p className="font-semibold" style={{ color: s.text }}>
            {user.verification_status === "rejected"
              ? "License Rejected — Please Re-upload"
              : "Verify Your Medical License"}
          </p>
          <p className="text-sm mt-0.5 mb-3" style={{ color: "#94a3b8" }}>
            {user.verification_status === "rejected"
              ? "Your previous license could not be verified. Upload a clearer copy."
              : "Upload your Drug License or Registration Certificate. Our Groq AI will verify it instantly."}
          </p>

          <label className="cursor-pointer inline-block">
            <div
              className="px-4 py-2 rounded-xl text-sm font-semibold"
              style={{ background: s.border, color: "#fff", opacity: scanning ? 0.6 : 1 }}
            >
              {scanning ? "🔍 Scanning..." : "📤 Upload License"}
            </div>
            <input
              type="file"
              accept="image/jpeg,image/png,image/webp"
              className="hidden"
              disabled={scanning}
              onChange={handleFileChange}
            />
          </label>

          {preview && (
            <img
              src={preview}
              alt="Preview"
              className="mt-2 max-h-24 rounded-lg object-contain"
              style={{ border: "1px solid rgba(255,255,255,0.1)" }}
            />
          )}

          {result && (
            <div
              className="mt-3 p-3 rounded-xl text-sm"
              style={{
                background: result.can_donate_medicine ? "rgba(16,185,129,0.12)" : "rgba(239,68,68,0.1)",
                color: result.can_donate_medicine ? "#10b981" : "#f87171",
              }}
            >
              {result.message}
              {result.license_number && <span className="ml-2 text-xs opacity-70"> License: {result.license_number}</span>}
              {result.confidence != null && <span className="ml-2 text-xs opacity-70"> Confidence: {Math.round(result.confidence * 100)}%</span>}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

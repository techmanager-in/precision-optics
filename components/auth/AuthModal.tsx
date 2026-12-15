"use client";

import React, { useState, useRef, useEffect } from "react";
import { useRouter } from "next/navigation";
import {
  X,
  ShieldCheck,
  ArrowRight,
  RotateCcw,
  Lock,
  MessageSquare,
  Smartphone,
  Loader2,
  Sparkles,
  Award,
} from "lucide-react";
import { useAuth } from "@/context/AuthContext";
import { toast } from "sonner";

interface AuthModalProps {
  isOpen?: boolean;
  onClose?: () => void;
  onSuccess?: () => void;
  returnUrl?: string | null;
  initialMode?: "signin" | "signup";
}

export const AuthModal: React.FC<AuthModalProps> = ({
  isOpen: propIsOpen,
  onClose: propOnClose,
  onSuccess,
  returnUrl: propReturnUrl,
  initialMode = "signin",
}) => {
  const router = useRouter();
  const {
    isAuthModalOpen,
    closeAuthModal,
    loginWithPhone,
    authReturnUrl,
  } = useAuth();

  const isModalVisible = propIsOpen !== undefined ? propIsOpen : isAuthModalOpen;
  const handleClose = propOnClose || closeAuthModal;
  const targetReturnUrl = propReturnUrl || authReturnUrl;

  const [authType, setAuthType] = useState<"signin" | "signup">(initialMode);
  const [channel, setChannel] = useState<"whatsapp" | "sms">("whatsapp");

  // Zero hardcoded dummy data: start with pristine empty strings
  const [phone, setPhone] = useState("");
  const [name, setName] = useState("");

  const [isOtpSent, setIsOtpSent] = useState(false);
  const [otp, setOtp] = useState(["", "", "", "", "", ""]);
  const [activeChannel, setActiveChannel] = useState<"whatsapp" | "sms">("whatsapp");
  const [resendTimer, setResendTimer] = useState(30);
  const [isVerifying, setIsVerifying] = useState(false);
  const [isLoadingOtp, setIsLoadingOtp] = useState(false);
  const [isSwitchingChannel, setIsSwitchingChannel] = useState(false);

  const otpInputsRef = useRef<(HTMLInputElement | null)[]>([]);

  // Reset fields when modal closes
  useEffect(() => {
    if (!isModalVisible) {
      setIsOtpSent(false);
      setOtp(["", "", "", "", "", ""]);
      setResendTimer(30);
    }
  }, [isModalVisible]);

  useEffect(() => {
    let interval: NodeJS.Timeout;
    if (isOtpSent && resendTimer > 0) {
      interval = setInterval(() => {
        setResendTimer((prev) => prev - 1);
      }, 1000);
    }
    return () => clearInterval(interval);
  }, [isOtpSent, resendTimer]);

  // Handle ESC key to close modal
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      if (e.key === "Escape" && isModalVisible) {
        handleClose();
      }
    };
    window.addEventListener("keydown", handleKeyDown);
    return () => window.removeEventListener("keydown", handleKeyDown);
  }, [isModalVisible, handleClose]);

  if (!isModalVisible) return null;

  const handleSendOtp = async (channelPreference: "whatsapp" | "sms" = channel, e?: React.FormEvent) => {
    if (e) e.preventDefault();

    const cleanPhone = phone.replace(/\D/g, "");
    if (cleanPhone.length < 10) {
      toast.error("Please enter a valid 10-digit mobile number");
      return;
    }

    if (authType === "signup" && !name.trim()) {
      toast.error("Please provide your full name to create an account");
      return;
    }

    setIsLoadingOtp(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          channel: channelPreference,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error("Unable to dispatch verification code", {
          description: data.error || "Please check your mobile number and try again.",
        });
        if (data.cooldownRemaining) {
          setResendTimer(data.cooldownRemaining);
        }
        return;
      }

      const deliveredChannel = (data.channel || channelPreference) as "whatsapp" | "sms";
      setActiveChannel(deliveredChannel);
      setIsOtpSent(true);
      setOtp(["", "", "", "", "", ""]);
      setResendTimer(data.cooldown || 30);

      if (data.fallbackUsed) {
        toast.info("WhatsApp delivery fallback active", {
          description: `Verification code delivered via SMS to +91 ${cleanPhone.slice(-10)}.`,
        });
      } else if (deliveredChannel === "whatsapp") {
        toast.success("WhatsApp verification code sent", {
          description: `6-digit verification code sent to your WhatsApp at +91 ${cleanPhone.slice(-10)}.`,
        });
      } else {
        toast.success("SMS verification code sent", {
          description: `6-digit code dispatched via SMS to +91 ${cleanPhone.slice(-10)}.`,
        });
      }

      setTimeout(() => {
        otpInputsRef.current[0]?.focus();
      }, 150);
    } catch (err: any) {
      toast.error("Network error sending verification code", {
        description: err?.message || "Please check your connection.",
      });
    } finally {
      setIsLoadingOtp(false);
    }
  };

  const handleChannelSwitchDuringOtp = async (newChannel: "whatsapp" | "sms") => {
    const cleanPhone = phone.replace(/\D/g, "");
    setIsSwitchingChannel(true);
    try {
      const res = await fetch("/api/auth/send-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ phone: cleanPhone, channel: newChannel }),
      });
      const data = await res.json();
      if (!res.ok || !data.success) {
        toast.error(data.error || `Failed to dispatch code via ${newChannel.toUpperCase()}`);
        if (data.cooldownRemaining) {
          setResendTimer(data.cooldownRemaining);
        }
        return;
      }
      setActiveChannel(newChannel);
      setResendTimer(data.cooldown || 30);
      toast.success(`Verification code dispatched via ${newChannel === "whatsapp" ? "WhatsApp" : "SMS"}`, {
        description: `Check +91 ${cleanPhone.slice(-10)} for your 6-digit verification code.`,
      });
    } catch {
      toast.error(`Unable to connect to ${newChannel.toUpperCase()} gateway`);
    } finally {
      setIsSwitchingChannel(false);
    }
  };

  const handleOtpChange = (index: number, value: string) => {
    const cleaned = value.replace(/\D/g, "");

    // Multi-digit paste or autofill
    if (cleaned.length > 1) {
      const digits = cleaned.slice(0, 6).split("");
      const newOtp = [...otp];
      for (let i = 0; i < digits.length; i++) {
        newOtp[i] = digits[i];
      }
      setOtp(newOtp);
      if (digits.length === 6) {
        verifyOtp(newOtp.join(""));
      } else {
        otpInputsRef.current[Math.min(digits.length, 5)]?.focus();
      }
      return;
    }

    const newOtp = [...otp];
    newOtp[index] = cleaned;
    setOtp(newOtp);

    // Auto focus next input
    if (cleaned && index < 5) {
      otpInputsRef.current[index + 1]?.focus();
    }

    // Auto verify when all 6 digits are entered
    if (cleaned && index === 5) {
      const full = newOtp.join("");
      if (full.length === 6) {
        verifyOtp(full);
      }
    }
  };

  const handleOtpKeyDown = (index: number, e: React.KeyboardEvent<HTMLInputElement>) => {
    if (e.key === "Backspace" && !otp[index] && index > 0) {
      otpInputsRef.current[index - 1]?.focus();
    }
  };

  const handlePaste = (e: React.ClipboardEvent) => {
    e.preventDefault();
    const pasted = e.clipboardData.getData("text").replace(/\D/g, "").slice(0, 6);
    if (!pasted) return;

    const digits = pasted.split("");
    const newOtp = [...otp];
    for (let i = 0; i < digits.length; i++) {
      newOtp[i] = digits[i];
    }
    setOtp(newOtp);

    if (pasted.length === 6) {
      verifyOtp(pasted);
    } else {
      otpInputsRef.current[Math.min(pasted.length, 5)]?.focus();
    }
  };

  const verifyOtp = async (codeString?: string) => {
    const fullCode = (codeString || otp.join("")).trim();
    if (fullCode.length !== 6) {
      toast.error("Please enter the complete 6-digit verification code");
      return;
    }

    setIsVerifying(true);
    try {
      const cleanPhone = phone.replace(/\D/g, "");
      const res = await fetch("/api/auth/verify-otp", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          phone: cleanPhone,
          otp: fullCode,
          mode: "phone",
          name: name.trim() || undefined,
        }),
      });

      const data = await res.json();

      if (!res.ok || !data.success) {
        toast.error("Verification failed", {
          description: data.error || "Invalid code. Please check the code and try again.",
        });
        setIsVerifying(false);
        return;
      }

      loginWithPhone(cleanPhone, data.user, data.orders);

      toast.success("Welcome to Precision Optics", {
        description: `Signed in as ${data.user?.name || `+91 ${cleanPhone.slice(-10)}`}`,
      });

      handleClose();

      if (onSuccess) {
        onSuccess();
      } else if (targetReturnUrl) {
        router.push(targetReturnUrl);
      }
    } catch {
      toast.error("Connection error during verification. Please try again.");
    } finally {
      setIsVerifying(false);
    }
  };

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-black/60 backdrop-blur-xs transition-opacity animate-in fade-in duration-200">
      <div
        className="w-full max-w-md bg-white border border-[#EBE6DF] rounded-[24px] p-6 sm:p-8 shadow-2xl relative animate-in fade-in zoom-in-95 duration-200"
        onClick={(e) => e.stopPropagation()}
      >
        {/* Close Button */}
        <button
          type="button"
          onClick={handleClose}
          className="absolute right-5 top-5 p-1.5 text-stone-400 hover:text-stone-800 rounded-full hover:bg-stone-100 transition-colors cursor-pointer"
          aria-label="Close dialog"
        >
          <X className="w-5 h-5" />
        </button>

        {/* Brand Crest Pill */}
        <div className="inline-flex items-center gap-1.5 px-3 py-1 rounded-full bg-[#FAF3EB] border border-[#E8DCCF] text-[10px] font-extrabold uppercase tracking-widest text-[#C86A28] mb-3">
          <Lock className="w-3 h-3 text-[#C86A28]" />
          <span>PRECISION OPTICS</span>
        </div>

        {/* Title & Description */}
        <h2 className="text-2xl sm:text-3xl font-serif font-bold text-[#2A1E17] tracking-tight mb-1.5">
          {authType === "signin" ? "Sign In to Precision Optics" : "Join Precision Optics"}
        </h2>
        <p className="text-xs sm:text-[13px] text-stone-500 mb-5 font-normal leading-relaxed">
          {authType === "signin"
            ? "Enter your mobile number to receive a one-time code and access your orders and prescriptions."
            : "Create your Precision Optics account to save prescriptions and track your orders."}
        </p>

        {!isOtpSent ? (
          <div className="space-y-4">
            {/* Mode Switcher: Sign In vs Create Account */}
            <div className="flex rounded-xl bg-[#FAF7F2] p-1 border border-[#E8DCCF]">
              <button
                type="button"
                onClick={() => setAuthType("signin")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  authType === "signin"
                    ? "bg-white text-[#2A1E17] shadow-xs border border-[#EBE6DF]"
                    : "text-stone-500 hover:text-[#2A1E17]"
                }`}
              >
                Sign In
              </button>
              <button
                type="button"
                onClick={() => setAuthType("signup")}
                className={`flex-1 py-1.5 text-xs font-bold rounded-lg transition-all cursor-pointer ${
                  authType === "signup"
                    ? "bg-white text-[#2A1E17] shadow-xs border border-[#EBE6DF]"
                    : "text-stone-500 hover:text-[#2A1E17]"
                }`}
              >
                Create Account
              </button>
            </div>

            <form onSubmit={(e) => handleSendOtp(channel, e)} className="space-y-3.5">
              {/* Clean Segmented Channel Switcher */}
              <div>
                <label className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500 block mb-1.5">
                  SEND VERIFICATION VIA
                </label>
                <div className="grid grid-cols-2 p-1 rounded-xl bg-[#FAF7F2] border border-[#E8DCCF]">
                  <button
                    type="button"
                    onClick={() => setChannel("whatsapp")}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      channel === "whatsapp"
                        ? "bg-white text-[#2A1E17] shadow-xs border border-[#EBE6DF]"
                        : "text-stone-500 hover:text-[#2A1E17]"
                    }`}
                  >
                    <MessageSquare className={`w-3.5 h-3.5 ${channel === "whatsapp" ? "text-emerald-600" : "text-stone-400"}`} />
                    <span>WhatsApp</span>
                  </button>

                  <button
                    type="button"
                    onClick={() => setChannel("sms")}
                    className={`py-2 px-3 rounded-lg text-xs font-semibold flex items-center justify-center gap-2 transition-all cursor-pointer ${
                      channel === "sms"
                        ? "bg-white text-[#2A1E17] shadow-xs border border-[#EBE6DF]"
                        : "text-stone-500 hover:text-[#2A1E17]"
                    }`}
                  >
                    <Smartphone className={`w-3.5 h-3.5 ${channel === "sms" ? "text-[#C86A28]" : "text-stone-400"}`} />
                    <span>SMS OTP</span>
                  </button>
                </div>
              </div>

              {/* Full Name Input (Required for Signup) */}
              {authType === "signup" && (
                <div className="border border-[#E8DCCF] rounded-xl px-4 py-2 focus-within:border-[#C86A28] focus-within:ring-2 focus-within:ring-[#C86A28]/20 transition-all bg-white relative">
                  <label className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500 block">
                    FULL NAME *
                  </label>
                  <input
                    type="text"
                    value={name}
                    onChange={(e) => setName(e.target.value)}
                    placeholder="Enter full name"
                    required
                    className="w-full text-[#2A1E17] font-semibold text-sm outline-none bg-transparent placeholder:text-stone-400 placeholder:font-normal py-0.5"
                  />
                </div>
              )}

              {/* Mobile Number Input */}
              <div>
                <div className="flex items-center border border-[#E8DCCF] rounded-xl overflow-hidden focus-within:border-[#C86A28] focus-within:ring-2 focus-within:ring-[#C86A28]/20 transition-all bg-white">
                  <div className="px-4 py-3 bg-[#FAF7F2] border-r border-[#E8DCCF] text-[#2A1E17] font-bold text-sm select-none">
                    +91
                  </div>
                  <div className="flex-1 px-3.5 py-1.5 flex flex-col justify-center relative">
                    <label className="text-[10px] font-extrabold uppercase tracking-wider text-stone-500">
                      MOBILE NUMBER
                    </label>
                    <input
                      type="tel"
                      value={phone}
                      maxLength={10}
                      onChange={(e) => setPhone(e.target.value.replace(/\D/g, ""))}
                      placeholder="10-digit mobile number"
                      className="w-full text-[#2A1E17] font-semibold text-sm outline-none bg-transparent placeholder:text-stone-400 placeholder:font-normal font-mono"
                      autoFocus
                    />
                    {phone && (
                      <button
                        type="button"
                        onClick={() => setPhone("")}
                        className="absolute right-3 top-1/2 -translate-y-1/2 text-stone-400 hover:text-stone-700 p-1 cursor-pointer"
                        aria-label="Clear mobile number"
                      >
                        <X className="w-4 h-4" />
                      </button>
                    )}
                  </div>
                </div>
              </div>

              {/* Member Benefits Card */}
              {authType === "signup" && (
                <div className="p-2.5 rounded-xl bg-[#FAF3EB] border border-[#E8DCCF] flex items-center gap-2 text-[11px] text-stone-700">
                  <Sparkles className="w-4 h-4 text-[#C86A28] shrink-0" />
                  <span>Digital Zeiss Prescription Vault, Order Tracking &amp; Concierge Care.</span>
                </div>
              )}

              {/* Primary CTA Button */}
              <button
                type="submit"
                disabled={isLoadingOtp}
                className="w-full bg-[#2A1E17] hover:bg-[#1C1410] text-white font-bold text-sm py-3.5 px-4 rounded-xl shadow-sm transition-all duration-200 cursor-pointer active:scale-[0.99] text-center flex items-center justify-center gap-2 disabled:opacity-50 mt-1"
              >
                {isLoadingOtp ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Sending Code...
                  </span>
                ) : (
                  <>
                    <span>
                      {channel === "whatsapp" ? "Continue with WhatsApp" : "Continue with SMS"}
                    </span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>
            </form>
          </div>
        ) : (
          /* OTP Verification Stage */
          <div className="space-y-5">
            <div className="bg-[#FAF7F2] border border-[#E8DCCF] rounded-2xl p-3.5 flex items-center justify-between">
              <div>
                <span className="text-[11px] text-stone-500 block">
                  {activeChannel === "whatsapp"
                    ? "WhatsApp verification code sent to"
                    : "SMS verification code sent to"}
                </span>
                <span className="font-bold text-stone-900 text-sm font-mono flex items-center gap-1.5 mt-0.5">
                  {activeChannel === "whatsapp" ? (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-emerald-100 text-emerald-800 text-[10px] font-bold">
                      WhatsApp
                    </span>
                  ) : (
                    <span className="inline-flex items-center px-1.5 py-0.5 rounded bg-blue-100 text-blue-800 text-[10px] font-bold">
                      SMS
                    </span>
                  )}
                  <span>+91 {phone}</span>
                </span>
              </div>
              <button
                type="button"
                onClick={() => {
                  setIsOtpSent(false);
                  setOtp(["", "", "", "", "", ""]);
                }}
                className="text-xs font-bold text-[#C86A28] hover:underline cursor-pointer"
              >
                Edit
              </button>
            </div>

            {/* 6-Digit Verification Input Boxes */}
            <div>
              <label className="text-xs font-extrabold uppercase tracking-wider text-stone-700 block mb-3 text-center">
                ENTER 6-DIGIT VERIFICATION CODE
              </label>
              <div className="flex justify-center gap-2 sm:gap-2.5" onPaste={handlePaste}>
                {otp.map((digit, idx) => (
                  <input
                    key={idx}
                    ref={(el) => {
                      otpInputsRef.current[idx] = el;
                    }}
                    type="text"
                    inputMode="numeric"
                    pattern="[0-9]*"
                    maxLength={1}
                    value={digit}
                    onChange={(e) => handleOtpChange(idx, e.target.value)}
                    onKeyDown={(e) => handleOtpKeyDown(idx, e)}
                    className="w-10 sm:w-12 h-13 sm:h-14 text-center text-xl font-bold text-stone-900 bg-white border-2 border-[#E8DCCF] rounded-xl focus:border-[#C86A28] focus:ring-4 focus:ring-[#C86A28]/20 outline-none transition-all font-mono"
                  />
                ))}
              </div>
              <p className="text-[11px] text-stone-500 text-center mt-3">
                {activeChannel === "whatsapp"
                  ? "Open your WhatsApp to view or copy the 6-digit code."
                  : "Check your phone messages for the 6-digit SMS code."}
              </p>
            </div>

            {/* Dynamic Channel Switcher during verification */}
            <div className="text-center pt-1">
              {activeChannel === "whatsapp" ? (
                <button
                  type="button"
                  onClick={() => handleChannelSwitchDuringOtp("sms")}
                  disabled={isSwitchingChannel}
                  className="text-xs text-stone-600 hover:text-[#C86A28] font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSwitchingChannel ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <Smartphone className="w-3.5 h-3.5" />
                  )}
                  <span>Didn&apos;t receive on WhatsApp? Get OTP via SMS</span>
                </button>
              ) : (
                <button
                  type="button"
                  onClick={() => handleChannelSwitchDuringOtp("whatsapp")}
                  disabled={isSwitchingChannel}
                  className="text-xs text-stone-600 hover:text-emerald-700 font-semibold inline-flex items-center gap-1.5 transition-colors cursor-pointer disabled:opacity-50"
                >
                  {isSwitchingChannel ? (
                    <Loader2 className="w-3.5 h-3.5 animate-spin" />
                  ) : (
                    <MessageSquare className="w-3.5 h-3.5 text-emerald-600" />
                  )}
                  <span>Send via WhatsApp instead</span>
                </button>
              )}
            </div>

            {/* Verify Button & Resend Countdown */}
            <div className="space-y-3 pt-1">
              <button
                type="button"
                onClick={() => verifyOtp()}
                disabled={isVerifying}
                className="w-full bg-[#1C1917] hover:bg-black text-white font-bold text-sm py-3.5 px-6 rounded-xl shadow-sm transition-all duration-200 cursor-pointer active:scale-95 text-center flex items-center justify-center gap-2 disabled:opacity-50"
              >
                {isVerifying ? (
                  <span className="flex items-center gap-2">
                    <Loader2 className="w-4 h-4 animate-spin" />
                    Verifying Code...
                  </span>
                ) : (
                  <>
                    <span>Verify & Continue</span>
                    <ArrowRight className="w-4 h-4" />
                  </>
                )}
              </button>

              <div className="flex justify-center items-center text-xs text-stone-600">
                {resendTimer > 0 ? (
                  <span>
                    Resend code in <strong className="text-stone-900">{resendTimer}s</strong>
                  </span>
                ) : (
                  <button
                    type="button"
                    onClick={() => handleSendOtp(activeChannel)}
                    className="text-[#C86A28] font-bold hover:underline flex items-center gap-1 cursor-pointer"
                  >
                    <RotateCcw className="w-3.5 h-3.5" />
                    Resend {activeChannel === "whatsapp" ? "WhatsApp" : "SMS"} code
                  </button>
                )}
              </div>
            </div>
          </div>
        )}

        {/* Security Reassurance Notice */}
        <div className="flex items-start gap-2.5 pt-5 mt-5 border-t border-[#E8DCCF]/60 text-stone-500 text-[11px] leading-relaxed">
          <ShieldCheck className="w-4 h-4 text-emerald-600 shrink-0 mt-0.5" />
          <p>
            Precision Optics uses 256-bit SSL encryption. Your credentials and prescription data remain strictly confidential.
          </p>
        </div>
      </div>
    </div>
  );
};

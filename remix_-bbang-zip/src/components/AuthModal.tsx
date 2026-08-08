import React, { useState } from "react";
import { X, Mail, Lock, User, Check } from "lucide-react";
import { auth, db, handleFirestoreError, OperationType } from "../lib/firebase";
import { 
  signInWithEmailAndPassword, 
  createUserWithEmailAndPassword, 
  signOut,
  GoogleAuthProvider,
  signInWithPopup
} from "firebase/auth";
import { doc, setDoc, getDoc } from "firebase/firestore";
import { UserProfile } from "../types";
import { CATEGORIES_LIST } from "../data/bakeries";
import { supabase } from "../lib/supabase";
import TermsDetail from "./TermsDetail";
import PrivacyDetail from "./PrivacyDetail";

interface AuthModalProps {
  isOpen: boolean;
  onClose: () => void;
  onAuthSuccess: (profile: UserProfile) => void;
}

export default function AuthModal({ isOpen, onClose, onAuthSuccess }: AuthModalProps) {
  const [isSignUp, setIsSignUp] = useState(false);
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [nickname, setNickname] = useState("");
  const [step, setStep] = useState(1); // 1: Credentials, 2: Taste Preferences (for Signup)
  const [selectedCats, setSelectedCats] = useState<string[]>([]);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  if (!isOpen) return null;

  const handleTasteToggle = (cat: string) => {
    if (selectedCats.includes(cat)) {
      setSelectedCats(selectedCats.filter(c => c !== cat));
    } else {
      setSelectedCats([...selectedCats, cat]);
    }
  };

  const handleLogin = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      const { data, error: sbError } = await supabase.auth.signInWithPassword({
        email,
        password,
      });

      if (sbError) {
        console.error("Supabase login error:", sbError);
        const msg = sbError.message.toLowerCase();
        if (msg.includes("invalid login credentials") || msg.includes("invalid_credentials")) {
          setError("이메일 또는 비밀번호가 올바르지 않습니다.");
        } else if (msg.includes("email not confirmed")) {
          setError("이메일 확인이 완료되지 않았습니다.");
        } else {
          setError(`로그인 실패: ${sbError.message}`);
        }
        return;
      }

      if (data.user) {
        const profile: UserProfile = {
          uid: data.user.id,
          nickname: data.user.user_metadata?.nickname || email.split("@")[0],
          email: data.user.email || email,
          preferredBread: data.user.user_metadata?.preferredBread || [],
          savedBakeries: [],
          customLists: []
        };
        onAuthSuccess(profile);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      setError("로그인 처리 중 오류가 발생했습니다.");
    } finally {
      setLoading(false);
    }
  };

  const handleNextStep = (e: React.FormEvent) => {
    e.preventDefault();
    if (!email || !password || (isSignUp && !nickname)) {
      setError("모든 필드를 입력해 주세요.");
      return;
    }
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      setError("올바른 이메일 형식이 아닙니다.");
      return;
    }
    if (password.length < 6) {
      setError("비밀번호는 최소 6자 이상이어야 합니다.");
      return;
    }
    setError("");
    setStep(2);
  };

  const handleSignUpComplete = async () => {
    setError("");
    setLoading(true);

    try {
      const { data, error: sbError } = await supabase.auth.signUp({
        email,
        password,
        options: {
          data: {
            nickname: nickname,
            preferredBread: selectedCats
          }
        }
      });

      if (sbError) {
        console.error("Supabase signup error:", sbError);
        const msg = sbError.message.toLowerCase();
        if (msg.includes("already registered") || msg.includes("user_already_exists")) {
          setError("이미 가입된 이메일 주소입니다. 다른 이메일을 사용하거나 로그인해 주세요.");
          setStep(1);
        } else if (msg.includes("valid email") || msg.includes("invalid_email")) {
          setError("올바른 이메일 형식이 아닙니다.");
          setStep(1);
        } else if (msg.includes("password")) {
          setError("비밀번호는 최소 6자 이상이어야 합니다.");
          setStep(1);
        } else {
          setError(`회원가입 실패: ${sbError.message}`);
          setStep(1);
        }
        return;
      }

      if (data.user) {
        const profile: UserProfile = {
          uid: data.user.id,
          nickname: nickname || email.split("@")[0],
          email: data.user.email || email,
          preferredBread: selectedCats,
          savedBakeries: [],
          customLists: []
        };
        onAuthSuccess(profile);
        onClose();
      }
    } catch (err: any) {
      console.error(err);
      setError("회원가입 처리 중 오류가 발생했습니다.");
      setStep(1);
    } finally {
      setLoading(false);
    }
  };

  const handleGuestMode = () => {
    // Generate a beautiful guest user profile
    const guestProfile: UserProfile = {
      uid: "guest-" + Math.random().toString(36).substr(2, 9),
      nickname: "GUEST_BREAD",
      email: "guest@bbangzip.com",
      preferredBread: ["소금빵", "크루아상"],
      savedBakeries: [],
      customLists: []
    };
    onAuthSuccess(guestProfile);
    onClose();
  };

  const handleGoogleLogin = async () => {
    setError("");
    setLoading(true);
    try {
      const provider = new GoogleAuthProvider();
      const result = await signInWithPopup(auth, provider);
      const user = result.user;

      let profile: UserProfile = {
        uid: user.uid,
        nickname: user.displayName || user.email?.split("@")[0] || "구글단골",
        email: user.email || "",
        preferredBread: ["소금빵", "크루아상"],
        savedBakeries: [],
        customLists: []
      };

      try {
        const docRef = doc(db, "users", user.uid);
        let docSnap;
        try {
          docSnap = await getDoc(docRef);
        } catch (getErr) {
          handleFirestoreError(getErr, OperationType.GET, `users/${user.uid}`);
        }

        if (docSnap.exists()) {
          const data = docSnap.data();
          profile = {
            uid: user.uid,
            nickname: data.nickname || profile.nickname,
            email: data.email || profile.email,
            preferredBread: data.preferredBread || [],
            savedBakeries: data.savedBakeries || [],
            customLists: data.customLists || []
          };
        } else {
          try {
            await setDoc(docRef, profile);
          } catch (setErr) {
            handleFirestoreError(setErr, OperationType.CREATE, `users/${user.uid}`);
          }
        }
      } catch (fsErr) {
        console.warn("Firestore error during Google login profile sync:", fsErr);
      }

      onAuthSuccess(profile);
      onClose();
    } catch (err: any) {
      console.error("Google login error:", err);
      setError("구글 로그인 중 오류가 발생했습니다. (만약 브라우저 보안 정책 등으로 인해 팝업이 차단되었다면 해제해 주세요)");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px] flex items-center justify-center z-[1000] p-4 animate-fade-in">
      <div className="bg-white border border-hairline w-full max-w-md rounded-[24px] p-6 relative shadow-xl overflow-hidden break-keep">
        
        {/* Header */}
        <div className="flex items-center justify-between border-b border-hairline pb-4 mb-5">
          <h2 className="font-sans font-bold text-base text-on-surface">
            {isSignUp ? "새로운 단골손님 가입" : "Bbang Zip 로그인"}
          </h2>
          <button 
            onClick={onClose}
            className="p-1 hover:bg-surface-container-low rounded-full transition-colors text-on-surface-variant cursor-pointer"
          >
            <X size={18} />
          </button>
        </div>

        {error && (
          <div className="mb-4 p-3.5 bg-red-50 border border-red-100 text-red-600 text-xs font-bold rounded-xl">
            {error}
          </div>
        )}

        {/* Step 1: Credentials */}
        {step === 1 && (
          <>
            <form onSubmit={isSignUp ? handleNextStep : handleLogin} className="space-y-4">
              {isSignUp && (
                <div>
                  <label className="block text-[10px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">닉네임</label>
                  <div className="relative">
                    <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-on-surface-variant">
                      <User size={15} />
                    </span>
                    <input
                      type="text"
                      required
                      value={nickname}
                      onChange={e => setNickname(e.target.value)}
                      placeholder="소금빵은내운명"
                      className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg py-2.5 pl-10 pr-4 text-xs transition-colors font-bold"
                    />
                  </div>
                </div>
              )}

              <div>
                <label className="block text-[10px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">이메일 주소</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-on-surface-variant">
                    <Mail size={15} />
                  </span>
                  <input
                    type="email"
                    required
                    value={email}
                    onChange={e => setEmail(e.target.value)}
                    placeholder="bread@example.com"
                    className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg py-2.5 pl-10 pr-4 text-xs transition-colors font-bold"
                  />
                </div>
              </div>

              <div>
                <label className="block text-[10px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">비밀번호</label>
                <div className="relative">
                  <span className="absolute inset-y-0 left-0 flex items-center pl-3.5 text-on-surface-variant">
                    <Lock size={15} />
                  </span>
                  <input
                    type="password"
                    required
                    value={password}
                    onChange={e => setPassword(e.target.value)}
                    placeholder={isSignUp ? "최소 6자 이상 입력" : "비밀번호 입력"}
                    className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg py-2.5 pl-10 pr-4 text-xs transition-colors font-bold"
                  />
                </div>
              </div>

              <button
                type="submit"
                disabled={loading}
                className="w-full bg-primary text-white font-bold text-xs py-3 rounded-lg transition-all hover:opacity-90 disabled:opacity-50 mt-2 shadow-xs cursor-pointer active:scale-95"
              >
                {loading ? "처리 중..." : isSignUp ? "다음 단계 (취향 분석)" : "로그인 완료하기"}
              </button>
            </form>

            {/* Social Logins */}
            <div className="mt-4">
              <div className="relative flex py-2 items-center">
                <div className="flex-grow border-t border-hairline"></div>
                <span className="flex-shrink mx-3 text-on-surface-variant text-[10px] font-bold uppercase tracking-wider">또는 소셜 로그인</span>
                <div className="flex-grow border-t border-hairline"></div>
              </div>
              <div className="mt-2">
                {/* Google Button */}
                <button
                  type="button"
                  onClick={handleGoogleLogin}
                  disabled={loading}
                  className="w-full flex items-center justify-center gap-2 py-2.5 px-4 bg-white hover:bg-slate-50 border border-hairline rounded-lg text-xs font-bold text-on-surface shadow-2xs transition-all active:scale-95 cursor-pointer disabled:opacity-50"
                >
                  <svg className="w-4 h-4" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.06H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.94l2.85-2.22.81-.63z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.06l3.66 2.84c.87-2.6 3.3-4.52 6.16-4.52z"
                    />
                  </svg>
                  <span>Google 계정으로 계속하기</span>
                </button>
              </div>
            </div>
          </>
        )}

        {/* Step 2: Preferred Bread Selection (For Signup only) */}
        {step === 2 && (
          <div className="space-y-4">
            <div className="text-center">
              <span className="inline-block text-[10px] font-mono font-bold text-primary bg-primary-fixed px-2.5 py-1 rounded-full mb-2 border border-hairline uppercase tracking-wider">
                AI 빵비서 연동 준비
              </span>
              <p className="text-xs text-on-surface-variant font-medium leading-relaxed">
                선호하시는 빵 종류를 선택하시면, 최적의 베이커리와 맞춤형 빵지순례 코스를 AI가 실시간으로 분석하여 큐레이션해 드립니다! (중복 선택 가능)
              </p>
            </div>

            <div className="grid grid-cols-2 gap-2 max-h-56 overflow-y-auto p-1 scrollbar-thin">
              {CATEGORIES_LIST.map(cat => {
                const selected = selectedCats.includes(cat);
                return (
                  <button
                    key={cat}
                    onClick={() => handleTasteToggle(cat)}
                    className={`flex items-center justify-between text-xs font-bold px-3 py-3 rounded-lg border transition-all cursor-pointer ${
                      selected 
                        ? "bg-primary text-white border-primary shadow-xs" 
                        : "bg-white text-on-surface border-hairline hover:bg-surface-container-low"
                    }`}
                  >
                    <span>{cat}</span>
                    {selected && <Check size={14} className="text-white" />}
                  </button>
                );
              })}
            </div>

            <div className="flex gap-2 pt-2">
              <button
                onClick={() => setStep(1)}
                className="w-1/3 border border-hairline text-on-surface text-xs font-bold py-2.5 rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors"
              >
                이전 단계
              </button>
              <button
                onClick={handleSignUpComplete}
                disabled={loading}
                className="w-2/3 bg-primary text-white text-xs font-bold py-2.5 rounded-lg hover:opacity-90 shadow-xs cursor-pointer active:scale-95 transition-all"
              >
                {loading ? "가입 등록 중..." : "가입 및 취향 분석 완료!"}
              </button>
            </div>
          </div>
        )}

        {/* Footer Switches */}
        {step === 1 && (
          <div className="mt-5 pt-4 border-t border-hairline text-center space-y-4">
            <button
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-xs text-on-surface-variant hover:text-primary font-bold cursor-pointer transition-colors"
            >
              {isSignUp ? "이미 계정이 있으신가요? 로그인하기" : "아직 단골이 아니신가요? 간편 가입하기"}
            </button>

            {/* 법적 고지 멘트 (의거 법령: 개인정보보호법 제15조 및 정보통신망법 제22조 등) */}
            <p className="text-[10px] text-on-surface-variant font-medium leading-relaxed max-w-xs mx-auto">
              회원 가입 또는 연동 시{" "}
              <button
                type="button"
                onClick={() => setIsTermsOpen(true)}
                className="text-primary font-bold underline cursor-pointer decoration-primary/30 hover:decoration-primary"
              >
                이용약관
              </button>{" "}
              및{" "}
              <button
                type="button"
                onClick={() => setIsPrivacyOpen(true)}
                className="text-primary font-bold underline cursor-pointer decoration-primary/30 hover:decoration-primary"
              >
                개인정보보호정책
              </button>
              에 자동으로 동의하는 것으로 간주됩니다.
            </p>

            <div>
              <button
                onClick={handleGuestMode}
                className="text-[10px] font-bold text-on-secondary-container bg-secondary-container hover:bg-surface-container-high px-4 py-2 rounded-full transition-all inline-flex items-center gap-1.5 border border-hairline cursor-pointer active:scale-95"
              >
                로그인 없이 둘러보기
              </button>
            </div>
          </div>
        )}
      </div>

      {/* 법령 의거 세부이용약관 및 개인정보처리방침 (새로 만든 법령 정보 페이지 오버레이) */}
      <TermsDetail isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
      <PrivacyDetail isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />
    </div>
  );
}

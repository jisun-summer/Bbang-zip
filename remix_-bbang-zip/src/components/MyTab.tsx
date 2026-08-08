import React, { useState, useRef, useEffect } from "react";
import { 
  User, 
  Heart, 
  FolderPlus, 
  Share2, 
  Lock, 
  Unlock, 
  Trash2, 
  MapPin, 
  ChevronRight, 
  Plus, 
  X,
  Mail,
  FolderHeart,
  Check,
  Camera,
  Upload,
  MessageCircle,
  Clock,
  Send,
  ChevronDown,
  ChevronUp,
  Sparkles
} from "lucide-react";
import { Bakery, UserProfile, CustomList } from "../types";
import { BreadcrumbShareModal } from "./BreadcrumbShareModal";
import TermsDetail from "./TermsDetail";
import PrivacyDetail from "./PrivacyDetail";

export interface CharacterAvatar {
  id: string;
  name: string;
  emoji: string;
  color: string;
}

export const CHARACTERS: CharacterAvatar[] = [
  { id: "char-1", name: "소금빵순이", emoji: "🥖", color: "bg-amber-100" },
  { id: "char-2", name: "크루왕자", emoji: "🥐", color: "bg-orange-100" },
  { id: "char-3", name: "베이글베베", emoji: "🥯", color: "bg-yellow-100" },
  { id: "char-4", name: "식빵냥이", emoji: "🍞", color: "bg-orange-50" },
  { id: "char-5", name: "멜론빵요정", emoji: "🍈", color: "bg-emerald-100" },
  { id: "char-6", name: "소보루대장", emoji: "🍪", color: "bg-yellow-200" },
  { id: "char-7", name: "초코큐티", emoji: "🍩", color: "bg-pink-100" },
  { id: "char-8", name: "생크림요정", emoji: "🍰", color: "bg-rose-50" },
  { id: "char-9", name: "프레첼대장", emoji: "🥨", color: "bg-indigo-100" },
  { id: "char-10", name: "샌드위치히어로", emoji: "🥪", color: "bg-green-100" },
];

export function renderAvatarSvg(avatarId: string) {
  switch (avatarId) {
    case "char-1":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FFFBEB" />
          <path d="M 15 45 C 15 25, 85 25, 85 45 C 85 50, 15 50, 15 45" fill="#D97706" />
          <path d="M 25 45 C 25 32, 75 32, 75 45" fill="#F59E0B" />
          <rect x="42" y="32" width="6" height="3" rx="1" fill="#FFFFFF" transform="rotate(15 45 33)" />
          <rect x="52" y="30" width="6" height="3" rx="1" fill="#FFFFFF" transform="rotate(-10 55 31)" />
          <rect x="32" y="35" width="6" height="3" rx="1" fill="#FFFFFF" transform="rotate(5 35 36)" />
          <circle cx="50" cy="62" r="22" fill="#FFE4E6" />
          <circle cx="42" cy="60" r="2.5" fill="#1F2937" />
          <circle cx="58" cy="60" r="2.5" fill="#1F2937" />
          <circle cx="37" cy="64" r="4" fill="#FDA4AF" opacity="0.6" />
          <circle cx="63" cy="64" r="4" fill="#FDA4AF" opacity="0.6" />
          <path d="M 47 67 Q 50 70, 53 67" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-2":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FFF7ED" />
          <path d="M 20 48 C 20 20, 80 20, 80 48" fill="#B45309" />
          <path d="M 30 45 C 32 30, 42 30, 45 45" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 45 45 C 47 25, 57 25, 60 45" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 58 45 C 60 30, 70 30, 72 45" fill="none" stroke="#78350F" strokeWidth="2.5" strokeLinecap="round" />
          <path d="M 15 48 C 15 52, 85 52, 85 48" fill="#D97706" />
          <circle cx="50" cy="64" r="21" fill="#FEE2E2" />
          <circle cx="43" cy="62" r="2.5" fill="#1F2937" />
          <circle cx="57" cy="62" r="2.5" fill="#1F2937" />
          <path d="M 44 26 L 50 20 L 56 26 L 52 28 L 48 28 Z" fill="#FBBF24" />
          <circle cx="38" cy="65" r="3.5" fill="#FCA5A5" opacity="0.6" />
          <circle cx="62" cy="65" r="3.5" fill="#FCA5A5" opacity="0.6" />
          <path d="M 48 68 Q 50 71, 52 68" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-3":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FEF3C7" />
          <circle cx="50" cy="45" r="22" fill="#D97706" />
          <circle cx="50" cy="45" r="7" fill="#FEF3C7" />
          <circle cx="42" cy="32" r="1.2" fill="#FFFBEB" />
          <circle cx="58" cy="32" r="1.2" fill="#FFFBEB" />
          <circle cx="36" cy="42" r="1.2" fill="#FFFBEB" />
          <circle cx="64" cy="42" r="1.2" fill="#FFFBEB" />
          <circle cx="50" cy="65" r="20" fill="#FFEDD5" />
          <circle cx="42" cy="62" r="6" fill="none" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="58" cy="62" r="6" fill="none" stroke="#78350F" strokeWidth="1.8" />
          <line x1="48" y1="62" x2="52" y2="62" stroke="#78350F" strokeWidth="1.8" />
          <circle cx="42" cy="62" r="1.5" fill="#1F2937" />
          <circle cx="58" cy="62" r="1.5" fill="#1F2937" />
          <circle cx="36" cy="66" r="3" fill="#FDBA74" opacity="0.7" />
          <circle cx="64" cy="66" r="3" fill="#FDBA74" opacity="0.7" />
          <path d="M 48 69 Q 50 72, 52 69" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-4":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FAF5FF" />
          <path d="M 24 35 C 24 24, 45 22, 50 30 C 55 22, 76 24, 76 35 L 76 72 C 76 78, 68 80, 50 80 C 32 80, 24 78, 24 72 Z" fill="#92400E" />
          <path d="M 28 38 C 28 28, 46 26, 50 33 C 54 26, 72 28, 72 38 L 72 68 C 72 74, 65 76, 50 76 C 35 76, 28 74, 28 68 Z" fill="#FEF3C7" />
          <polygon points="32,28 42,34 31,38" fill="#F472B6" />
          <polygon points="68,28 58,34 69,38" fill="#F472B6" />
          <circle cx="42" cy="50" r="2.5" fill="#1F2937" />
          <circle cx="58" cy="50" r="2.5" fill="#1F2937" />
          <circle cx="36" cy="54" r="3.5" fill="#FBCFE8" />
          <circle cx="64" cy="54" r="3.5" fill="#FBCFE8" />
          <polygon points="50,51 48,53 52,53" fill="#D1D5DB" />
          <path d="M 47 56 Q 50 58, 53 56" stroke="#1F2937" strokeWidth="1.5" strokeLinecap="round" fill="none" />
          <line x1="24" y1="52" x2="16" y2="50" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="24" y1="55" x2="15" y2="56" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="76" y1="52" x2="84" y2="50" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
          <line x1="76" y1="55" x2="85" y2="56" stroke="#D1D5DB" strokeWidth="1.5" strokeLinecap="round" />
        </svg>
      );
    case "char-5":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#ECFDF5" />
          <path d="M 18 48 C 18 20, 82 20, 82 48 C 82 54, 18 54, 18 48" fill="#10B981" />
          <path d="M 22 48 C 22 24, 78 24, 78 48" fill="#34D399" />
          <path d="M 32 26 L 70 50" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 44 22 L 78 44" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 68 26 L 30 50" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
          <path d="M 56 22 L 22 44" stroke="#047857" strokeWidth="1.8" strokeLinecap="round" />
          <circle cx="50" cy="63" r="20" fill="#FFEDD5" />
          <circle cx="42" cy="60" r="2.5" fill="#1F2937" />
          <path d="M 54 60 Q 58 57, 60 61" stroke="#1F2937" strokeWidth="2.5" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="64" r="3.5" fill="#A7F3D0" />
          <circle cx="64" cy="64" r="3.5" fill="#A7F3D0" />
          <path d="M 47 67 Q 50 70, 53 67" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-6":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FEF3C7" />
          <circle cx="50" cy="38" r="24" fill="#D97706" />
          <circle cx="36" cy="28" r="4" fill="#B45309" />
          <circle cx="46" cy="22" r="5" fill="#92400E" />
          <circle cx="58" cy="24" r="4" fill="#B45309" />
          <circle cx="65" cy="33" r="4.5" fill="#92400E" />
          <circle cx="32" cy="40" r="4" fill="#B45309" />
          <circle cx="48" cy="32" r="6" fill="#F59E0B" />
          <circle cx="52" cy="42" r="5" fill="#F59E0B" />
          <circle cx="50" cy="64" r="21" fill="#FFEDD5" />
          <circle cx="43" cy="62" r="2.5" fill="#1F2937" />
          <circle cx="57" cy="62" r="2.5" fill="#1F2937" />
          <path d="M 46 68 Q 50 72, 54 68" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="38" cy="65" r="3.5" fill="#FDE68A" />
          <circle cx="62" cy="65" r="3.5" fill="#FDE68A" />
        </svg>
      );
    case "char-7":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FCE7F3" />
          <circle cx="50" cy="42" r="23" fill="#4A0404" />
          <circle cx="50" cy="42" r="8" fill="#FCE7F3" />
          <rect x="36" y="28" width="5" height="1.8" rx="0.5" fill="#F472B6" transform="rotate(20 36 28)" />
          <rect x="58" y="26" width="5" height="1.8" rx="0.5" fill="#10B981" transform="rotate(-30 58 26)" />
          <rect x="65" y="38" width="5" height="1.8" rx="0.5" fill="#F59E0B" transform="rotate(45 65 38)" />
          <rect x="30" y="42" width="5" height="1.8" rx="0.5" fill="#60A5FA" transform="rotate(15 30 42)" />
          <rect x="48" y="24" width="5" height="1.8" rx="0.5" fill="#FFFFFF" />
          <circle cx="50" cy="65" r="20" fill="#FFF1F2" />
          <path d="M 39 61 Q 42 58, 45 61" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
          <path d="M 55 61 Q 58 58, 61 61" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
          <circle cx="36" cy="65" r="3.5" fill="#F9A8D4" opacity="0.8" />
          <circle cx="64" cy="65" r="3.5" fill="#F9A8D4" opacity="0.8" />
          <path d="M 47 67 Q 50 71, 53 67" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-8":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#FFF1F2" />
          <path d="M 20 45 C 20 28, 40 32, 50 24 C 60 32, 80 28, 80 45 Z" fill="#FFFFFF" />
          <path d="M 25 45 C 25 34, 38 36, 44 32 L 50 45 Z" fill="#FFE4E6" />
          <path d="M 75 45 C 75 34, 62 36, 56 32 L 50 45 Z" fill="#FFE4E6" />
          <path d="M 44 22 C 44 14, 56 14, 56 22 C 56 26, 44 26, 44 22" fill="#EF4444" />
          <circle cx="48" cy="20" r="0.5" fill="#FBBF24" />
          <circle cx="52" cy="18" r="0.5" fill="#FBBF24" />
          <circle cx="52" cy="22" r="0.5" fill="#FBBF24" />
          <circle cx="50" cy="64" r="21" fill="#FFF5F5" />
          <circle cx="42" cy="61" r="2.5" fill="#1F2937" />
          <circle cx="58" cy="61" r="2.5" fill="#1F2937" />
          <circle cx="36" cy="65" r="4" fill="#FECDD3" />
          <circle cx="64" cy="65" r="4" fill="#FECDD3" />
          <path d="M 48 68 Q 50 71, 52 68" stroke="#1F2937" strokeWidth="1.8" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-9":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#EFF6FF" />
          <path d="M 50 45 C 28 45, 26 15, 42 22 C 50 25, 50 32, 50 45 Z" fill="#78350F" />
          <path d="M 50 45 C 72 45, 74 15, 58 22 C 50 25, 50 32, 50 45 Z" fill="#78350F" />
          <path d="M 50 45 C 32 45, 30 18, 43 24 C 50 27, 50 34, 50 45 Z" fill="#92400E" />
          <path d="M 50 45 C 68 45, 70 18, 57 24 C 50 27, 50 34, 50 45 Z" fill="#92400E" />
          <rect x="33" y="25" width="4" height="2" fill="#FFFFFF" />
          <rect x="63" y="25" width="4" height="2" fill="#FFFFFF" />
          <rect x="48" y="32" width="4" height="2" fill="#FFFFFF" />
          <circle cx="50" cy="64" r="21" fill="#FFEDD5" />
          <circle cx="43" cy="62" r="5" fill="none" stroke="#78350F" strokeWidth="2" />
          <circle cx="57" cy="62" r="5" fill="none" stroke="#78350F" strokeWidth="2" />
          <line x1="48" y1="62" x2="52" y2="62" stroke="#78350F" strokeWidth="2" />
          <circle cx="43" cy="62" r="1.5" fill="#1F2937" />
          <circle cx="57" cy="62" r="1.5" fill="#1F2937" />
          <circle cx="36" cy="66" r="3" fill="#93C5FD" />
          <circle cx="64" cy="66" r="3" fill="#93C5FD" />
          <path d="M 47 68 Q 50 71, 53 68" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    case "char-10":
      return (
        <svg viewBox="0 0 100 100" className="w-full h-full">
          <circle cx="50" cy="50" r="50" fill="#F0FDF4" />
          <polygon points="15,48 50,15 85,48" fill="#B45309" />
          <polygon points="20,48 50,20 80,48" fill="#FEE2E2" />
          <path d="M 18 46 Q 34 50, 50 46 Q 66 50, 82 46" stroke="#10B981" strokeWidth="6" strokeLinecap="round" fill="none" />
          <path d="M 22 49 Q 50 54, 78 49" stroke="#FBBF24" strokeWidth="5" strokeLinecap="round" fill="none" />
          <circle cx="50" cy="65" r="20" fill="#FFEDD5" />
          <circle cx="42" cy="62" r="2.5" fill="#1F2937" />
          <circle cx="58" cy="62" r="2.5" fill="#1F2937" />
          <circle cx="36" cy="66" r="3.5" fill="#86EFAC" />
          <circle cx="64" cy="66" r="3.5" fill="#86EFAC" />
          <path d="M 47 68 Q 50 71, 53 68" stroke="#1F2937" strokeWidth="2" strokeLinecap="round" fill="none" />
        </svg>
      );
    default:
      return null;
  }
}

interface MyTabProps {
  user: UserProfile | null;
  bakeries: Bakery[];
  onOpenAuth: () => void;
  onLogout: () => void;
  onDeleteAccount: () => void; // 회원 탈퇴 콜백
  onSelectBakeryOnMap: (bakery: Bakery) => void;
  onSelectBakeryDetail: (bakery: Bakery) => void;
  onUpdateUserLists: (lists: CustomList[]) => void;
  onUpdateProfile: (updatedFields: Partial<UserProfile>) => void;
}

export default function MyTab({ 
  user, 
  bakeries, 
  onOpenAuth, 
  onLogout,
  onDeleteAccount,
  onSelectBakeryOnMap,
  onSelectBakeryDetail,
  onUpdateUserLists,
  onUpdateProfile
}: MyTabProps) {
  const [activeSubTab, setActiveSubTab] = useState<"보관함" | "빵지리스트" | "내활동">("보관함");
  const [activityType, setActivityType] = useState<"written" | "liked">("written");
  const [allPosts, setAllPosts] = useState<any[]>([]);
  const [postsLoading, setPostsLoading] = useState(false);
  
  // Expanded comments & Comment texts tracker inside MyTab
  const [expandedComments, setExpandedComments] = useState<{ [postId: string]: boolean }>({});
  const [commentTexts, setCommentTexts] = useState<{ [postId: string]: string }>({});

  const fetchAllPosts = async () => {
    if (!user) return;
    setPostsLoading(true);
    try {
      const response = await fetch("/api/posts");
      if (response.ok) {
        const data = await response.json();
        setAllPosts(data);
      }
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setPostsLoading(false);
    }
  };

  useEffect(() => {
    fetchAllPosts();
  }, [user?.uid]);

  const handleLikePost = async (postId: string) => {
    if (!user) {
      onOpenAuth();
      return;
    }

    try {
      const response = await fetch(`/api/posts/${postId}/like`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ userId: user.uid })
      });

      const data = await response.json();
      if (response.ok) {
        setAllPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: data.likes } : p));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleDeletePost = async (postId: string) => {
    if (!window.confirm("이 소중한 게시글을 정말로 삭제할까요?")) return;

    try {
      const response = await fetch(`/api/posts/${postId}`, {
        method: "DELETE",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ authorId: user?.uid || "anonymous" })
      });

      if (response.ok) {
        setAllPosts(prev => prev.filter(p => p.id !== postId));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const handleCreateComment = async (postId: string, e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }

    const text = commentTexts[postId];
    if (!text || !text.trim()) return;

    try {
      const response = await fetch(`/api/posts/${postId}/comments`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          content: text,
          authorId: user.uid,
          authorNickname: user.nickname
        })
      });

      const data = await response.json();
      if (response.ok) {
        setAllPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return { ...p, comments: [...p.comments, data] };
          }
          return p;
        }));
        setCommentTexts(prev => ({ ...prev, [postId]: "" }));
        setExpandedComments(prev => ({ ...prev, [postId]: true }));
      }
    } catch (err) {
      console.error(err);
    }
  };

  const toggleComments = (postId: string) => {
    setExpandedComments(prev => ({ ...prev, [postId]: !prev[postId] }));
  };

  const handleCommentTextChange = (postId: string, text: string) => {
    setCommentTexts(prev => ({ ...prev, [postId]: text }));
  };

  const formatTime = (isoStr: string) => {
    try {
      const date = new Date(isoStr);
      const diffMs = Date.now() - date.getTime();
      const diffMins = Math.floor(diffMs / 60000);
      const diffHours = Math.floor(diffMins / 60);
      const diffDays = Math.floor(diffHours / 24);

      if (diffMins < 1) return "방금 전";
      if (diffMins < 60) return `${diffMins}분 전`;
      if (diffHours < 24) return `${diffHours}시간 전`;
      return `${diffDays}일 전`;
    } catch {
      return "방금 전";
    }
  };

  const myWrittenPosts = allPosts.filter(p => p.authorId === user?.uid);
  const myLikedPosts = allPosts.filter(p => p.likes?.includes(user?.uid));

  // Avatar & File upload custom state
  const [showAvatarModal, setShowAvatarModal] = useState(false);
  const fileInputRef = useRef<HTMLInputElement>(null);

  // Policy View states
  const [isTermsOpen, setIsTermsOpen] = useState(false);
  const [isPrivacyOpen, setIsPrivacyOpen] = useState(false);

  // New folder collection states
  const [showFolderModal, setShowFolderModal] = useState(false);
  const [newFolderName, setNewFolderName] = useState("");
  const [newFolderDesc, setNewFolderDesc] = useState("");
  const [newFolderPrivate, setNewFolderPrivate] = useState(false);

  // Management folder active state (adding bakery to folder)
  const [selectedFolderForAdd, setSelectedFolderForAdd] = useState<CustomList | null>(null);

  // Copy share link toast
  const [shareToast, setShareToast] = useState("");

  // Share modal states
  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState<{
    title: string;
    description: string;
    bakeryNames: string[];
    id: string;
    emoji: string;
  } | null>(null);

  const isGuest = !user || user.uid.startsWith("guest-");

  if (isGuest) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-hairline rounded-[24px] shadow-xs break-keep">
        <div className="w-16 h-16 rounded-full bg-primary-fixed text-primary flex items-center justify-center mx-auto mb-5 shadow-xs">
          <User size={28} />
        </div>
        <h2 className="font-sans font-bold text-base text-on-surface">로그인이 필요한 서비스입니다</h2>
        <p className="text-xs text-on-surface-variant mt-2.5 max-w-xs mx-auto leading-relaxed font-medium">
          회원 가입 후 단골이 되시면 찜한 빵집 저장, 나만의 컬렉션 분류 폴더 생성, AI 빵비서의 1:1 맞춤 피드백을 전부 누리실 수 있습니다!
        </p>
        <button
          onClick={onOpenAuth}
          className="mt-6 bg-primary text-white font-bold text-xs px-6 py-3 rounded-lg hover:opacity-90 transition-all shadow-xs cursor-pointer active:scale-95"
        >
          간편 회원가입 / 로그인하기
        </button>
      </div>
    );
  }

  // Get user's saved bakeries objects
  const savedBakeriesList = bakeries.filter(b => user.savedBakeries.includes(b.id));

  // Handle profile image file upload
  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    // Limit file size to 2MB to keep base64 storage compact
    if (file.size > 2 * 1024 * 1024) {
      alert("이미지 크기는 최대 2MB까지 허용됩니다.");
      return;
    }

    const reader = new FileReader();
    reader.onload = (event) => {
      const dataUrl = event.target?.result as string;
      if (dataUrl) {
        onUpdateProfile({ profileImage: dataUrl });
        setShowAvatarModal(false);
      }
    };
    reader.readAsDataURL(file);
  };

  const handleAvatarSelect = (avatarId: string) => {
    onUpdateProfile({ profileImage: avatarId });
    setShowAvatarModal(false);
  };

  // Handle folder creation (FEAT-11)
  const handleCreateFolder = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newFolderName.trim()) return;

    const newList: CustomList = {
      id: `list-${Date.now()}`,
      title: newFolderName,
      description: newFolderDesc,
      isPrivate: newFolderPrivate,
      bakeryIds: []
    };

    const updatedLists = [...(user.customLists || []), newList];
    onUpdateUserLists(updatedLists);

    // Reset Form
    setNewFolderName("");
    setNewFolderDesc("");
    setNewFolderPrivate(false);
    setShowFolderModal(false);
  };

  const handleDeleteFolder = (listId: string, title?: string) => {
    if (!user) return;
    const targetList = (user.customLists || []).find(l => l.id === listId || (title && l.title === title));
    const isCourse = targetList?.isCourse;

    const confirmMessage = isCourse
      ? `'${targetList?.title}' AI 추천 코스를 나의 컬렉션에서 삭제할까요?`
      : "이 소중한 빵지 컬렉션을 폴더째로 삭제할까요?";

    if (!window.confirm(confirmMessage)) return;

    const updatedLists = (user.customLists || []).filter(l => {
      if (listId && l.id === listId) return false;
      if (title && l.title === title) return false;
      return true;
    });
    onUpdateUserLists(updatedLists);
  };

  const handleToggleBakeryInFolder = (listId: string, bakeryId: string) => {
    const updatedLists = (user.customLists || []).map(list => {
      if (list.id === listId) {
        const exists = list.bakeryIds.includes(bakeryId);
        return {
          ...list,
          bakeryIds: exists 
            ? list.bakeryIds.filter(id => id !== bakeryId)
            : [...list.bakeryIds, bakeryId]
        };
      }
      return list;
    });
    onUpdateUserLists(updatedLists);
  };

  const handleShareFolder = (list: CustomList) => {
    const names = list.bakeryIds.map(bId => {
      const bObj = bakeries.find(b => b.id === bId);
      return bObj ? bObj.name : "";
    }).filter(Boolean);

    setShareData({
      title: list.title,
      description: list.description || "나만의 소중한 빵지순례 컬렉션",
      bakeryNames: names,
      id: list.id,
      emoji: "📂"
    });
    setShareModalOpen(true);
  };

  return (
    <div className="max-w-5xl mx-auto space-y-6 relative">
      
      {shareToast && (
        <div className="fixed top-5 left-1/2 -translate-x-1/2 bg-primary text-white px-5 py-3 rounded-xl border border-hairline text-xs font-semibold shadow-lg z-[2000] flex items-center gap-2 animate-bounce">
          <Check size={14} className="text-white" />
          <span>{shareToast}</span>
        </div>
      )}

      <div className="flex flex-col lg:grid lg:grid-cols-12 gap-6 items-start w-full">
        {/* User Info Header Card (Left Sidebar - occupies 25% of grid width) */}
        <div className="lg:col-span-3 w-full bg-white border border-hairline rounded-[24px] p-3 sm:p-5 shadow-xs flex flex-row sm:flex-row lg:flex-col items-center justify-between lg:justify-center gap-2 sm:gap-4 lg:gap-5 shrink-0 h-[20vh] max-h-[20vh] sm:h-auto sm:max-h-none overflow-hidden select-none">
          <div className="flex flex-row sm:flex-row lg:flex-col items-center gap-3 w-auto sm:w-auto lg:w-full min-w-0">
            {/* Custom Profile Image circle with Hover effect */}
            <div 
              onClick={() => setShowAvatarModal(true)}
              className="group relative w-11 h-11 sm:w-16 sm:h-16 rounded-full border border-hairline flex items-center justify-center shadow-xs cursor-pointer overflow-hidden bg-primary-fixed transition-all hover:scale-105 active:scale-95 shrink-0"
              title="프로필 이미지 변경"
            >
              {user.profileImage ? (
                user.profileImage.startsWith("char-") ? (
                  <div className="w-full h-full p-1 bg-white">
                    {renderAvatarSvg(user.profileImage)}
                  </div>
                ) : (
                  <img 
                    src={user.profileImage} 
                    alt={user.nickname} 
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                    }}
                    className="w-full h-full object-cover" 
                  />
                )
              ) : (
                <span className="text-primary font-bold text-xs sm:text-sm tracking-tight uppercase">
                  {user.nickname.substring(0, 2).toUpperCase()}
                </span>
              )}
              {/* Hover Camera Overlay */}
              <div className="absolute inset-0 bg-black/40 opacity-0 group-hover:opacity-100 transition-opacity flex flex-col items-center justify-center text-white text-[8px] sm:text-[9px] font-bold">
                <Camera size={12} className="mb-0.5" />
                <span>변경</span>
              </div>
            </div>

            <div className="text-left sm:text-left lg:text-center break-keep min-w-0 flex-1">
              <div className="flex flex-wrap items-center justify-start lg:justify-center gap-1">
                <h2 className="font-sans font-bold text-xs sm:text-base text-on-surface truncate">{user.nickname}</h2>
                <span className="text-[8px] sm:text-[9px] font-mono font-bold text-on-secondary-container bg-secondary-container px-1.5 sm:px-2.5 py-0.5 rounded-full border border-secondary/20 uppercase tracking-wider shrink-0">
                  단골
                </span>
              </div>
              <div className="flex flex-wrap gap-1 mt-1 justify-start lg:justify-center max-h-[22px] sm:max-h-none overflow-hidden">
                {user.preferredBread.slice(0, 2).map(cat => (
                  <span key={cat} className="text-[8px] sm:text-[9px] font-bold bg-surface-container-low text-on-surface border border-hairline px-1.5 py-0.5 rounded-md shrink-0">
                    # {cat}
                  </span>
                ))}
              </div>
            </div>
          </div>

          {/* 내 활동 요약 메트릭스 (작성한 글 수, 좋아요 누른 글 수) */}
          <div className="flex items-center gap-2 sm:gap-6 lg:gap-4 bg-surface-container-low border border-hairline rounded-[18px] p-2 sm:p-2.5 px-2.5 sm:px-5 lg:px-3 shrink-0 w-auto sm:w-auto lg:w-full justify-around sm:justify-start lg:justify-around min-w-[110px] sm:min-w-0">
            <button 
              onClick={() => {
                setActiveSubTab("내활동");
                setActivityType("written");
              }}
              className="flex flex-col items-center gap-0.5 cursor-pointer group active:scale-95 transition-all text-center"
              title="내가 작성한 커뮤니티 글 보기"
            >
              <span className="text-[8px] sm:text-[10px] font-bold text-on-surface-variant group-hover:text-primary transition-colors">작성글</span>
              <span className="text-xs sm:text-sm font-black text-primary font-mono">{myWrittenPosts.length}개</span>
            </button>
            
            <div className="w-px h-5 sm:h-6 bg-hairline" />
            
            <button 
              onClick={() => {
                setActiveSubTab("내활동");
                setActivityType("liked");
              }}
              className="flex flex-col items-center gap-0.5 cursor-pointer group active:scale-95 transition-all text-center"
              title="내가 좋아요 누른 글 보기"
            >
              <span className="text-[8px] sm:text-[10px] font-bold text-on-surface-variant group-hover:text-primary transition-colors">좋아요</span>
              <span className="text-xs sm:text-sm font-black text-primary font-mono">{myLikedPosts.length}개</span>
            </button>
          </div>
        </div>

        {/* Right main panel (occupies 75% of grid width) */}
        <div className="lg:col-span-9 w-full space-y-6">
          {/* Profile Sections Sub tabs */}
      <div className="grid grid-cols-3 gap-1.5 border-b border-hairline pb-2">
        <button
          onClick={() => setActiveSubTab("보관함")}
          className={`text-[11px] sm:text-xs font-bold py-2.5 rounded-lg border cursor-pointer transition-all text-center ${
            activeSubTab === "보관함" 
              ? "bg-primary text-white border-primary shadow-xs" 
              : "bg-white text-on-surface-variant border-hairline hover:bg-surface-container-low"
          }`}
        >
          보관함 ({user.savedBakeries.length}곳)
        </button>

        <button
          onClick={() => setActiveSubTab("빵지리스트")}
          className={`text-[11px] sm:text-xs font-bold py-2.5 rounded-lg border cursor-pointer transition-all text-center ${
            activeSubTab === "빵지리스트" 
              ? "bg-primary text-white border-primary shadow-xs" 
              : "bg-white text-on-surface-variant border-hairline hover:bg-surface-container-low"
          }`}
        >
          컬렉션 ({user.customLists?.length || 0})
        </button>

        <button
          onClick={() => setActiveSubTab("내활동")}
          className={`text-[11px] sm:text-xs font-bold py-2.5 rounded-lg border cursor-pointer transition-all text-center ${
            activeSubTab === "내활동" 
              ? "bg-primary text-white border-primary shadow-xs" 
              : "bg-white text-on-surface-variant border-hairline hover:bg-surface-container-low"
          }`}
        >
          내 활동 ({myWrittenPosts.length + myLikedPosts.length})
        </button>
      </div>

      {/* Tab 1: Saved Bakeries List (FEAT-07) */}
      {activeSubTab === "보관함" && (
        <div className="space-y-4">
          {savedBakeriesList.length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-hairline rounded-2xl text-xs text-on-surface-variant break-keep font-bold">
              하트 토글을 눌러 첫 소중한 관심 베이커리를 저장해 보세요! 🥐❤️
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {savedBakeriesList.map(bakery => (
                <div 
                  key={bakery.id}
                  className="bg-white border border-hairline rounded-2xl overflow-hidden flex flex-col justify-between shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-200"
                >
                  <div 
                    onClick={() => onSelectBakeryDetail(bakery)}
                    className="p-4 flex gap-3 cursor-pointer hover:bg-surface-container-low/30 transition-colors"
                    title="선택 시 베이커리 상세 페이지로 이동합니다"
                  >
                    <img 
                      src={bakery.image} 
                      alt={bakery.name}
                      referrerPolicy="no-referrer"
                      onError={(e) => {
                        e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                      }}
                      className="w-16 h-16 object-cover rounded-lg shrink-0 border border-hairline"
                    />
                    <div className="min-w-0 flex-1">
                      <div className="flex items-center justify-between gap-1">
                        <h4 className="text-xs font-bold text-on-surface truncate">{bakery.name}</h4>
                        <span className="text-[9px] font-bold text-primary shrink-0 flex items-center">
                          상세보기 <ChevronRight size={10} />
                        </span>
                      </div>
                      <p className="text-[10px] text-on-surface-variant mt-0.5 truncate">{bakery.address}</p>
                      <div className="flex flex-wrap gap-1 mt-2">
                        {bakery.categories.map(c => (
                          <span key={c} className="text-[8px] font-bold text-secondary bg-secondary-container px-1.5 py-0.5 rounded-sm">
                            {c}
                          </span>
                        ))}
                      </div>
                    </div>
                  </div>

                  <div className="px-4 py-3 bg-surface-container-low border-t border-hairline flex justify-between items-center text-xs">
                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        setSelectedFolderForAdd(selectedFolderForAdd?.id === bakery.id ? null : { id: "temp", title: "빵집 리스트 분류 추가", description: "", isPrivate: false, bakeryIds: [bakery.id] });
                      }}
                      className="text-[10px] text-on-surface hover:text-primary font-bold flex items-center gap-1 transition-colors cursor-pointer"
                    >
                      <FolderHeart size={12} />
                      <span>컬렉션 분류 지정</span>
                    </button>

                    <button
                      onClick={(e) => {
                        e.stopPropagation();
                        onSelectBakeryOnMap(bakery);
                      }}
                      className="text-[10px] font-bold text-primary hover:underline flex items-center gap-0.5 transition-all cursor-pointer"
                    >
                      <span>지도에서 가기</span>
                      <ChevronRight size={12} />
                    </button>
                  </div>

                  {/* Folder Selector Inline Drawer */}
                  {selectedFolderForAdd?.bakeryIds.includes(bakery.id) && (
                    <div className="bg-white border-t border-hairline p-4 text-xs">
                      <span className="text-[9px] font-mono font-bold text-on-surface-variant block mb-2 uppercase tracking-wider">나의 빵지 폴더에 추가/삭제</span>
                      {(user.customLists || []).length === 0 ? (
                        <p className="text-[10px] text-on-surface-variant italic break-keep font-semibold">생성된 빵지 폴더가 없습니다. 먼저 폴더를 생성해주세요.</p>
                      ) : (
                        <div className="flex flex-wrap gap-1.5">
                           {(user.customLists || []).map(folder => {
                            const isAdded = folder.bakeryIds.includes(bakery.id);
                            return (
                              <button
                                key={folder.id}
                                onClick={() => handleToggleBakeryInFolder(folder.id, bakery.id)}
                                className={`text-[10px] font-bold px-2.5 py-1.5 rounded-md border transition-colors flex items-center gap-1 cursor-pointer ${
                                  isAdded 
                                    ? "bg-secondary-container border-secondary/20 text-on-secondary-container" 
                                    : "bg-white border-hairline text-on-surface hover:bg-surface-container-low"
                                }`}
                              >
                                <span>{folder.title}</span>
                                {isAdded && <Check size={10} />}
                              </button>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 2: Custom Collection folders lists (FEAT-11) */}
      {activeSubTab === "빵지리스트" && (
        <div className="space-y-4">
          <div className="flex justify-between items-center">
            <h3 className="text-[10px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">나의 빵지 컬렉션 리스트</h3>
            <button
              onClick={() => setShowFolderModal(true)}
              className="text-xs font-bold text-primary bg-primary-fixed hover:bg-surface-container-high px-3.5 py-1.5 rounded-full border border-hairline transition-all flex items-center gap-1.5 cursor-pointer active:scale-95"
            >
              <FolderPlus size={13} />
              <span>새 폴더 만들기</span>
            </button>
          </div>

          {(user.customLists || []).length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-hairline rounded-2xl text-xs text-on-surface-variant font-bold break-keep">
              만들어진 나만의 빵지 순례 리스트가 없습니다. 새 폴더를 만들어서 친구들에게 공유해 보세요! 🗺️✨
            </div>
          ) : (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              {(user.customLists || []).map(list => (
                <div 
                  key={list.id} 
                  className="bg-white border border-hairline rounded-2xl p-4 sm:p-5 shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-200"
                >
                  <div className="flex flex-col sm:flex-row sm:items-center justify-between border-b border-hairline pb-3 mb-3.5 gap-2.5">
                    <div>
                      <div className="flex flex-wrap items-center gap-1.5">
                        <h4 className="text-xs sm:text-sm font-bold text-on-surface">{list.title}</h4>
                        {list.isCourse ? (
                          <span className="text-[8px] font-mono font-bold text-primary bg-primary-container px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 shrink-0">
                            <Sparkles size={8} />
                            <span>AI 추천 코스</span>
                          </span>
                        ) : list.isPrivate ? (
                          <span className="text-[8px] font-bold text-on-surface bg-surface-container-high px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 shrink-0">
                            <Lock size={8} />
                            <span>나만보기</span>
                          </span>
                        ) : (
                          <span className="text-[8px] font-mono font-bold text-on-secondary-container bg-secondary-container px-1.5 py-0.5 rounded-sm flex items-center gap-0.5 shrink-0">
                            <Unlock size={8} />
                            <span>공개</span>
                          </span>
                        )}
                      </div>
                      <p className="text-[10px] text-on-surface-variant mt-1.5 font-medium break-keep">{list.description || "등록된 설명이 없습니다."}</p>
                    </div>

                    <div className="flex items-center gap-1 self-end sm:self-center">
                      <button
                        onClick={() => handleShareFolder(list)}
                        className="p-1.5 hover:bg-surface-container-low text-primary rounded-lg transition-colors cursor-pointer"
                        title="공유 링크 복사"
                      >
                        <Share2 size={13} />
                      </button>
                      <button
                        onClick={() => handleDeleteFolder(list.id, list.title)}
                        className="p-1.5 hover:bg-red-50 text-red-600 rounded-lg transition-colors cursor-pointer"
                        title="폴더 삭제"
                      >
                        <Trash2 size={13} />
                      </button>
                    </div>
                  </div>

                  {/* Included bakeries inside the list */}
                  {list.bakeryIds.length === 0 ? (
                    <p className="text-[10px] text-on-surface-variant italic break-keep font-semibold">아직 이 리스트에 포함된 빵집이 없습니다. 보관함 탭에서 추가해 주세요!</p>
                  ) : (
                    <div className="space-y-2">
                      {list.bakeryIds.map(bid => {
                        const bObj = bakeries.find(b => b.id === bid);
                        if (!bObj) return null;
                        return (
                          <div key={bid} className="flex flex-col sm:flex-row sm:items-center justify-between gap-2.5 p-2.5 bg-white rounded-xl border border-hairline shadow-xs hover:border-primary/40 transition-all duration-200">
                            <div className="flex items-center gap-2 min-w-0">
                              <MapPin size={12} className="text-secondary shrink-0" />
                              <div className="min-w-0 flex flex-wrap items-center gap-x-1.5 gap-y-0.5">
                                <span 
                                  onClick={() => onSelectBakeryDetail(bObj)}
                                  className="font-bold text-xs text-on-surface hover:text-primary hover:underline cursor-pointer transition-all"
                                  title="상세보기"
                                >
                                  {bObj.name}
                                </span>
                                <span className="text-[9px] text-on-surface-variant font-medium">({bObj.categories.slice(0, 2).join(", ")})</span>
                              </div>
                            </div>
                            <div className="flex items-center justify-end gap-3.5 shrink-0 border-t sm:border-t-0 pt-2 sm:pt-0 border-dashed border-hairline/60">
                              <button
                                onClick={() => onSelectBakeryOnMap(bObj)}
                                className="text-[10px] font-bold text-on-surface-variant hover:text-primary transition-colors cursor-pointer"
                              >
                                지도 이동
                              </button>
                              <button
                                onClick={() => handleToggleBakeryInFolder(list.id, bid)}
                                className="p-1 hover:bg-red-50 text-red-500 rounded-md transition-colors cursor-pointer"
                                title="폴더에서 제외"
                              >
                                <X size={12} />
                              </button>
                            </div>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              ))}
            </div>
          )}
        </div>
      )}

      {/* Tab 3: My Community Activities */}
      {activeSubTab === "내활동" && (
        <div className="space-y-4">
          <div className="flex items-center justify-between border-b border-hairline pb-2.5">
            <div className="flex gap-2.5 bg-surface-container-low p-1 rounded-xl border border-hairline">
              <button
                onClick={() => setActivityType("written")}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activityType === "written" 
                    ? "bg-white text-primary shadow-xs font-black" 
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                내가 작성한 글 ({myWrittenPosts.length})
              </button>
              <button
                onClick={() => setActivityType("liked")}
                className={`text-xs font-bold px-3 py-1.5 rounded-lg transition-all cursor-pointer ${
                  activityType === "liked" 
                    ? "bg-white text-primary shadow-xs font-black" 
                    : "text-on-surface-variant hover:text-on-surface"
                }`}
              >
                좋아요 누른 글 ({myLikedPosts.length})
              </button>
            </div>
            
            <button
              onClick={fetchAllPosts}
              className="text-[10px] font-bold text-on-surface border border-hairline bg-white hover:bg-surface-container-low px-2.5 py-1.5 rounded-lg cursor-pointer animate-pulse"
            >
              새로고침 🔄
            </button>
          </div>

          {postsLoading ? (
            <div className="text-center py-12 text-xs text-on-surface-variant italic font-bold">
              내 활동 기록을 불러오는 중입니다...
            </div>
          ) : (activityType === "written" ? myWrittenPosts : myLikedPosts).length === 0 ? (
            <div className="text-center py-16 bg-white border border-dashed border-hairline rounded-2xl text-xs text-on-surface-variant font-bold break-keep">
              {activityType === "written" 
                ? "아직 작성한 게시글이 없습니다. 커뮤니티 탭에서 동네 주민들과 첫 수다를 나누어 보세요! 💬" 
                : "아직 좋아요를 누른 글이 없습니다. 유익한 정보 글에 하트를 남겨 보세요! ❤️"
              }
            </div>
          ) : (
            <div className="space-y-4">
              {(activityType === "written" ? myWrittenPosts : myLikedPosts).map(post => {
                const isLiked = user && post.likes?.includes(user.uid);
                const isAuthor = user && post.authorId === user.uid;
                const isCommentsOpen = expandedComments[post.id];

                return (
                  <div key={post.id} className="bg-white border border-hairline rounded-2xl overflow-hidden shadow-xs hover:border-primary/40 hover:shadow-sm transition-all duration-200 animate-slide-up">
                    {/* Post Header */}
                    <div className="p-4 sm:p-5 flex justify-between items-start">
                      <div>
                        <div className="flex items-center gap-2">
                          <span className={`text-[8px] font-mono font-bold px-2 py-0.5 rounded-full uppercase border tracking-wider ${
                            post.category === "빵수다" 
                              ? "text-secondary bg-secondary-container border-secondary/20" 
                              : "text-primary bg-primary-fixed border-primary/20"
                          }`}>
                            {post.category}
                          </span>
                          <span className="text-xs font-bold text-on-surface">{post.authorNickname}</span>
                        </div>
                        <h3 className="font-sans font-bold text-xs sm:text-sm text-on-surface mt-2.5 break-keep">{post.title}</h3>
                      </div>

                      <div className="flex items-center gap-2 text-on-surface-variant text-[10px] font-bold shrink-0">
                        <Clock size={11} />
                        <span>{formatTime(post.createdAt)}</span>
                        
                        {isAuthor && (
                          <button 
                            onClick={() => handleDeletePost(post.id)}
                            className="p-1 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors ml-1 cursor-pointer"
                            title="글 삭제"
                          >
                            <Trash2 size={12} />
                          </button>
                        )}
                      </div>
                    </div>

                    {/* Post Content */}
                    <div className="px-4 sm:px-5 pb-4 text-xs text-on-surface leading-relaxed whitespace-pre-wrap break-keep font-medium">
                      {post.content}
                    </div>

                    {/* Post Actions */}
                    <div className="px-4 sm:px-5 py-3 bg-surface-container-low border-t border-hairline flex items-center justify-between text-xs font-bold text-on-surface-variant">
                      <div className="flex gap-4">
                        <button 
                          onClick={() => handleLikePost(post.id)}
                          className={`flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer ${isLiked ? "text-primary font-bold" : ""}`}
                        >
                          <Heart size={13} fill={isLiked ? "#fc4c02" : "none"} className={isLiked ? "text-primary border-none" : ""} />
                          <span>{post.likes?.length || 0}</span>
                        </button>

                        <button 
                          onClick={() => toggleComments(post.id)}
                          className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                        >
                          <MessageCircle size={13} />
                          <span>{post.comments?.length || 0}</span>
                        </button>
                      </div>

                      <button 
                        onClick={() => toggleComments(post.id)}
                        className="hover:text-primary text-[11px] flex items-center gap-0.5 cursor-pointer font-bold"
                      >
                        <span>댓글 {isCommentsOpen ? "접기" : "보기"}</span>
                        {isCommentsOpen ? <ChevronUp size={11} /> : <ChevronDown size={11} />}
                      </button>
                    </div>

                    {/* Expanded Comments Section */}
                    {isCommentsOpen && (
                      <div className="bg-surface-container-low border-t border-hairline p-4 sm:p-5 space-y-3">
                        {post.comments && post.comments.length > 0 && (
                          <div className="space-y-2.5">
                            {post.comments.map((comment: any) => (
                              <div key={comment.id} className="text-xs pb-2 border-b border-hairline last:border-0">
                                <div className="flex items-center justify-between mb-1">
                                  <span className="font-bold text-on-surface">{comment.authorNickname}</span>
                                  <span className="text-[10px] text-on-surface-variant font-bold">{formatTime(comment.createdAt)}</span>
                                </div>
                                <p className="text-on-surface pl-0.5 break-keep font-medium">{comment.content}</p>
                              </div>
                            ))}
                          </div>
                        )}

                        {/* Write comment form */}
                        <form onSubmit={(e) => handleCreateComment(post.id, e)} className="flex gap-2 pt-2">
                          <input
                            type="text"
                            value={commentTexts[post.id] || ""}
                            onChange={e => handleCommentTextChange(post.id, e.target.value)}
                            placeholder="댓글을 남겨 소통해 보세요..."
                            className="grow bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg px-3 py-2 text-xs transition-colors font-medium"
                          />
                          <button
                            type="submit"
                            disabled={!(commentTexts[post.id] || "").trim()}
                            className="p-2.5 bg-primary text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-40 cursor-pointer active:scale-95"
                          >
                            <Send size={11} />
                          </button>
                        </form>
                      </div>
                    )}
                  </div>
                );
              })}
            </div>
          )}
        </div>
      )}

      {/* New Folder Creation Modal Popup (FEAT-11) */}
      {showFolderModal && (
        <div className="fixed inset-0 bg-black/35 backdrop-blur-[2px] flex items-center justify-center z-[1000] p-4 animate-fade-in">
          <form onSubmit={handleCreateFolder} className="bg-white border border-hairline w-full max-w-sm rounded-[24px] p-5 relative shadow-xl space-y-4">
            <div className="flex items-center justify-between border-b border-hairline pb-3 mb-1">
              <h4 className="font-sans font-bold text-sm text-on-surface">새로운 빵지 리스트 폴더</h4>
              <button 
                type="button" 
                onClick={() => setShowFolderModal(false)}
                className="p-1 hover:bg-surface-container-low rounded-full text-on-surface-variant cursor-pointer"
              >
                <X size={15} />
              </button>
            </div>

            <div className="space-y-3">
              <div>
                <label className="block text-[9px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">폴더명</label>
                <input
                  type="text"
                  required
                  value={newFolderName}
                  onChange={e => setNewFolderName(e.target.value)}
                  placeholder="예: 마포구 극상의 크루아상 탐험대"
                  className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg p-2.5 text-xs transition-colors font-bold"
                />
              </div>

              <div>
                <label className="block text-[9px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">간단한 설명</label>
                <textarea
                  rows={2}
                  value={newFolderDesc}
                  onChange={e => setNewFolderDesc(e.target.value)}
                  placeholder="폴더에 대한 간단한 기획 의도나 설명을 적어주세요."
                  className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg p-2.5 text-xs transition-colors resize-none font-medium"
                />
              </div>

              <div className="flex items-center justify-between p-2.5 bg-white border border-hairline rounded-xl">
                <span className="text-xs text-on-surface font-bold flex items-center gap-1.5">
                  <Lock size={12} className="text-on-surface-variant" />
                  <span>나만 보기 비공개 설정</span>
                </span>
                <input
                  type="checkbox"
                  checked={newFolderPrivate}
                  onChange={e => setNewFolderPrivate(e.target.checked)}
                  className="w-4 h-4 text-primary border-hairline focus:ring-primary rounded-sm focus:outline-hidden cursor-pointer"
                />
              </div>
            </div>

            <div className="flex gap-2 pt-2">
              <button
                type="button"
                onClick={() => setShowFolderModal(false)}
                className="w-1/2 border border-hairline text-on-surface text-xs font-bold py-2.5 rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors"
              >
                취소
              </button>
              <button
                type="submit"
                disabled={!newFolderName.trim()}
                className="w-1/2 bg-primary text-white text-xs font-bold py-2.5 rounded-lg hover:opacity-90 transition-all shadow-xs cursor-pointer active:scale-95"
              >
                생성 완료
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Profile Image & Avatar Customize Modal */}
      {showAvatarModal && (
        <div className="fixed inset-0 bg-black/45 backdrop-blur-[2px] flex items-center justify-center z-[1000] p-4 animate-fade-in break-keep">
          <div className="bg-white border border-hairline w-full max-w-md rounded-[28px] p-6 relative shadow-2xl space-y-5">
            
            {/* Header */}
            <div className="flex items-center justify-between border-b border-hairline pb-3">
              <div>
                <h4 className="font-sans font-bold text-sm text-on-surface">프로필 이미지 변경</h4>
                <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">귀여운 빵순이 캐릭터 또는 내 이미지를 선택하세요</p>
              </div>
              <button 
                type="button" 
                onClick={() => setShowAvatarModal(false)}
                className="p-1.5 hover:bg-surface-container-low rounded-full text-on-surface-variant cursor-pointer"
              >
                <X size={16} />
              </button>
            </div>

            {/* Device Native File Upload Trigger */}
            <div className="bg-surface-container-lowest border border-hairline p-4 rounded-2xl flex flex-col items-center justify-center text-center gap-2.5">
              <div className="w-10 h-10 rounded-full bg-primary-fixed text-primary flex items-center justify-center shadow-xs">
                <Upload size={18} />
              </div>
              <div>
                <p className="text-xs font-bold text-on-surface">컴퓨터 또는 휴대폰에서 사진 선택</p>
                <p className="text-[10px] text-on-surface-variant font-medium mt-0.5">JPEG, PNG 등 이미지 파일 업로드 (최대 2MB)</p>
              </div>
              <input 
                type="file" 
                ref={fileInputRef}
                onChange={handleFileUpload}
                accept="image/*"
                className="hidden" 
              />
              <button
                type="button"
                onClick={() => fileInputRef.current?.click()}
                className="bg-primary text-white font-bold text-[10px] px-4 py-2 rounded-lg hover:opacity-90 transition-all cursor-pointer shadow-xs active:scale-95"
              >
                파일 찾아보기
              </button>
            </div>

            {/* Divider */}
            <div className="relative flex py-1 items-center">
              <div className="flex-grow border-t border-hairline"></div>
              <span className="flex-shrink mx-4 text-[9px] font-mono font-bold text-on-surface-variant uppercase tracking-wider">또는 빵순이 캐릭터 선택 (10종)</span>
              <div className="flex-grow border-t border-hairline"></div>
            </div>

            {/* 10 Cute Character Grid */}
            <div className="grid grid-cols-5 gap-2.5 max-h-[220px] overflow-y-auto pr-1">
              {CHARACTERS.map(char => {
                const isSelected = user.profileImage === char.id;
                return (
                  <button
                    key={char.id}
                    onClick={() => handleAvatarSelect(char.id)}
                    type="button"
                    className={`flex flex-col items-center p-2 rounded-xl transition-all border cursor-pointer ${
                      isSelected 
                        ? "border-primary bg-primary-fixed/30 ring-1 ring-primary" 
                        : "border-hairline bg-surface-container-lowest hover:border-primary/40 hover:bg-surface-container-low"
                    }`}
                  >
                    <div className="w-10 h-10 rounded-full overflow-hidden mb-1 flex items-center justify-center p-0.5 bg-white shadow-xs shrink-0">
                      {renderAvatarSvg(char.id)}
                    </div>
                    <span className="text-[8px] font-bold text-on-surface truncate w-full text-center" title={char.name}>
                      {char.name}
                    </span>
                  </button>
                );
              })}
            </div>

            {/* Bottom buttons */}
            <div className="flex gap-2 pt-2 border-t border-hairline">
              <button
                type="button"
                onClick={() => setShowAvatarModal(false)}
                className="w-full border border-hairline text-on-surface text-xs font-bold py-2.5 rounded-lg hover:bg-surface-container-low cursor-pointer transition-colors"
              >
                닫기
              </button>
            </div>

          </div>
        </div>
      )}

      {/* 법령 정보 및 회원 탈퇴 (Account Deletion & Policy support) - 극도로 축소되고 연한 디자인 */}
      <div className="pt-5 mt-4 border-t border-hairline/60 flex flex-col items-center justify-between gap-2 text-center px-2">
        <div className="flex flex-wrap items-center justify-center gap-x-3 gap-y-1 text-[9px] text-on-surface-variant/50 font-medium">
          <button
            onClick={() => setIsTermsOpen(true)}
            className="hover:text-primary transition-colors hover:underline cursor-pointer"
          >
            서비스 이용약관
          </button>
          <span className="text-[8px] opacity-30 select-none">|</span>
          <button
            onClick={() => setIsPrivacyOpen(true)}
            className="hover:text-primary transition-colors hover:underline cursor-pointer"
          >
            개인정보처리방침
          </button>
          <span className="text-[8px] opacity-30 select-none">|</span>
          <button
            onClick={() => {
              if (window.confirm("정말로 Bbang Zip 서비스를 탈퇴하시겠습니까?\n탈퇴 즉시 찜한 빵집, 나만의 빵지 순례 리스트 등 모든 단골 데이터가 영구 삭제되며 복구할 수 없습니다.")) {
                onDeleteAccount();
              }
            }}
            className="text-red-500/60 hover:text-red-600 hover:underline cursor-pointer transition-colors"
          >
            단골 탈퇴 신청
          </button>
        </div>
        <p className="text-[8px] text-on-surface-variant/40 text-center font-medium leading-relaxed max-w-xs">
          Bbang Zip은 관련 법령을 준수하며, 탈퇴 즉시 수집된 모든 데이터는 영구 파기됩니다.
        </p>
      </div>

      </div> {/* closing lg:col-span-9 */}
      </div> {/* closing flex flex-col lg:grid lg:grid-cols-12 */}

      {/* Policy Overlays */}
      <TermsDetail isOpen={isTermsOpen} onClose={() => setIsTermsOpen(false)} />
      <PrivacyDetail isOpen={isPrivacyOpen} onClose={() => setIsPrivacyOpen(false)} />

      {shareModalOpen && shareData && (
        <BreadcrumbShareModal
          isOpen={shareModalOpen}
          onClose={() => setShareModalOpen(false)}
          title={shareData.title}
          description={shareData.description}
          bakeryNames={shareData.bakeryNames}
          courseIdOrListId={shareData.id}
          themeEmoji={shareData.emoji}
        />
      )}

    </div>
  );
}

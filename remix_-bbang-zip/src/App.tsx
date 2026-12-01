/**
 * @license
 * SPDX-License-Identifier: Apache-2.0
 */

import React, { useState, useEffect } from "react";
import { 
  Map, 
  Sparkles, 
  MessageSquare, 
  User, 
  Compass, 
  Lock, 
  LogOut,
  ArrowRight,
  Sparkle,
  Menu,
  Grid,
  X,
  ChevronRight,
  Home,
  ArrowUp,
  ArrowLeft
} from "lucide-react";
import type { Session } from "@supabase/supabase-js";
import {
  BakeryStats,
  createProfile,
  deleteMyAccount,
  fetchBakeryStats,
  fetchProfile,
  isGuestUid,
  setBookmark,
  updateProfile,
  upsertRating
} from "./lib/db";
import { Bakery, Course, UserProfile, CustomList } from "./types";
import { supabase } from "./lib/supabase";

// Component imports
import AuthModal from "./components/AuthModal";
import MapTab from "./components/MapTab";
import AiTab from "./components/AiTab";
import CommunityTab from "./components/CommunityTab";
import MyTab from "./components/MyTab";
import HomeTab from "./components/HomeTab";
import BakeryDetail from "./components/BakeryDetail";
import LandingTab from "./components/LandingTab";

export default function App() {
  const [activeTab, setActiveTab] = useState<"landing" | "home" | "map" | "ai" | "community" | "my">("landing");
  const [user, setUser] = useState<UserProfile | null>(null);
  const [bakeries, setBakeries] = useState<Bakery[]>([]);
  const [courses, setCourses] = useState<Course[]>([]);
  const [isAuthModalOpen, setIsAuthModalOpen] = useState(false);
  
  // Depth detail subpage state
  const [selectedDetailedBakery, setSelectedDetailedBakery] = useState<Bakery | null>(null);
  
  // Home forwarding states to map
  const [selectedBakeryForMap, setSelectedBakeryForMap] = useState<Bakery | null>(null);
  const [selectedCourseForMap, setSelectedCourseForMap] = useState<Course | null>(null);
  const [searchQueryFromHome, setSearchQueryFromHome] = useState("");

  // Categories Sidebar toggle state
  const [isSidebarOpen, setIsSidebarOpen] = useState(false);

  const [authChecking, setAuthChecking] = useState(true);

  // Scroll to top state
  const [showScrollTop, setShowScrollTop] = useState(false);

  // Initialize and load bakeries from Express backend
  useEffect(() => {
    fetchBakeries();
  }, []);

  // Monitor scroll for the Back to Top button (visible after 40% scroll height)
  useEffect(() => {
    const handleScroll = () => {
      const scrollTop = window.scrollY || document.documentElement.scrollTop;
      const scrollHeight = document.documentElement.scrollHeight - document.documentElement.clientHeight;
      const scrollPercent = scrollHeight > 0 ? (scrollTop / scrollHeight) * 100 : 0;
      
      if (scrollPercent >= 40) {
        setShowScrollTop(true);
      } else {
        setShowScrollTop(false);
      }
    };

    window.addEventListener("scroll", handleScroll, { passive: true });
    return () => window.removeEventListener("scroll", handleScroll);
  }, []);

  // Ratings and save counts come only from real users (Supabase bakery_stats)
  const applyStats = (list: Bakery[], stats: Record<string, BakeryStats>) =>
    list.map((b) => {
      const s = stats[b.id];
      if (!s) return b;
      return {
        ...b,
        rating: s.ratingCount > 0 ? parseFloat((s.ratingSum / s.ratingCount).toFixed(1)) : 0,
        ratingCount: s.ratingCount,
        bookmarkCount: s.saveCount
      };
    });

  // No query → load the whole catalog. With a query → the server may fetch a
  // not-yet-covered neighbourhood; merge those results into the catalog we hold
  // instead of replacing it (so clearing the search and saved bakeries keep working).
  const fetchBakeries = async (query?: string) => {
    // Catalog and user stats load in parallel
    const url = query ? `/api/bakeries?search=${encodeURIComponent(query)}` : "/api/bakeries";
    const [list, stats] = await Promise.all([
      fetch(url)
        .then(res => (res.ok ? res.json() as Promise<Bakery[]> : []))
        .catch(err => { console.warn("Failed to load bakeries:", err); return [] as Bakery[]; }),
      fetchBakeryStats()
        .catch(err => { console.warn("Failed to load bakery stats:", err); return {} as Record<string, BakeryStats>; }),
    ]);
    const withStats = applyStats(list, stats);

    if (query) {
      setBakeries(prev => {
        const known = new Set(prev.map(b => b.id));
        return [...prev, ...withStats.filter(b => !known.has(b.id))];
      });
    } else {
      setBakeries(withStats);
    }
  };

  const handleRateBakery = async (bakeryId: string, ratingValue: number) => {
    if (!user || isGuestUid(user.uid)) return;
    try {
      await upsertRating(user.uid, bakeryId, ratingValue);
      await fetchBakeries();
    } catch (err) {
      console.error("Failed to save rating:", err);
    }
  };

  // Supabase Auth: load the DB profile whenever the session changes
  useEffect(() => {
    const loadUser = async (session: Session | null) => {
      if (!session) {
        // Keep an active guest session; otherwise signed out
        setUser(prev => (prev && isGuestUid(prev.uid) ? prev : null));
        setAuthChecking(false);
        return;
      }
      try {
        let profile = await fetchProfile(session.user.id);
        if (!profile) {
          await createProfile(session.user);
          profile = await fetchProfile(session.user.id);
        }
        setUser(profile);
      } catch (err) {
        console.error("Failed to load profile:", err);
        setUser(null);
      }
      setAuthChecking(false);
    };

    const { data: { subscription } } = supabase.auth.onAuthStateChange((event, session) => {
      if (event === "TOKEN_REFRESHED" || event === "USER_UPDATED") return;
      // Run DB calls outside the auth callback to avoid supabase-js lock deadlocks
      setTimeout(() => loadUser(session), 0);
    });

    return () => subscription.unsubscribe();
  }, []);

  // Only guest mode goes through here; real logins are picked up by onAuthStateChange
  const handleAuthSuccess = (profile: UserProfile) => {
    setUser(profile);
  };

  // Google Analytics Pageview Tracking Effect
  useEffect(() => {
    if (typeof window !== "undefined" && (window as any).gtag) {
      let pagePath = `/${activeTab}`;
      let pageTitle = `${activeTab.charAt(0).toUpperCase() + activeTab.slice(1)} - Remix BbangZip`;

      if (selectedDetailedBakery) {
        pagePath = `/bakery/${selectedDetailedBakery.id}`;
        pageTitle = `${selectedDetailedBakery.name} - Remix BbangZip`;
      }

      (window as any).gtag("config", "G-QXN8XHL8FK", {
        page_path: pagePath,
        page_title: pageTitle,
      });
    }
  }, [activeTab, selectedDetailedBakery]);

  // Redirect to map if guest tries to access member-only tabs
  useEffect(() => {
    const isGuest = !user || user.uid.startsWith("guest-");
    if (isGuest && (activeTab === "ai" || activeTab === "my")) {
      setActiveTab("map");
      setIsAuthModalOpen(true);
    }
  }, [activeTab, user]);

  const handleTabChange = (tab: "landing" | "home" | "map" | "ai" | "community" | "my") => {
    const isGuest = !user || user.uid.startsWith("guest-");
    if (isGuest && (tab === "ai" || tab === "my")) {
      setIsAuthModalOpen(true);
      return;
    }
    setSelectedDetailedBakery(null); // Reset subpage view when changing tabs
    setActiveTab(tab);
  };

  const handleLogout = async () => {
    try {
      await supabase.auth.signOut();
      setUser(null);
    } catch (err) {
      console.error(err);
      setUser(null);
    }
  };

  // 회원 탈퇴 및 개인정보 영구 파기 (개인정보 보호법 제21조) — auth 계정 삭제 시 모든 데이터 cascade 삭제
  const handleDeleteAccount = async () => {
    if (!user) return;
    if (isGuestUid(user.uid)) {
      setUser(null);
      setActiveTab("map");
      return;
    }

    try {
      await deleteMyAccount();
      setUser(null);
      setActiveTab("map");
      alert("Bbang Zip 단골 탈퇴 및 개인정보 파기 처리가 안전하게 완료되었습니다.");
    } catch (err) {
      console.error("Account delete error:", err);
      alert("탈퇴 처리 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요.");
    }
  };

  // Bookmark toggling (FEAT-07) — optimistic update, rolled back on failure
  const handleToggleBookmark = async (bakeryId: string) => {
    if (!user || isGuestUid(user.uid)) {
      setIsAuthModalOpen(true);
      return;
    }

    const hasSaved = user.savedBakeries.includes(bakeryId);
    const delta = hasSaved ? -1 : 1;
    const adjustCount = (d: number) =>
      setBakeries(prev => prev.map(b =>
        b.id === bakeryId ? { ...b, bookmarkCount: Math.max(0, b.bookmarkCount + d) } : b
      ));

    setUser({
      ...user,
      savedBakeries: hasSaved
        ? user.savedBakeries.filter(id => id !== bakeryId)
        : [...user.savedBakeries, bakeryId]
    });
    adjustCount(delta);

    try {
      await setBookmark(user.uid, bakeryId, !hasSaved);
    } catch (err) {
      console.error("Bookmark sync failed:", err);
      setUser(user);
      adjustCount(-delta);
    }
  };

  // Persist profile fields for signed-in (non-guest) users
  const persistProfile = async (fields: Partial<UserProfile>) => {
    if (!user || isGuestUid(user.uid)) return;
    try {
      await updateProfile(user.uid, fields);
    } catch (err) {
      console.error("Profile sync failed:", err);
    }
  };

  // Add customized AI Course (FEAT-10)
  const handleAddCustomCourse = async (course: Course) => {
    // 중복 추가 방지
    setCourses(prev => {
      if (prev.some(c => c.id === course.id || c.title === course.title)) {
        return prev;
      }
      return [course, ...prev];
    });

    // 유저가 존재할 때, My 탭 - 빵지리스트 (customLists)에도 함께 추가
    if (user) {
      const isAlreadyAdded = (user.customLists || []).some(
        list => list.title === course.title
      );

      if (!isAlreadyAdded) {
        const newList: CustomList = {
          id: `list-${Date.now()}`,
          title: course.title,
          description: course.description || `${course.theme} 테마의 AI 추천 코스입니다.`,
          isPrivate: false,
          bakeryIds: course.bakeryIds,
          isCourse: true
        };
        const updatedLists = [...(user.customLists || []), newList];
        
        const updatedUser = { ...user, customLists: updatedLists };
        setUser(updatedUser);

        await persistProfile({ customLists: updatedLists });
      }
    }
  };

  // Navigate directly to map and center a specific bakery (FEAT-11/12)
  const handleSelectBakeryOnMap = (bakery: Bakery) => {
    setSelectedBakeryForMap(bakery);
    setActiveTab("map");
  };

  // Custom folder List updates (FEAT-11)
  const handleUpdateUserLists = async (lists: CustomList[]) => {
    if (!user) return;
    setUser({ ...user, customLists: lists });
    await persistProfile({ customLists: lists });
  };

  // Update profile fields (e.g., profileImage)
  const handleUpdateProfile = async (updatedFields: Partial<UserProfile>) => {
    if (!user) return;
    setUser({ ...user, ...updatedFields });
    await persistProfile(updatedFields);
  };

  // Sidebar category selection trigger
  const handleSidebarCategoryClick = (categoryName: string) => {
    setSearchQueryFromHome(categoryName);
    setIsSidebarOpen(false);
    setActiveTab("map");
  };

  // Sidebar linktree navigation helper
  const handleSidebarLinkClick = (tabName: "landing" | "home" | "map" | "ai" | "community" | "my", hashAction?: string) => {
    setIsSidebarOpen(false);
    setSelectedDetailedBakery(null);
    
    const isGuest = !user || user.uid.startsWith("guest-");
    if (isGuest && (tabName === "ai" || tabName === "my")) {
      setIsAuthModalOpen(true);
      return;
    }
    
    setActiveTab(tabName);
  };

  return (
    <div className="min-h-screen bg-background text-on-surface flex flex-col font-sans select-none overflow-x-hidden pb-20">
      
      {/* Sliding Category Sidebar (Bbang Zip 링크트리 와이어프레임 바로가기) */}
      {isSidebarOpen && (
        <div className="fixed inset-0 z-[200] flex animate-fade-in">
          {/* Backdrop */}
          <div 
            className="fixed inset-0 bg-black/40 backdrop-blur-[2px] transition-opacity duration-300"
            onClick={() => setIsSidebarOpen(false)}
          ></div>

          {/* Sidebar Container */}
          <div className="relative w-72 max-w-xs bg-white h-full flex flex-col shadow-2xl border-r border-hairline z-10 select-none">
            {/* Header */}
            <div className="p-4 border-b border-hairline flex items-center justify-between bg-surface-container-lowest">
              <div className="flex items-center gap-2">
                <div className="w-5 h-5 rounded-full bg-primary text-on-primary flex items-center justify-center font-display font-black text-[10px] shadow-xs">
                  B
                </div>
                <span className="font-display font-extrabold text-sm text-primary tracking-tighter">BBANG ZIP</span>
              </div>
              <button 
                onClick={() => setIsSidebarOpen(false)}
                className="p-1.5 hover:bg-surface-container-low rounded-lg transition-colors cursor-pointer text-on-surface-variant flex items-center justify-center"
              >
                <X size={16} />
              </button>
            </div>

            {/* Linktree / Wireframe Content */}
            <div className="flex-1 overflow-y-auto p-4 space-y-5">

              {/* Section 1: 서비스 카테고리 바로가기 */}
              <div className="space-y-1.5">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-on-surface-variant bg-surface-container-low px-2 py-1.5 rounded-md uppercase tracking-wider">
                  <span>📂</span>
                  <span>서비스 카테고리 (Navigation)</span>
                </div>
                <div className="pl-1 space-y-1">
                  {[
                    { tab: "home", label: "🏠 홈 카테고리", desc: "실시간 트렌드 & 빵지순례 메인" },
                    { tab: "map", label: "🗺️ 빵집 탐색 지도", desc: "망원동 지도 & GPS 빵집 검색" },
                    { tab: "ai", label: "🤖 AI 빵비서 추천", desc: "나를 위한 개인화 빵 추천 채팅" },
                    { tab: "community", label: "💬 빵수다 커뮤니티", desc: "단골들의 리얼 후기 & 빵메이트" },
                    { tab: "my", label: "👤 단골 마이페이지", desc: "캐릭터 커스텀 & 저장 보관함" }
                  ].map(item => (
                    <button
                      key={item.tab}
                      onClick={() => handleSidebarLinkClick(item.tab as any)}
                      className={`w-full text-left p-2 rounded-xl transition-all flex items-center justify-between group cursor-pointer ${
                        activeTab === item.tab 
                          ? "bg-primary/10 border border-primary/20 text-primary" 
                          : "hover:bg-primary/5 text-on-surface"
                      }`}
                    >
                      <div className="min-w-0">
                        <p className="text-xs font-bold group-hover:text-primary">{item.label}</p>
                        <p className="text-[9px] text-on-surface-variant font-medium truncate">{item.desc}</p>
                      </div>
                      <ChevronRight size={12} className="text-on-surface-variant opacity-60 group-hover:opacity-100 transition-opacity shrink-0" />
                    </button>
                  ))}
                </div>
              </div>

              {/* Section 2: 빵 종류별 빠른 필터 (Bread Category Filters) */}
              <div className="space-y-2">
                <div className="flex items-center gap-1.5 text-[10px] font-bold text-on-surface-variant bg-surface-container-low px-2 py-1.5 rounded-md uppercase tracking-wider">
                  <span>🥖</span>
                  <span>빵 종류 분류 (Bread Types)</span>
                </div>
                
                {/* Meal Bread Subgroup */}
                <div className="space-y-1 pl-1">
                  <p className="text-[9px] font-extrabold text-primary px-1 tracking-wider">식사빵 계열</p>
                  <div className="grid grid-cols-2 gap-1 px-1">
                    {[
                      { name: "식빵", emoji: "🍞" },
                      { name: "베이글", emoji: "🥯" },
                      { name: "소금빵", emoji: "🥐" },
                      { name: "샌드위치", emoji: "🥪" }
                    ].map(item => (
                      <button
                        key={item.name}
                        onClick={() => handleSidebarCategoryClick(item.name)}
                        className="text-left p-1.5 rounded-lg border border-hairline hover:border-primary/30 hover:bg-primary/5 transition-all flex items-center gap-1 text-xs cursor-pointer bg-white"
                      >
                        <span className="text-[10px]">{item.emoji}</span>
                        <span className="font-bold text-[10px] text-on-surface truncate">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* Dessert Subgroup */}
                <div className="space-y-1 pl-1 pt-1">
                  <p className="text-[9px] font-extrabold text-primary px-1 tracking-wider">디저트 & 페이스트리</p>
                  <div className="grid grid-cols-2 gap-1 px-1">
                    {[
                      { name: "크루아상", emoji: "🥐" },
                      { name: "타르트", emoji: "🥧" },
                      { name: "케이크", emoji: "🍰" },
                      { name: "스콘", emoji: "🍪" },
                      { name: "마카롱", emoji: "🧁" },
                      { name: "단팥빵", emoji: "🫓" }
                    ].map(item => (
                      <button
                        key={item.name}
                        onClick={() => handleSidebarCategoryClick(item.name)}
                        className="text-left p-1.5 rounded-lg border border-hairline hover:border-primary/30 hover:bg-primary/5 transition-all flex items-center gap-1 text-xs cursor-pointer bg-white"
                      >
                        <span className="text-[10px]">{item.emoji}</span>
                        <span className="font-bold text-[10px] text-on-surface truncate">{item.name}</span>
                      </button>
                    ))}
                  </div>
                </div>

                {/* 서비스 소개 랜딩 바로가기 (Moved to bottom of categories as requested) */}
                <div className="pt-3 border-t border-hairline mt-3 pl-1">
                  <button
                    onClick={() => handleSidebarLinkClick("landing")}
                    className="w-full p-2.5 rounded-xl bg-primary/5 hover:bg-primary/10 border border-primary/20 transition-all flex items-center justify-between text-left cursor-pointer group"
                  >
                    <div>
                      <p className="text-[11px] font-bold text-primary">✨ 서비스 소개 랜딩</p>
                      <p className="text-[9px] text-on-surface-variant font-medium">비즈니스 비전 & 핵심 기능 가이드</p>
                    </div>
                    <ChevronRight size={12} className="text-primary opacity-60 group-hover:opacity-100 transition-opacity" />
                  </button>
                </div>

              </div>

            </div>

            {/* Footer inside sidebar */}
            <div className="p-3 bg-surface-container-lowest border-t border-hairline text-center text-[9px] text-on-surface-variant font-medium">
              <span>Bbang Zip © 2026 · 이지선</span>
            </div>
          </div>
        </div>
      )}

      {/* Lemonbase Clean Header with Active Blue Focus & Hairline Separation */}
      <header className="sticky top-0 w-full z-50 bg-white border-b border-[#e2e5e9] h-16 flex items-center justify-between px-6 max-w-7xl mx-auto left-0 right-0">
        
        <div className="flex items-center gap-3">
          {/* Back Button or Sidebar Menu Toggle Button */}
          {selectedDetailedBakery ? (
            <button
              onClick={() => setSelectedDetailedBakery(null)}
              className="p-2 rounded-lg hover:bg-[#f1f5f9] text-[#1a2128] transition-all active:scale-95 cursor-pointer flex items-center justify-center gap-1.5"
              title="뒤로 가기"
            >
              <ArrowLeft size={18} />
            </button>
          ) : (
            <button
              onClick={() => setIsSidebarOpen(true)}
              className="p-2 rounded-lg hover:bg-[#f1f5f9] text-[#1a2128] transition-all active:scale-95 cursor-pointer flex items-center justify-center"
              title="상세 카테고리 메뉴"
            >
              <Menu size={18} />
            </button>
          )}

          <button 
            onClick={() => handleTabChange("landing")}
            className="flex items-center gap-2.5 cursor-pointer select-none text-left active:scale-98 transition-transform"
            title="서비스 소개 홈으로 이동"
          >
            <div className="w-8 h-8 rounded-lg bg-primary text-on-primary flex items-center justify-center font-bold text-sm shadow-xs">
              B
            </div>
            <span className="font-bold text-lg tracking-tight text-[#1a2128]">BBANG ZIP</span>
          </button>
          <span className="text-[11px] font-bold text-primary bg-primary-tint px-2 py-0.5 rounded-md uppercase hidden sm:inline-block">LEMONBASE STYLE</span>
        </div>

        {/* User login & status control */}
        <div className="flex items-center gap-3">
          {user ? (
            <div className="flex items-center gap-2.5">
              <span className="text-xs font-bold text-[#1a2128] hidden sm:inline">
                {user.nickname} 단골님
              </span>
              <button
                onClick={handleLogout}
                className="h-9 px-3 rounded-md bg-[#f1f5f9] hover:bg-[#e2e5e9] text-[#1a2128] font-bold text-xs transition-all cursor-pointer flex items-center gap-1.5"
                title="단골 로그아웃"
              >
                <LogOut size={14} />
                <span>로그아웃</span>
              </button>
            </div>
          ) : (
            <button
              onClick={() => setIsAuthModalOpen(true)}
              className="h-9 px-4 rounded-md bg-primary hover:bg-primary-dark text-on-primary font-bold text-xs transition-all cursor-pointer shadow-xs"
            >
              로그인 / 회원가입
            </button>
          )}
        </div>
      </header>

      {/* Main responsive space container */}
      <main className="grow max-w-7xl mx-auto w-full p-4 sm:p-6 flex flex-col overflow-hidden min-h-[calc(100vh-9rem)]">
        {selectedDetailedBakery ? (
          <BakeryDetail 
            bakery={bakeries.find(b => b.id === selectedDetailedBakery.id) || selectedDetailedBakery}
            user={user}
            onBack={() => setSelectedDetailedBakery(null)}
            onToggleBookmark={handleToggleBookmark}
            onOpenAuth={() => setIsAuthModalOpen(true)}
            onGoToMap={(b) => {
              setSelectedDetailedBakery(null);
              setSelectedBakeryForMap(b);
              setActiveTab("map");
            }}
            onRateBakery={handleRateBakery}
          />
        ) : (
          <>
            {activeTab === "landing" && (
              <LandingTab 
                onStart={(tab) => handleTabChange(tab)}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                user={user}
              />
            )}

            {activeTab === "home" && (
              <HomeTab 
                user={user}
                bakeries={bakeries}
                courses={courses}
                onSelectBakery={(b) => setSelectedDetailedBakery(b)}
                onSelectCourse={(course) => {
                  setSelectedCourseForMap(course);
                  setActiveTab("map");
                }}
                onSearch={(query) => {
                  setSearchQueryFromHome(query);
                  setActiveTab("map");
                }}
                onToggleBookmark={handleToggleBookmark}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onAddCustomCourse={handleAddCustomCourse}
                onUpdateUserLists={handleUpdateUserLists}
              />
            )}

            {activeTab === "map" && (
              <MapTab 
                bakeries={bakeries}
                courses={courses}
                user={user}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onToggleBookmark={handleToggleBookmark}
                selectedBakeryFromOther={selectedBakeryForMap}
                setSelectedBakeryFromOther={setSelectedBakeryForMap}
                selectedCourseFromOther={selectedCourseForMap}
                setSelectedCourseFromOther={setSelectedCourseForMap}
                searchQueryFromOther={searchQueryFromHome}
                setSearchQueryFromOther={setSearchQueryFromHome}
                onSelectBakery={(b) => setSelectedDetailedBakery(b)}
                fetchBakeries={fetchBakeries}
              />
            )}

            {/* Keep AiTab mounted but hidden when not active to preserve conversational state */}
            <div className={activeTab === "ai" ? "block w-full h-full" : "hidden"}>
              <AiTab 
                bakeries={bakeries}
                user={user}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onAddCustomCourse={handleAddCustomCourse}
                onSelectBakeryOnMap={handleSelectBakeryOnMap}
                onSelectCourseOnMap={(course) => {
                  setSelectedCourseForMap(course);
                  setActiveTab("map");
                }}
                onSelectBakery={(b) => setSelectedDetailedBakery(b)}
              />
            </div>

            {activeTab === "community" && (
              <CommunityTab 
                user={user}
                onOpenAuth={() => setIsAuthModalOpen(true)}
              />
            )}

            {activeTab === "my" && (
              <MyTab 
                user={user}
                bakeries={bakeries}
                onOpenAuth={() => setIsAuthModalOpen(true)}
                onLogout={handleLogout}
                onDeleteAccount={handleDeleteAccount}
                onSelectBakeryOnMap={handleSelectBakeryOnMap}
                onSelectBakeryDetail={(b) => setSelectedDetailedBakery(b)}
                onUpdateUserLists={handleUpdateUserLists}
                onUpdateProfile={handleUpdateProfile}
              />
            )}
          </>
        )}
      </main>

      {/* Lemonbase Nav Bar */}
      <nav className="fixed bottom-0 w-full z-50 bg-white border-t border-[#e2e5e9] h-16 px-6 pb-safe flex justify-around items-center shadow-lemonbase-soft">
        <div className="flex w-full max-w-7xl justify-around items-center">
          
          <button
            onClick={() => handleTabChange("map")}
            className={`flex flex-col items-center justify-center py-1 w-16 transition-all active:scale-95 cursor-pointer ${
              activeTab === "map" 
                ? "text-primary font-bold" 
                : "text-[#677583] hover:text-[#1a2128]"
            }`}
          >
            <Map size={18} />
            <span className="text-[11px] font-bold mt-1">지도</span>
          </button>

          <button
            onClick={() => handleTabChange("ai")}
            className={`flex flex-col items-center justify-center py-1 w-16 transition-all active:scale-95 cursor-pointer ${
              activeTab === "ai" 
                ? "text-primary font-bold" 
                : "text-[#677583] hover:text-[#1a2128]"
            }`}
          >
            <Sparkles size={18} />
            <span className="text-[11px] font-bold mt-1">AI 빵비서</span>
          </button>

          <button
            onClick={() => handleTabChange("home")}
            className={`flex flex-col items-center justify-center py-1 w-16 transition-all active:scale-95 cursor-pointer ${
              activeTab === "home" 
                ? "text-primary font-bold" 
                : "text-[#677583] hover:text-[#1a2128]"
            }`}
          >
            <Home size={18} />
            <span className="text-[11px] font-bold mt-1">홈</span>
          </button>

          <button
            onClick={() => handleTabChange("community")}
            className={`flex flex-col items-center justify-center py-1 w-16 transition-all active:scale-95 cursor-pointer ${
              activeTab === "community" 
                ? "text-primary font-bold" 
                : "text-[#677583] hover:text-[#1a2128]"
            }`}
          >
            <MessageSquare size={18} />
            <span className="text-[11px] font-bold mt-1">커뮤니티</span>
          </button>

          <button
            onClick={() => handleTabChange("my")}
            className={`flex flex-col items-center justify-center pt-2 pb-1.5 w-16 transition-all active:scale-90 cursor-pointer ${
              activeTab === "my" 
                ? "text-primary border-t-2 border-primary" 
                : "text-on-surface-variant opacity-70 hover:opacity-100"
            }`}
          >
            <User size={18} className={activeTab === "my" ? "fill-primary/10" : ""} />
            <span className="font-mono text-[9px] tracking-widest font-bold mt-1.5 uppercase">MY</span>
          </button>

        </div>
      </nav>

      {/* Auth Modal popup */}
      <AuthModal 
        isOpen={isAuthModalOpen}
        onClose={() => setIsAuthModalOpen(false)}
        onAuthSuccess={handleAuthSuccess}
      />

      {/* Back to Top Button (visible when scrolled 40%+) */}
      {showScrollTop && (
        <button
          onClick={() => window.scrollTo({ top: 0, behavior: "smooth" })}
          className="fixed bottom-24 right-6 z-[100] p-2.5 bg-primary text-on-primary rounded-full shadow-lg hover:bg-primary/95 transition-all active:scale-90 cursor-pointer flex items-center justify-center border border-white/20"
          style={{ width: "38px", height: "38px" }}
          title="최상단으로 이동"
        >
          <ArrowUp size={16} />
        </button>
      )}

    </div>
  );
}

import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  Sparkles, 
  ArrowRight, 
  TrendingUp, 
  Heart, 
  MapPin, 
  ChevronRight,
  ChevronLeft,
  Clock,
  ThumbsUp,
  Award,
  Grid,
  Compass,
  Map,
  Share2,
  Bookmark,
  FolderPlus
} from "lucide-react";
import { motion } from "motion/react";
import { Bakery, Course, UserProfile, CustomList } from "../types";
import { getBakeryEmoji } from "./MapTab";
import { BreadcrumbShareModal } from "./BreadcrumbShareModal";

const HOME_CATEGORIES = [
  { name: "소금빵", emoji: "🥖", bg: "bg-amber-50 border-amber-100" },
  { name: "크루아상", emoji: "🥐", bg: "bg-orange-50 border-orange-100" },
  { name: "식빵", emoji: "🍞", bg: "bg-yellow-50 border-yellow-100" },
  { name: "베이글", emoji: "🥯", bg: "bg-amber-100/30 border-amber-200/40" },
  { name: "타르트", emoji: "🥧", bg: "bg-red-50 border-red-100" },
  { name: "단팥빵", emoji: "🫓", bg: "bg-stone-50 border-stone-200/40" },
  { name: "케이크", emoji: "🍰", bg: "bg-pink-50 border-pink-100" },
  { name: "스콘", emoji: "🍪", bg: "bg-neutral-50 border-neutral-200/40" },
  { name: "마카롱", emoji: "🧁", bg: "bg-purple-50 border-purple-100" },
  { name: "샌드위치", emoji: "🥪", bg: "bg-emerald-50 border-emerald-100" },
];

export interface ThemeCollection {
  id: string;
  title: string;
  description: string;
  emoji: string;
  badge: string;
  badgeColor: string;
  filterFn: (b: Bakery) => boolean;
}

export const THEME_COLLECTIONS: ThemeCollection[] = [
  {
    id: "sourdough",
    title: "식사빵 & 천연발효",
    description: "유기농 밀가루, 천연 발효종, 호밀/통밀을 사용해 속이 편안하고 담백한 식사 대용 빵집",
    emoji: "🌾",
    badge: "천연발효종",
    badgeColor: "bg-amber-100 text-amber-800 border-amber-200",
    filterFn: (b: Bakery) => 
      b.description.includes("천연") || 
      b.description.includes("발효") || 
      b.description.includes("유기농") ||
      b.description.includes("통밀") ||
      b.categories.includes("식빵") ||
      b.categories.includes("베이글")
  },
  {
    id: "hidden-gems",
    title: "숨겨진 보물 맛집",
    description: "카카오 평점 4.7 이상! 동네 주민들이 아끼는 골목길 속 찐 숨은 맛집",
    emoji: "💎",
    badge: "평점 4.7+",
    badgeColor: "bg-emerald-100 text-emerald-800 border-emerald-200",
    filterFn: (b: Bakery) => 
      b.rating >= 4.7 && b.bookmarkCount < 2000 && !b.name.includes("성심당") && !b.name.includes("이성당") && !b.name.includes("태극당")
  },
  {
    id: "dessert-heaven",
    title: "비주얼 디저트 천국",
    description: "화려한 타르트, 달콤한 케이크와 인생 마카롱까지 눈과 입이 모두 즐거운 디저트 성지",
    emoji: "🍰",
    badge: "당충전 보장",
    badgeColor: "bg-pink-100 text-pink-800 border-pink-200",
    filterFn: (b: Bakery) => 
      b.categories.includes("타르트") || 
      b.categories.includes("케이크") || 
      b.categories.includes("마카롱") ||
      b.categories.includes("휘낭시에")
  },
  {
    id: "heritage",
    title: "전설의 백년 헤리티지",
    description: "수십 년간 변함없는 맛으로 대한민국 빵의 역사를 지켜온 전국구 노포 베이커리",
    emoji: "🏛️",
    badge: "백년가게",
    badgeColor: "bg-blue-100 text-blue-800 border-blue-200",
    filterFn: (b: Bakery) => 
      b.bookmarkCount >= 3000 || 
      b.name.includes("성심당") || 
      b.name.includes("이성당") || 
      b.name.includes("태극당")
  }
];

interface HomeTabProps {
  user: UserProfile | null;
  bakeries: Bakery[];
  courses: Course[];
  onSelectBakery: (bakery: Bakery) => void;
  onSelectCourse: (course: Course) => void;
  onSearch: (query: string) => void;
  onToggleBookmark: (bakeryId: string) => void;
  onOpenAuth: () => void;
  onAddCustomCourse?: (course: Course) => void;
  onUpdateUserLists?: (lists: CustomList[]) => void;
}

interface NaverRecommendData {
  keyword: string;
  naverCount: number;
  bakeries: Bakery[];
}

export default function HomeTab({
  user,
  bakeries,
  courses,
  onSelectBakery,
  onSelectCourse,
  onSearch,
  onToggleBookmark,
  onOpenAuth,
  onAddCustomCourse,
  onUpdateUserLists
}: HomeTabProps) {
  const [searchQuery, setSearchQuery] = useState("");
  const [recommendData, setRecommendData] = useState<NaverRecommendData | null>(null);
  const [loading, setLoading] = useState(true);

  const [shareModalOpen, setShareModalOpen] = useState(false);
  const [shareData, setShareData] = useState<{
    title: string;
    description: string;
    bakeryNames: string[];
    id: string;
    emoji: string;
  } | null>(null);

  const handleOpenShareModal = (course: Course) => {
    const names = course.bakeryIds.map(bId => {
      const bObj = bakeries.find(b => b.id === bId);
      return bObj ? bObj.name : "";
    }).filter(Boolean);

    setShareData({
      title: course.title,
      description: course.description,
      bakeryNames: names,
      id: course.id,
      emoji: "🗺️"
    });
    setShareModalOpen(true);
  };

  const handleToggleSaveCourse = (course: Course) => {
    if (!user || user.uid.startsWith("guest-")) {
      onOpenAuth();
      return;
    }

    const isSaved = user.customLists?.some(list => list.title === course.title);

    if (isSaved) {
      if (window.confirm(`'${course.title}' 코스를 나의 컬렉션에서 삭제할까요?`)) {
        const updatedLists = (user.customLists || []).filter(list => list.title !== course.title);
        if (onUpdateUserLists) {
          onUpdateUserLists(updatedLists);
        }
      }
    } else {
      if (onAddCustomCourse) {
        onAddCustomCourse(course);
        alert(`'${course.title}' 코스가 나의 컬렉션에 추가되었습니다! MY 탭에서 확인해 보세요. 📂✨`);
      }
    }
  };

  const [activeThemeId, setActiveThemeId] = useState("sourdough");
  const activeTheme = THEME_COLLECTIONS.find(t => t.id === activeThemeId) || THEME_COLLECTIONS[0];
  const collectionScrollRef = useRef<HTMLDivElement>(null);

  const [showCollectionLeft, setShowCollectionLeft] = useState(false);
  const [showCollectionRight, setShowCollectionRight] = useState(true);

  const handleCollectionScroll = () => {
    const container = collectionScrollRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScrollLeft = scrollWidth - clientWidth;
    if (maxScrollLeft <= 0) {
      setShowCollectionLeft(false);
      setShowCollectionRight(false);
      return;
    }
    const scrollRatio = scrollLeft / maxScrollLeft;
    setShowCollectionLeft(scrollRatio > 0.2);
    setShowCollectionRight(scrollRatio < 0.8);
  };

  const scrollCollection = (direction: "left" | "right") => {
    if (collectionScrollRef.current) {
      const scrollAmount = direction === "left" ? -230 : 230;
      collectionScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const trendScrollRef = useRef<HTMLDivElement>(null);

  const [showTrendLeft, setShowTrendLeft] = useState(false);
  const [showTrendRight, setShowTrendRight] = useState(true);

  const handleTrendScroll = () => {
    const container = trendScrollRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScrollLeft = scrollWidth - clientWidth;
    if (maxScrollLeft <= 0) {
      setShowTrendLeft(false);
      setShowTrendRight(false);
      return;
    }
    const scrollRatio = scrollLeft / maxScrollLeft;
    setShowTrendLeft(scrollRatio > 0.2);
    setShowTrendRight(scrollRatio < 0.8);
  };

  const scrollTrend = (direction: "left" | "right") => {
    if (trendScrollRef.current) {
      const scrollAmount = direction === "left" ? -230 : 230;
      trendScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // Reset scroll arrows when category/theme or recommend data updates
  useEffect(() => {
    setShowCollectionLeft(false);
    setShowCollectionRight(true);
  }, [activeThemeId]);

  useEffect(() => {
    if (recommendData) {
      setShowTrendLeft(false);
      setShowTrendRight(true);
    }
  }, [recommendData]);

  // Fetch the Naver search recommendation from backend on mount
  useEffect(() => {
    async function fetchNaverRecommend() {
      try {
        const res = await fetch("/api/naver-search-recommend");
        if (res.ok) {
          const data = await res.json();
          setRecommendData(data);
        } else {
          // Local fallback in case backend endpoint is not loaded yet
          setRecommendData({
            keyword: "소금빵",
            naverCount: 425230,
            bakeries: bakeries.slice(0, 6)
          });
        }
      } catch (err) {
        console.warn("Failed to fetch Naver search recommendation, using fallback:", err);
        setRecommendData({
          keyword: "소금빵",
          naverCount: 425230,
          bakeries: bakeries.slice(0, 6)
        });
      } finally {
        setLoading(false);
      }
    }

    fetchNaverRecommend();
  }, [bakeries]);

  const handleSearchSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (searchQuery.trim()) {
      onSearch(searchQuery.trim());
    }
  };

  return (
    <div className="space-y-8 pb-10 animate-fade-in w-full max-w-4xl mx-auto px-4 sm:px-6 overflow-x-hidden">
      
      {/* 1. Hero Welcoming Space with Search Bar (Lemonbase Clean Style) */}
      <div className="text-center py-8 space-y-4 px-2 sm:px-0">
        <div className="inline-flex items-center gap-2 bg-[#edf5ff] text-[#328af6] px-3 py-1 rounded-md text-xs font-bold">
          <Award size={14} />
          <span>전국 대표 빵지순례 가이드</span>
        </div>
        <h1 className="font-bold text-3xl sm:text-4xl text-[#1a2128] tracking-tight leading-snug break-keep">
          오늘 당신이 찾고 싶은 <br className="sm:hidden" />
          <span className="text-[#328af6]">최고의 빵집</span>은 어디인가요?
        </h1>
        <p className="text-sm text-[#4c5967] max-w-md mx-auto leading-relaxed break-keep font-normal">
          광고 없는 신뢰 데이터 기반의 1:1 맞춤 추천과 최적 동선을 경험해 보세요.
        </p>

        {/* Search Input Box */}
        <form onSubmit={handleSearchSubmit} className="w-full max-w-md mx-auto pt-2">
          <div className="relative flex items-center bg-white border border-[#e2e5e9] rounded-lg shadow-lemonbase-soft focus-within:ring-2 focus-within:ring-[#328af6]/30 focus-within:border-[#328af6] transition-all p-1.5 min-w-0">
            <span className="pl-3 text-[#677583] shrink-0">
              <Search size={16} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={(e) => setSearchQuery(e.target.value)}
              placeholder="빵집 이름 또는 키워드 검색..."
              className="w-full min-w-0 bg-transparent border-0 focus:ring-0 focus:outline-hidden py-1.5 pl-2 text-xs sm:text-sm text-[#1a2128] placeholder-[#677583] font-medium"
            />
            <button
              type="submit"
              className="bg-[#328af6] hover:bg-[#2270d4] text-white font-bold text-xs px-4 py-2.5 rounded-md transition-all active:scale-95 cursor-pointer shadow-xs shrink-0"
            >
              검색하기
            </button>
          </div>
        </form>

        {/* Hot Quick tags */}
        <div className="flex flex-wrap items-center justify-center gap-1.5 pt-1">
          <span className="text-xs font-bold text-[#677583] mr-1">추천 키워드:</span>
          {["소금빵", "베이글", "크루아상", "샌드위치"].map((tag) => (
            <button
              key={tag}
              onClick={() => onSearch(tag)}
              className="text-xs font-bold text-[#1a2128] bg-[#edf5ff] hover:bg-[#328af6] hover:text-white px-2.5 py-1 rounded-md transition-colors cursor-pointer"
            >
              #{tag}
            </button>
          ))}
        </div>
      </div>

      {/* 2. 빵 종류별 카테고리 탐색 (Home Category Grid - FEAT-04) */}
      <div className="space-y-3 px-1 animate-slide-up">
        <div className="flex items-center justify-between">
          <div className="space-y-0.5">
            <h2 className="text-xs sm:text-sm font-extrabold text-on-surface flex items-center gap-1.5">
              <Grid className="text-primary" size={14} />
              <span>빵 종류별 카테고리</span>
            </h2>
            <p className="text-[10px] text-on-surface-variant font-medium">
              원하는 종류의 빵을 터치하면 지도로 바로 연결됩니다
            </p>
          </div>
        </div>
        
        <div className="grid grid-cols-5 gap-y-4 gap-x-1 bg-white border border-hairline rounded-2xl p-3 sm:p-4 shadow-3xs">
          {HOME_CATEGORIES.map((cat) => (
            <button
              key={cat.name}
              onClick={() => onSearch(cat.name)}
              className="flex flex-col items-center gap-1.5 cursor-pointer group active:scale-95 transition-all"
            >
              <div className={`w-10 h-10 sm:w-11 sm:h-11 rounded-full ${cat.bg} border flex items-center justify-center text-base sm:text-lg shadow-3xs group-hover:scale-105 transition-transform`}>
                {cat.emoji}
              </div>
              <span className="text-[10px] font-bold text-on-surface group-hover:text-primary transition-colors text-center truncate w-full">
                {cat.name}
              </span>
            </button>
          ))}
        </div>
      </div>

      {/* 3. 오늘의 빵 추천 (Kakao Map & Search Trend based slide) */}
      <div className="space-y-3 px-1">
        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-2">
          <div className="space-y-0.5">
            <h2 className="text-xs sm:text-sm font-extrabold text-on-surface flex items-center gap-1.5">
              <TrendingUp className="text-primary" size={14} />
              <span>오늘의 빵 추천</span>
            </h2>
            <p className="text-[10px] text-on-surface-variant font-medium flex items-center gap-1">
              <span className="inline-flex items-center justify-center w-3.5 h-3.5 bg-amber-100 text-amber-800 rounded-full text-[8px] font-black">🍞</span>
              <span>실시간 검색 트렌드 및 유저 평점 기반 전국 인기 베이커리</span>
            </p>
          </div>
        </div>

        {loading ? (
          <div className="h-40 border border-hairline rounded-2xl flex flex-col items-center justify-center text-center p-6 bg-white gap-2 shadow-3xs">
            <div className="w-6 h-6 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
            <p className="text-[11px] font-bold text-on-surface-variant">실시간 데이터 및 평점 분석 중...</p>
          </div>
        ) : recommendData ? (
          <div className="space-y-3">
            {/* Spotlight Banner showing chosen bread (Lemonbase Style) */}
            <div className="bg-[#edf5ff] border border-[#edf5ff] rounded-xl p-3.5 flex items-center justify-between gap-3 shadow-lemonbase-soft">
              <div className="space-y-1 min-w-0">
                <div className="flex items-center gap-1.5">
                  <span className="text-[9px] font-bold text-[#328af6] tracking-wider block uppercase">TODAY'S TREND</span>
                </div>
                <h3 className="text-xs font-bold text-[#1a2128] leading-tight break-keep">
                  오늘의 추천 키워드: <span className="text-[#328af6] text-sm font-bold">"{recommendData.keyword}"</span>
                </h3>
              </div>
              <div className="w-10 h-10 rounded-lg bg-white border border-[#e2e5e9] flex items-center justify-center text-xl shadow-xs shrink-0 select-none">
                {getBakeryEmoji([recommendData.keyword])}
              </div>
            </div>

            {/* Slide list representing bakeries featuring the menu */}
            <div className="relative w-full flex items-center">
              {showTrendLeft && (
                <button
                  onClick={() => scrollTrend("left")}
                  className="absolute left-1 sm:left-2 z-10 shrink-0 w-7 h-7 sm:w-8 h-8 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
                  title="이전 빵집 보기"
                >
                  <ChevronLeft size={14} />
                </button>
              )}

              <div 
                ref={trendScrollRef}
                onScroll={handleTrendScroll}
                className="w-full flex gap-3 overflow-x-auto pb-3 snap-x no-scrollbar scroll-smooth px-9 sm:px-11"
              >
                {recommendData.bakeries.map((bakery) => {
                  const hasSaved = user?.savedBakeries.includes(bakery.id);
                  const emoji = getBakeryEmoji(bakery.categories);
                  
                  return (
                    <div
                      key={bakery.id}
                      className="bg-white border border-hairline rounded-2xl w-[190px] sm:w-[230px] shrink-0 snap-start flex flex-col overflow-hidden shadow-3xs hover:border-primary/40 hover:shadow-2xs transition-all"
                    >
                      {/* Bakery Image */}
                      <div className="relative h-24 sm:h-28 w-full cursor-pointer" onClick={() => onSelectBakery(bakery)}>
                        <img
                          src={bakery.image}
                          alt={bakery.name}
                          referrerPolicy="no-referrer"
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                          }}
                          className="w-full h-full object-cover"
                        />
                        <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                        
                        {/* Heart Bookmark */}
                        <button
                          onClick={(e) => {
                            e.stopPropagation();
                            if (!user || user.uid.startsWith("guest-")) {
                              onOpenAuth();
                            } else {
                              onToggleBookmark(bakery.id);
                            }
                          }}
                          className="absolute top-2 right-2 p-1.5 rounded-full bg-black/30 backdrop-blur-xs text-white hover:bg-black/55 transition-colors"
                        >
                          <Heart
                            size={11}
                            fill={hasSaved ? "#ef4444" : "none"}
                            className={hasSaved ? "text-red-500" : "text-white"}
                          />
                        </button>

                        {/* Category Badge */}
                        <span className="absolute bottom-1.5 left-2 text-[8px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded-sm">
                          {bakery.categories[0]}
                        </span>
                      </div>

                      {/* Content */}
                      <div className="p-2.5 flex-grow flex flex-col justify-between space-y-1.5">
                        <div className="cursor-pointer min-w-0" onClick={() => onSelectBakery(bakery)}>
                          <h4 className="text-xs font-bold text-on-surface truncate flex items-center gap-1">
                            <span>{emoji}</span>
                            <span className="truncate">{bakery.name}</span>
                          </h4>
                          <p className="text-[10px] text-on-surface-variant font-medium leading-tight mt-0.5 line-clamp-2 min-h-[26px] break-keep" title={bakery.description}>
                            {bakery.description.length > 50 ? bakery.description.slice(0, 47) + "..." : bakery.description}
                          </p>
                        </div>

                        <div className="border-t border-hairline pt-1.5 flex items-center justify-between text-[9px] font-medium">
                          <span className="text-on-surface-variant font-mono font-bold flex items-center gap-0.5">
                            ⭐ {Number(bakery.rating).toFixed(1)} · 찜 {bakery.bookmarkCount}
                          </span>
                          <button
                            onClick={() => onSelectBakery(bakery)}
                            className="text-primary font-bold flex items-center gap-0.5 hover:underline cursor-pointer"
                          >
                            <span>자세히</span>
                            <ChevronRight size={8} />
                          </button>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showTrendRight && (
                <button
                  onClick={() => scrollTrend("right")}
                  className="absolute right-1 sm:right-2 z-10 shrink-0 w-7 h-7 sm:w-8 h-8 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
                  title="다음 빵집 보기"
                >
                  <ChevronRight size={14} />
                </button>
              )}
            </div>
          </div>
        ) : null}
      </div>

      {/* 3.5. 트렌딩 테마별 빵집 컬렉션 (Featured Theme Collections) */}
      <div className="space-y-4 px-1">
        <div className="space-y-0.5">
          <h2 className="text-xs sm:text-sm font-extrabold text-on-surface flex items-center gap-1.5">
            <Compass className="text-primary animate-pulse" size={14} />
            <span>트렌딩 테마별 컬렉션</span>
          </h2>
          <p className="text-[10px] text-on-surface-variant font-medium">
            전국 빵순이들의 실시간 반응과 카테고리 빅데이터로 추천하는 오늘의 테마
          </p>
        </div>

        {/* Theme Capsule Buttons Selector */}
        <div className="flex gap-1.5 overflow-x-auto pb-1.5 scrollbar-none no-scrollbar">
          {THEME_COLLECTIONS.map((theme) => {
            const isSelected = activeThemeId === theme.id;
            return (
              <button
                key={theme.id}
                onClick={() => {
                  setActiveThemeId(theme.id);
                  // Reset scroll when tab changes
                  if (collectionScrollRef.current) {
                    collectionScrollRef.current.scrollTo({ left: 0, behavior: "smooth" });
                  }
                }}
                className={`px-3.5 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all border shrink-0 flex items-center gap-1 cursor-pointer select-none active:scale-95 ${
                  isSelected
                    ? "bg-primary text-white border-primary shadow-xs"
                    : "bg-surface-container-low text-on-surface-variant border-hairline hover:bg-surface-container-high"
                }`}
              >
                <span>{theme.emoji}</span>
                <span>{theme.title}</span>
              </button>
            );
          })}
        </div>

        {/* Active Theme Description Box */}
        <div className="bg-surface-container-low border border-hairline rounded-2xl p-3.5 flex items-start gap-2.5 shadow-3xs">
          <div className="text-xl shrink-0 select-none">{activeTheme.emoji}</div>
          <div className="space-y-0.5">
            <div className="flex items-center gap-1.5">
              <span className="text-xs font-extrabold text-on-surface">{activeTheme.title}</span>
              <span className={`text-[8px] font-bold px-1.5 py-0.2 rounded-full border ${activeTheme.badgeColor}`}>
                {activeTheme.badge}
              </span>
            </div>
            <p className="text-[10px] text-on-surface-variant font-medium leading-relaxed break-keep">
              {activeTheme.description}
            </p>
          </div>
        </div>

        {/* Horizontal Bakeries Slide Carousel */}
        <div className="relative w-full flex items-center">
          {showCollectionLeft && (
            <button
              onClick={() => scrollCollection("left")}
              className="absolute left-1 sm:left-2 z-10 shrink-0 w-7 h-7 sm:w-8 h-8 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
              title="이전 빵집 보기"
            >
              <ChevronLeft size={14} />
            </button>
          )}

          <div
            ref={collectionScrollRef}
            onScroll={handleCollectionScroll}
            className="w-full flex gap-3 overflow-x-auto pb-3 snap-x no-scrollbar scroll-smooth px-9 sm:px-11"
          >
            {bakeries.filter(THEME_COLLECTIONS.find(t => t.id === activeThemeId)!.filterFn).length === 0 ? (
              <div className="w-full py-12 flex flex-col items-center justify-center text-center text-on-surface-variant gap-1">
                <span className="text-xl">𫓖</span>
                <p className="text-xs font-bold">이 테마의 추천 빵집을 불러오는 중입니다.</p>
              </div>
            ) : (
              bakeries.filter(THEME_COLLECTIONS.find(t => t.id === activeThemeId)!.filterFn).map((bakery) => {
                const hasSaved = user?.savedBakeries.includes(bakery.id);
                const emoji = getBakeryEmoji(bakery.categories);
                
                return (
                  <div
                    key={bakery.id}
                    className="bg-white border border-hairline rounded-2xl w-[190px] sm:w-[230px] shrink-0 snap-start flex flex-col overflow-hidden shadow-3xs hover:border-primary/40 hover:shadow-2xs transition-all"
                  >
                    {/* Bakery Image */}
                    <div className="relative h-24 sm:h-28 w-full cursor-pointer" onClick={() => onSelectBakery(bakery)}>
                      <img
                        src={bakery.image}
                        alt={bakery.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                        }}
                        className="w-full h-full object-cover"
                      />
                      <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-black/10 to-transparent"></div>
                      
                      {/* Heart Bookmark */}
                      <button
                        onClick={(e) => {
                          e.stopPropagation();
                          if (!user || user.uid.startsWith("guest-")) {
                            onOpenAuth();
                          } else {
                            onToggleBookmark(bakery.id);
                          }
                        }}
                        className="absolute top-2 right-2 p-1.5 rounded-full bg-black/30 backdrop-blur-xs text-white hover:bg-black/55 transition-colors"
                      >
                        <Heart
                          size={11}
                          fill={hasSaved ? "#ef4444" : "none"}
                          className={hasSaved ? "text-red-500" : "text-white"}
                        />
                      </button>

                      {/* Category Badge */}
                      <span className="absolute bottom-1.5 left-2 text-[8px] font-bold text-white bg-black/60 px-1.5 py-0.5 rounded-sm">
                        {bakery.categories[0]}
                      </span>
                    </div>

                    {/* Content */}
                    <div className="p-2.5 flex-grow flex flex-col justify-between space-y-1.5">
                      <div className="cursor-pointer min-w-0" onClick={() => onSelectBakery(bakery)}>
                        <h4 className="text-xs font-bold text-on-surface truncate flex items-center gap-1">
                          <span>{emoji}</span>
                          <span className="truncate">{bakery.name}</span>
                        </h4>
                        <p className="text-[10px] text-on-surface-variant font-medium leading-tight mt-0.5 line-clamp-2 min-h-[26px] break-keep" title={bakery.description}>
                          {bakery.description.length > 50 ? bakery.description.slice(0, 47) + "..." : bakery.description}
                        </p>
                      </div>

                      <div className="border-t border-hairline pt-1.5 flex items-center justify-between text-[9px] font-medium">
                        <span className="text-on-surface-variant font-mono font-bold flex items-center gap-0.5">
                          ⭐ {Number(bakery.rating).toFixed(1)} · 찜 {bakery.bookmarkCount}
                        </span>
                        <button
                          onClick={() => onSelectBakery(bakery)}
                          className="text-primary font-bold flex items-center gap-0.5 hover:underline cursor-pointer"
                        >
                          <span>자세히</span>
                          <ChevronRight size={8} />
                        </button>
                      </div>
                    </div>
                  </div>
                );
              })
            )}
          </div>

          {showCollectionRight && (
            <button
              onClick={() => scrollCollection("right")}
              className="absolute right-1 sm:right-2 z-10 shrink-0 w-7 h-7 sm:w-8 h-8 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
              title="다음 빵집 보기"
            >
              <ChevronRight size={14} />
            </button>
          )}
        </div>
      </div>

      {/* 4. AI 추천 빵지순례 테마 코스 (AI courses section relocated from Map tab) */}
      <div className="space-y-3 px-1">
        <div className="space-y-0.5">
          <h2 className="text-xs sm:text-sm font-extrabold text-on-surface flex items-center gap-1.5">
            <Sparkles className="text-secondary fill-secondary/10" size={14} />
            <span>AI 추천 빵지순례 테마 코스</span>
          </h2>
          <p className="text-[10px] text-on-surface-variant font-medium">
            망원동 대표 빵집들을 엮은 도보 탐방 테마 코스
          </p>
        </div>
 
        <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
          {courses.map((course) => (
            <div
              key={course.id}
              className="bg-white border border-hairline rounded-2xl p-3.5 flex flex-col justify-between gap-3 shadow-3xs hover:border-secondary/40 hover:shadow-2xs transition-all"
            >
              <div className="space-y-2">
                <div className="flex justify-between items-start gap-2">
                  <span className="text-[8px] font-bold text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded-full uppercase tracking-wider">
                    {course.theme}
                  </span>
                  <span className="text-[9px] text-on-surface-variant font-bold">
                    {course.theme.includes("드라이브") ? "차량" : "도보"} {course.totalDuration}분 · {course.totalDistance}km
                  </span>
                </div>
                <h3 className="text-xs font-bold text-on-surface leading-snug">{course.title}</h3>
                <p className="text-[10px] text-on-surface-variant leading-relaxed font-medium break-keep line-clamp-1">
                  {course.description}
                </p>
 
                {/* Micro mini-map preview of selected bakeries */}
                <div className="flex items-center gap-1 bg-surface-container-low p-2 rounded-xl border border-hairline">
                  <span className="text-[9px] font-bold text-on-surface-variant shrink-0">순례 코스:</span>
                  <div className="flex items-center gap-1 overflow-hidden min-w-0 flex-1 flex-wrap">
                    {course.bakeryIds.map((bId, idx) => {
                      const bObj = bakeries.find(b => b.id === bId);
                      if (!bObj) return null;
                      return (
                        <React.Fragment key={bId}>
                          {idx > 0 && <span className="text-on-surface-variant text-[8px] font-mono">→</span>}
                          <span className="text-[9px] bg-white border border-hairline text-on-surface px-1 px-1 py-0.5 rounded-xs font-bold truncate max-w-[70px]">
                            {bObj.name}
                          </span>
                        </React.Fragment>
                      );
                    })}
                  </div>
                </div>
              </div>
 
              <div className="flex gap-2">
                <button
                  onClick={() => onSelectCourse(course)}
                  className="flex-1 bg-secondary-container hover:bg-secondary-container-high text-on-secondary-container font-bold text-xs py-2 rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer"
                >
                  <span>지도에서 이 코스 보기</span>
                  <ArrowRight size={12} />
                </button>
                <button
                  onClick={() => handleOpenShareModal(course)}
                  className="px-2.5 bg-white hover:bg-surface-container-low border border-hairline rounded-xl transition-colors cursor-pointer text-primary flex items-center justify-center"
                  title="코스 공유 및 이미지 생성"
                >
                  <Share2 size={13} />
                </button>
                {(() => {
                  const isSaved = user?.customLists?.some(list => list.title === course.title);
                  return (
                    <button
                      onClick={() => handleToggleSaveCourse(course)}
                      className={`px-3 bg-white hover:bg-surface-container-low border border-hairline rounded-xl transition-all flex items-center justify-center gap-1 cursor-pointer text-xs font-bold ${
                        isSaved ? "text-primary border-primary bg-primary-fixed" : "text-primary"
                      }`}
                      title={isSaved ? "컬렉션에서 코스 삭제" : "컬렉션에 코스 저장"}
                    >
                      <Bookmark size={13} className={isSaved ? "fill-primary" : ""} />
                      <span>{isSaved ? "저장됨" : "저장"}</span>
                    </button>
                  );
                })()}
              </div>
            </div>
          ))}
        </div>
      </div>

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

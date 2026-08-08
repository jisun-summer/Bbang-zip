import React, { useState, useEffect, useRef } from "react";
import { 
  Search, 
  MapPin, 
  Navigation, 
  Heart, 
  Clock, 
  Store, 
  Check, 
  ChevronRight, 
  ChevronLeft,
  Map as MapIcon, 
  Compass, 
  Activity, 
  Car, 
  Coffee, 
  ShoppingBag, 
  Sparkles,
  Info,
  X,
  HelpCircle,
  Award,
  Maximize2,
  Minimize2,
  CornerRightDown,
  ArrowLeft,
  Bookmark,
  TrendingUp
} from "lucide-react";
import { Bakery, Course, UserProfile } from "../types";
import { CATEGORIES_LIST } from "../data/bakeries";

export const getDistance = (lat1: number, lng1: number, lat2: number, lng2: number): number => {
  const R = 6371; // km
  const dLat = (lat2 - lat1) * Math.PI / 180;
  const dLng = (lng2 - lng1) * Math.PI / 180;
  const a = Math.sin(dLat / 2) * Math.sin(dLat / 2) +
            Math.cos(lat1 * Math.PI / 180) * Math.cos(lat2 * Math.PI / 180) *
            Math.sin(dLng / 2) * Math.sin(dLng / 2);
  const c = 2 * Math.atan2(Math.sqrt(a), Math.sqrt(1 - a));
  return R * c; // distance in km
};

export const getCategoryEmoji = (category: string): string => {
  if (category.includes("소금빵")) return "🥖";
  if (category.includes("크루아상") || category.includes("크로와상")) return "🥐";
  if (category.includes("식빵")) return "🍞";
  if (category.includes("베이글")) return "🥯";
  if (category.includes("타르트") || category.includes("파이")) return "🥧";
  if (category.includes("단팥빵") || category.includes("팥")) return "🫓";
  if (category.includes("케이크")) return "🍰";
  if (category.includes("스콘")) return "🍪";
  if (category.includes("마카롱") || category.includes("디저트") || category.includes("구움과자")) return "🧁";
  if (category.includes("샌드위치")) return "🥪";
  return "🍞";
};

export const getBakeryEmoji = (categories: string[]): string => {
  if (!categories || categories.length === 0) return "🍞";
  const catStr = categories.join(" ");
  if (catStr.includes("소금빵")) return "🥖";
  if (catStr.includes("크루아상") || catStr.includes("크로와상")) return "🥐";
  if (catStr.includes("베이글")) return "🥯";
  if (catStr.includes("식빵")) return "🍞";
  if (catStr.includes("타르트") || catStr.includes("파이")) return "🥧";
  if (catStr.includes("케이크")) return "🍰";
  if (catStr.includes("단팥빵") || catStr.includes("팥")) return "🫓";
  if (catStr.includes("스콘")) return "🍪";
  if (catStr.includes("마카롱") || catStr.includes("디저트") || catStr.includes("구움과자")) return "🧁";
  if (catStr.includes("샌드위치")) return "🥪";
  return "🍞";
};

export const getWorkingStatus = (bakery: Bakery) => {
  const now = new Date();
  const days = ["일", "월", "화", "수", "목", "금", "토"];
  const currentDay = days[now.getDay()];
  const todayTimeStr = bakery.visitInfo.openTime[currentDay];

  if (!todayTimeStr || todayTimeStr === "정기휴무") {
    return { text: "정기휴무", color: "text-red-600 bg-red-50 border-red-100" };
  }

  try {
    const [startStr, endStr] = todayTimeStr.split(" - ");
    const [startHour, startMin] = startStr.split(":").map(Number);
    const [endHour, endMin] = endStr.split(":").map(Number);

    const startTime = new Date(now);
    startTime.setHours(startHour, startMin, 0);

    const endTime = new Date(now);
    endTime.setHours(endHour, endMin, 0);

    if (now >= startTime && now <= endTime) {
      return { text: "영업중", color: "text-emerald-700 bg-emerald-50 border-emerald-100" };
    } else {
      return { text: "영업종료", color: "text-red-600 bg-red-50 border-red-100" };
    }
  } catch {
    return { text: "정보준비중", color: "text-amber-700 bg-amber-50 border-amber-100" };
  }
};

interface MapTabProps {
  bakeries: Bakery[];
  courses: Course[];
  user: UserProfile | null;
  onOpenAuth: () => void;
  onToggleBookmark: (bakeryId: string) => void;
  selectedBakeryFromOther: Bakery | null;
  setSelectedBakeryFromOther: (bakery: Bakery | null) => void;
  selectedCourseFromOther?: Course | null;
  setSelectedCourseFromOther?: (course: Course | null) => void;
  searchQueryFromOther?: string;
  setSearchQueryFromOther?: (query: string) => void;
  onSelectBakery?: (bakery: Bakery) => void;
  fetchBakeries?: (query?: string) => Promise<void>;
}

// Side Panel Search Bar Component
function MapSearchBar({
  bakeries,
  searchQuery,
  setSearchQuery,
  showAutoComplete,
  setShowAutoComplete,
  recentSearches,
  addRecentSearch,
  deleteRecentSearch,
  filteredBakeries,
  selectedBakery,
  setSelectedBakery,
  panToCoordinates,
  triggerSearch,
}: {
  bakeries: Bakery[];
  searchQuery: string;
  setSearchQuery: (q: string) => void;
  showAutoComplete: boolean;
  setShowAutoComplete: (b: boolean) => void;
  recentSearches: string[];
  addRecentSearch: (term: string) => void;
  deleteRecentSearch: (term: string) => void;
  filteredBakeries: Bakery[];
  selectedBakery: Bakery | null;
  setSelectedBakery: (b: Bakery | null) => void;
  panToCoordinates: (lat: number, lng: number) => void;
  triggerSearch?: (q: string) => void;
}) {
  const handleAutoCompleteClick = (term: string) => {
    setSearchQuery(term);
    addRecentSearch(term);
    setShowAutoComplete(false);
    if (triggerSearch) {
      triggerSearch(term);
    }
  };

  const handleSearchSubmit = () => {
    if (searchQuery.trim()) {
      addRecentSearch(searchQuery);
      if (triggerSearch) {
        triggerSearch(searchQuery);
      }
    }
    setShowAutoComplete(false);
  };

  return (
    <div className="w-full lg:w-[380px] shrink-0 lg:col-start-1 lg:row-start-1 order-1 lg:order-none">
      <div className="bg-white border border-hairline rounded-xl p-4 relative shadow-xs">
        <div className="flex gap-2">
          <div className="relative flex-1">
            <span className="absolute inset-y-0 left-0 flex items-center pl-3 text-on-surface-variant">
              <Search size={18} />
            </span>
            <input
              type="text"
              value={searchQuery}
              onChange={e => {
                setSearchQuery(e.target.value);
                setShowAutoComplete(true);
              }}
              onKeyDown={e => {
                if (e.key === "Enter") {
                  handleSearchSubmit();
                }
              }}
              onFocus={() => setShowAutoComplete(true)}
              placeholder="빵집 이름, 빵 종류 검색..."
              className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg py-2 pl-9 pr-4 text-sm transition-colors"
            />
          </div>
          <button
            onClick={handleSearchSubmit}
            className="bg-primary hover:bg-opacity-95 text-white font-bold text-xs px-4 rounded-lg shrink-0 transition-all active:scale-95 cursor-pointer flex items-center justify-center border border-primary"
          >
            검색
          </button>
        </div>

        {/* Autocomplete Suggestions */}
        {showAutoComplete && searchQuery && (
          <div className="absolute left-4 right-4 bg-white border border-hairline mt-1 rounded-lg shadow-lg z-50 max-h-56 overflow-y-auto">
            {CATEGORIES_LIST.filter(c => c.toLowerCase().includes(searchQuery.toLowerCase())).map(c => (
              <button
                key={c}
                onClick={() => handleAutoCompleteClick(c)}
                className="w-full text-left px-4 py-2 text-xs font-bold hover:bg-surface-container-low text-on-surface flex items-center justify-between"
              >
                <span>{c} (종류)</span>
                <span className="text-[9px] bg-secondary-container text-on-secondary-container px-2 py-0.5 rounded-full font-mono font-bold uppercase">RECO</span>
              </button>
            ))}
            {bakeries.filter(b => b.name.toLowerCase().includes(searchQuery.toLowerCase())).map(b => (
              <button
                key={b.id}
                onClick={() => handleAutoCompleteClick(b.name)}
                className="w-full text-left px-4 py-2 text-xs font-bold hover:bg-surface-container-low text-on-surface flex items-center gap-1.5"
              >
                <MapPin size={12} className="text-on-surface-variant" />
                <span>{b.name}</span>
              </button>
            ))}
            <div className="p-2 border-t border-hairline flex justify-end">
              <button 
                onClick={() => setShowAutoComplete(false)}
                className="text-[10px] text-on-surface-variant hover:text-primary font-bold cursor-pointer"
              >
                닫기
              </button>
            </div>
          </div>
        )}

        {/* Recent Searches */}
        {!searchQuery && recentSearches.length > 0 && (
          <div className="mt-3">
            <span className="text-[9px] font-mono font-bold text-on-surface-variant block mb-1.5 uppercase tracking-wider">RECENT SEARCHES</span>
            <div className="flex flex-wrap gap-1.5">
              {recentSearches.map((term, i) => (
                <div
                  key={i}
                  className="inline-flex items-center gap-1 text-xs text-on-surface bg-surface-container-low border border-hairline pl-3 pr-1.5 py-1 rounded-full hover:bg-surface-container-high transition-colors font-bold"
                >
                  <button
                    onClick={() => {
                      setSearchQuery(term);
                      if (triggerSearch) {
                        triggerSearch(term);
                      }
                    }}
                    className="cursor-pointer text-left hover:text-primary transition-colors"
                  >
                    {term}
                  </button>
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      deleteRecentSearch(term);
                    }}
                    className="p-0.5 rounded-full hover:bg-black/10 text-on-surface-variant hover:text-red-500 transition-colors cursor-pointer flex items-center justify-center"
                    title="삭제"
                  >
                    <X size={10} />
                  </button>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* Search Results list inside search box card */}
        {searchQuery.trim() && (
          <div className="mt-3.5 border-t border-hairline pt-3 animate-fade-in">
            <div className="flex justify-between items-center mb-2">
              <span className="text-[10px] font-bold text-on-surface-variant uppercase tracking-wider">
                검색 결과 ({filteredBakeries.length}개)
              </span>
              <button 
                onClick={() => {
                  setSearchQuery("");
                  setShowAutoComplete(false);
                }}
                className="text-[10px] font-bold text-primary hover:underline cursor-pointer"
              >
                검색 초기화
              </button>
            </div>
            {filteredBakeries.length > 0 ? (
              <div className="space-y-2 max-h-60 overflow-y-auto pr-1 no-scrollbar">
                {filteredBakeries.map(bakery => {
                  const isSelected = selectedBakery?.id === bakery.id;
                  const emoji = getBakeryEmoji(bakery.categories);
                  return (
                    <div
                      key={bakery.id}
                      onClick={() => {
                        setSelectedBakery(bakery);
                        panToCoordinates(bakery.latitude, bakery.longitude);
                        setShowAutoComplete(false);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border cursor-pointer transition-all ${
                        isSelected 
                          ? "bg-primary/10 border-primary" 
                          : "bg-surface-container-lowest border-hairline hover:bg-surface-container-low"
                      }`}
                    >
                      <div className="w-8 h-8 rounded-lg bg-surface-container-low flex items-center justify-center border border-hairline text-base select-none">
                        {emoji}
                      </div>
                      <div className="min-w-0 flex-1">
                        <h4 className="text-xs font-bold text-on-surface truncate">{bakery.name}</h4>
                        <p className="text-[9px] text-on-surface-variant truncate font-medium mt-0.5">
                          {bakery.categories.join(", ")} · ★ {Number(bakery.rating).toFixed(1)}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>
            ) : (
              <p className="text-center text-xs text-on-surface-variant py-4">검색 결과가 없습니다.</p>
            )}
          </div>
        )}
      </div>
    </div>
  );
}

// Side Panel Details and Recommendation Component
function MapDetailPanel({
  bakeries,
  selectedBakery,
  setSelectedBakery,
  selectedCourse,
  setSelectedCourse,
  onOpenAuth,
  onToggleBookmark,
  getWorkingStatus,
  user,
  panToCoordinates,
  onSelectBakery,
  activeList,
  setActiveList,
  userLat,
  userLng,
}: {
  bakeries: Bakery[];
  selectedBakery: Bakery | null;
  setSelectedBakery: (b: Bakery | null) => void;
  selectedCourse: Course | null;
  setSelectedCourse: (c: Course | null) => void;
  onOpenAuth: () => void;
  onToggleBookmark: (id: string) => void;
  getWorkingStatus: (b: Bakery) => { text: string; color: string };
  user: UserProfile | null;
  panToCoordinates: (lat: number, lng: number) => void;
  onSelectBakery?: (b: Bakery) => void;
  activeList: { title: string; bakeries: Bakery[] } | null;
  setActiveList: (list: { title: string; bakeries: Bakery[] } | null) => void;
  userLat: number;
  userLng: number;
}) {
  const [recommendData, setRecommendData] = useState<{ keyword: string; naverCount: number; bakeries: Bakery[] } | null>(null);
  const [loading, setLoading] = useState(true);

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
      const scrollAmount = direction === "left" ? -180 : 180;
      trendScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  useEffect(() => {
    if (recommendData) {
      setShowTrendLeft(false);
      setShowTrendRight(true);
    }
  }, [recommendData]);

  useEffect(() => {
    async function fetchNaverRecommend() {
      try {
        const res = await fetch("/api/naver-search-recommend");
        if (res.ok) {
          const data = await res.json();
          setRecommendData(data);
        } else {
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

  return (
    <div className="w-full lg:w-[380px] shrink-0 flex flex-col gap-4 lg:col-start-1 lg:row-start-2 lg:max-h-[calc(100vh-270px)] lg:overflow-y-auto pr-1 order-3 lg:order-none">
      {/* Active Selected Course Sheet */}
      {selectedCourse && !selectedBakery ? (
        <div className="bg-white border-2 border-[#fc4c02]/40 rounded-[28px] overflow-hidden shadow-xl p-4.5 space-y-3.5 animate-slide-up">
          <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
            <div className="min-w-0 flex-1">
              <span className="inline-block text-[9px] font-bold text-[#fc4c02] bg-[#fc4c02]/10 border border-[#fc4c02]/20 px-2 py-0.5 rounded-full uppercase tracking-wider mb-1">
                🗺️ {selectedCourse.theme || "AI 추천 빵지순례"}
              </span>
              <h3 className="text-sm font-black text-black truncate">{selectedCourse.title}</h3>
              <p className="text-[10px] text-black/60 font-medium mt-1 leading-relaxed break-keep">
                {selectedCourse.description}
              </p>
            </div>
            <button
              onClick={() => setSelectedCourse(null)}
              className="p-1.5 hover:bg-slate-100 rounded-full text-black/40 hover:text-red-500 cursor-pointer transition-all shrink-0 ml-2"
              title="코스 해제"
            >
              <X size={16} />
            </button>
          </div>

          <div className="flex items-center justify-between text-xs text-black/70 font-bold bg-[#fcfbf9] p-2.5 rounded-xl border border-hairline">
            <span>총 이동 거리: <strong className="text-[#fc4c02]">{selectedCourse.totalDistance}km</strong></span>
            <span>예상 소요: <strong className="text-[#fc4c02]">{selectedCourse.totalDuration}분</strong></span>
          </div>

          <div className="space-y-2">
            <h4 className="text-[11px] font-black text-black flex items-center gap-1">
              <span>📍 순례 코스 방문 경로</span>
              <span className="text-[9px] text-[#fc4c02]">({selectedCourse.bakeryIds.length}곳)</span>
            </h4>
            <div className="space-y-2 max-h-[300px] overflow-y-auto pr-1 no-scrollbar">
              {selectedCourse.bakeryIds.map((bid, idx) => {
                let bObj = bakeries.find(b => b.id === bid);
                if (!bObj) return null;
                const emoji = getBakeryEmoji(bObj.categories);

                // Calculate distance to next bakery
                let nextLegDistText = "";
                if (idx < selectedCourse.bakeryIds.length - 1) {
                  const nextId = selectedCourse.bakeryIds[idx + 1];
                  let nextBObj = bakeries.find(b => b.id === nextId);
                  if (nextBObj) {
                    const distKm = getDistance(bObj.latitude, bObj.longitude, nextBObj.latitude, nextBObj.longitude);
                    nextLegDistText = distKm < 1 ? `${Math.round(distKm * 1000)}m` : `${distKm.toFixed(1)}km`;
                  }
                }

                return (
                  <React.Fragment key={bid}>
                    <div
                      onClick={() => {
                        setSelectedBakery(bObj);
                        panToCoordinates(bObj.latitude, bObj.longitude);
                      }}
                      className="flex items-center gap-2.5 p-2 rounded-xl border border-hairline bg-surface-container-lowest hover:bg-slate-50 hover:border-primary/40 cursor-pointer transition-all"
                    >
                      <span className={`w-5 h-5 rounded-full text-white text-[10px] font-black flex items-center justify-center shrink-0 ${
                        bObj.categories.includes("지하철역") || bObj.categories.includes("출발점")
                          ? "bg-blue-600 font-mono"
                          : "bg-[#fc4c02]"
                      }`}>
                        {bObj.categories.includes("지하철역") || bObj.categories.includes("출발점") ? "🚉" : idx + 1}
                      </span>
                      <div className="w-8 h-8 rounded-lg overflow-hidden border border-hairline shrink-0 flex items-center justify-center bg-slate-100">
                        {bObj.categories.includes("지하철역") || bObj.categories.includes("출발점") ? (
                          <span className="text-base">🚇</span>
                        ) : (
                          <img src={bObj.image} alt={bObj.name} className="w-full h-full object-cover" />
                        )}
                      </div>
                      <div className="min-w-0 flex-1">
                        <div className="flex items-center gap-1">
                          <h5 className="text-xs font-bold text-black truncate">
                            {bObj.categories.includes("지하철역") ? "" : `${emoji} `}{bObj.name}
                          </h5>
                          {(bObj.categories.includes("지하철역") || bObj.categories.includes("출발점")) && (
                            <span className="text-[8px] bg-blue-100 text-blue-700 font-bold px-1.5 py-0.2 rounded shrink-0">출발 정류장</span>
                          )}
                        </div>
                        <p className="text-[9px] text-black/50 truncate font-medium">{bObj.description || bObj.categories.join(", ")}</p>
                      </div>
                      <ChevronRight size={14} className="text-black/30 shrink-0" />
                    </div>

                    {/* Leg distance indicator badge matching reference UI */}
                    {nextLegDistText && (
                      <div className="flex justify-end my-1 pr-3">
                        <div className="bg-white border border-hairline rounded-lg px-2.5 py-0.5 text-[10px] font-mono font-bold text-on-surface-variant shadow-3xs flex items-center gap-1">
                          <span className="text-primary font-black">↓</span>
                          <span>{nextLegDistText}</span>
                        </div>
                      </div>
                    )}
                  </React.Fragment>
                );
              })}
            </div>
          </div>
        </div>
      ) : selectedBakery ? (() => {
        const distKm = getDistance(userLat, userLng, selectedBakery.latitude, selectedBakery.longitude);
        const distText = distKm < 1 ? `${Math.round(distKm * 1000)}m` : `${distKm.toFixed(1)}km`;
        const days = ["일", "월", "화", "수", "목", "금", "토"];
        const currentDay = days[new Date().getDay()];
        const todayHours = selectedBakery.visitInfo.openTime[currentDay] || "영업시간 정보 없음";

        return (
          <div className="flex flex-col gap-3 animate-slide-up">
            {/* 목록으로 돌아가기 버튼 (activeList가 있을 때 노출) */}
            {activeList && (
              <button
                onClick={() => setSelectedBakery(null)}
                className="w-full flex items-center justify-center gap-1.5 text-xs font-black text-white bg-black hover:bg-black/90 py-2.5 rounded-2xl transition-all cursor-pointer shadow-sm"
              >
                <ArrowLeft size={13} />
                <span>베이커리 목록으로 돌아가기</span>
              </button>
            )}

            <div className="bg-white border border-[#fc4c02]/30 rounded-[28px] overflow-hidden shadow-lg p-4 flex flex-col gap-3.5 border-2">
              {/* Card Main Info */}
              <div className="flex gap-3.5">
                {/* Thumbnail Image */}
                <div 
                  className="w-20 h-20 sm:w-24 sm:h-24 rounded-2xl overflow-hidden border border-hairline shrink-0 relative group cursor-pointer shadow-xs"
                  onClick={() => { if (onSelectBakery) onSelectBakery(selectedBakery); }}
                >
                  <img 
                    src={selectedBakery.image} 
                    alt={selectedBakery.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                    }}
                    className="w-full h-full object-cover transition-transform duration-300 group-hover:scale-105"
                  />
                </div>

                {/* Text info */}
                <div className="flex-1 min-w-0 flex flex-col justify-between py-0.5">
                  <div>
                    {/* Title & Save Bookmark Row */}
                    <div className="flex items-start justify-between gap-2">
                      <h3 
                        onClick={() => { if (onSelectBakery) onSelectBakery(selectedBakery); }}
                        className="text-sm sm:text-base font-black text-black hover:text-[#fc4c02] cursor-pointer transition-colors leading-snug break-keep"
                      >
                        {selectedBakery.name}
                      </h3>
                      <button
                        onClick={() => {
                          if (!user || user.uid.startsWith("guest-")) {
                            onOpenAuth();
                          } else {
                            onToggleBookmark(selectedBakery.id);
                          }
                        }}
                        className="p-1 hover:bg-slate-100 rounded-full transition-colors cursor-pointer shrink-0"
                        title="찜하기"
                      >
                        <Bookmark 
                          size={16} 
                          fill={user && !user.uid.startsWith("guest-") && user.savedBakeries.includes(selectedBakery.id) ? "#fc4c02" : "none"} 
                          className={user && !user.uid.startsWith("guest-") && user.savedBakeries.includes(selectedBakery.id) ? "text-[#fc4c02]" : "text-black/40 hover:text-[#fc4c02]"}
                        />
                      </button>
                    </div>

                    {/* Rating and Distance */}
                    <div className="flex flex-wrap items-center gap-x-1.5 gap-y-1 text-[10px] sm:text-xs text-black/60 font-bold mt-1">
                      <span className="text-[#fc4c02] font-black flex items-center gap-0.5">★ {Number(selectedBakery.rating).toFixed(1)}</span>
                      <span className="opacity-40">•</span>
                      <span>{distText}</span>
                    </div>

                    {/* Categories */}
                    <div className="flex flex-wrap gap-1 mt-1.5">
                      {selectedBakery.categories.slice(0, 3).map((cat) => (
                        <span key={cat} className="text-[9px] bg-amber-50 text-amber-800 border border-amber-100/60 px-1.5 py-0.5 rounded-md font-extrabold">
                          #{cat}
                        </span>
                      ))}
                    </div>
                  </div>

                  {/* Close time & Details button */}
                  <div className="flex items-center justify-between gap-2 mt-2 pt-2 border-t border-dashed border-black/10">
                    <span className={`text-[10px] font-extrabold whitespace-nowrap ${
                      getWorkingStatus(selectedBakery).text === "영업중" ? "text-emerald-600" : "text-red-500"
                    }`}>
                      ● {getWorkingStatus(selectedBakery).text} {todayHours}
                    </span>
                    
                    <button
                      onClick={() => {
                        if (onSelectBakery) onSelectBakery(selectedBakery);
                      }}
                      className="bg-black hover:bg-black/95 text-white font-black text-[10px] sm:text-[11px] px-3.5 py-1.5 rounded-xl transition-all active:scale-95 cursor-pointer shadow-2xs"
                    >
                      상세보기
                    </button>
                  </div>
                </div>
              </div>

              {/* Representative menu or description */}
              <div className="bg-[#fcfbf9] border border-black/5 rounded-2xl p-3 space-y-2 text-xs text-black/70">
                <div className="flex items-center gap-1.5 font-black text-black text-xs">
                  <span>🥐</span>
                  <span>인기 대표 메뉴</span>
                </div>
                {selectedBakery.representativeMenu && selectedBakery.representativeMenu.length > 0 ? (
                  <div className="flex flex-col sm:flex-row gap-2">
                    {selectedBakery.representativeMenu.slice(0, 2).map((m) => (
                      <div key={m.id} className="flex-1 flex items-center gap-2 bg-white p-2 rounded-xl border border-black/5 shadow-3xs min-w-0">
                        <img 
                          src={m.image} 
                          alt={m.name} 
                          referrerPolicy="no-referrer" 
                          onError={(e) => {
                            e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                          }}
                          className="w-10 h-10 object-cover rounded-lg border border-black/5 shrink-0" 
                        />
                        <div className="min-w-0 flex-1">
                          <span className="font-extrabold text-[10px] text-black block truncate">{m.name}</span>
                          <span className="text-[9px] font-mono font-black text-[#fc4c02] block mt-0.5">{m.price.toLocaleString()}원</span>
                        </div>
                      </div>
                    ))}
                  </div>
                ) : (
                  <p className="text-[11px] text-black/50 leading-relaxed break-keep font-medium">
                    {selectedBakery.description}
                  </p>
                )}
              </div>

              <div className="flex justify-end pt-1 border-t border-hairline mt-1">
                <button 
                  onClick={() => setSelectedBakery(null)}
                  className="text-xs font-black text-black/40 hover:text-red-500 cursor-pointer px-2 py-1 transition-colors"
                >
                  닫기
                </button>
              </div>
            </div>
          </div>
        );
      })() : activeList ? (
        <div className="bg-white border border-hairline rounded-[24px] overflow-hidden shadow-md animate-slide-up flex flex-col p-4.5 space-y-3.5">
          <div className="flex items-center justify-between pb-2.5 border-b border-hairline">
            <div className="min-w-0">
              <h3 className="text-xs font-extrabold text-choco-brown flex items-center gap-1 truncate">
                <span>{activeList.title}</span>
              </h3>
              <p className="text-[9px] text-[#fc4c02] font-black mt-1 flex items-center gap-1 font-mono uppercase tracking-wider">
                📍 실시간 인증 베이커리 정보
              </p>
            </div>
            <button
              onClick={() => setActiveList(null)}
              className="p-1.5 hover:bg-slate-100 rounded-full text-on-surface-variant hover:text-primary cursor-pointer transition-all active:scale-90 shrink-0"
              title="리스트 닫기"
            >
              <X size={15} />
            </button>
          </div>

          <div className="space-y-2.5 max-h-[350px] sm:max-h-[460px] overflow-y-auto pr-1 no-scrollbar">
            {activeList.bakeries.length > 0 ? (
              activeList.bakeries.map((bakery, idx) => {
                const emoji = getBakeryEmoji(bakery.categories);
                return (
                  <div
                    key={bakery.id}
                    onClick={() => {
                      setSelectedBakery(bakery);
                      panToCoordinates(bakery.latitude, bakery.longitude);
                    }}
                    className="group bg-surface-container-lowest border border-hairline hover:border-primary/40 rounded-2xl p-2.5 flex gap-3 cursor-pointer transition-all hover:shadow-2xs active:scale-[0.99] hover:bg-slate-50/50"
                  >
                    {/* Thumbnail without Rank Badge */}
                    <div className="relative w-16 h-16 rounded-xl overflow-hidden border border-hairline shrink-0 shadow-2xs">
                      <img
                        src={bakery.image}
                        alt={bakery.name}
                        referrerPolicy="no-referrer"
                        onError={(e) => {
                          e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                        }}
                        className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-500"
                      />
                    </div>

                    {/* Info */}
                    <div className="min-w-0 flex-1 flex flex-col justify-between py-0.5">
                      <div>
                        <h4 className="text-xs font-black text-on-surface group-hover:text-primary transition-colors truncate">
                          {emoji} {bakery.name}
                        </h4>
                        <div className="flex items-center gap-1.5 mt-1">
                          <span className="text-[10px] text-primary font-black flex items-center gap-0.5">★ {Number(bakery.rating).toFixed(1)}</span>
                          <span className="text-[9px] text-on-surface-variant font-mono">|</span>
                          <span className="text-[9px] text-on-surface-variant font-bold">인기지수: {bakery.bookmarkCount}</span>
                        </div>
                      </div>
                      <p className="text-[9px] text-on-surface-variant truncate font-medium bg-slate-50 border border-hairline px-2 py-0.5 rounded-md w-fit">
                        {bakery.categories.join(", ")}
                      </p>
                    </div>
                  </div>
                );
              })
            ) : (
              <div className="text-center py-10 text-xs text-on-surface-variant font-extrabold flex flex-col items-center justify-center gap-2">
                <span>🍞</span>
                <span>이 지역/종류의 베이커리 정보가 준비 중입니다.</span>
              </div>
            )}
          </div>
        </div>
      ) : (
        <div className="bg-white border border-hairline rounded-[24px] p-4 space-y-3 shadow-xs animate-slide-up flex flex-col">
          <div className="space-y-0.5">
            <h3 className="text-xs sm:text-sm font-extrabold text-on-surface flex items-center gap-1.5">
              <TrendingUp className="text-primary" size={14} />
              <span>오늘의 빵 추천</span>
            </h3>
            <p className="text-[10px] text-on-surface-variant font-medium">
              실시간 인기 트렌드 기반 추천 베이커리
            </p>
          </div>

          {loading ? (
            <div className="py-6 flex flex-col items-center justify-center text-center gap-2">
              <div className="w-5 h-5 rounded-full border-2 border-primary border-t-transparent animate-spin"></div>
              <p className="text-[10px] font-bold text-on-surface-variant">트렌드 분석 중...</p>
            </div>
          ) : recommendData ? (
            <div className="space-y-3">
              {/* Spotlight Banner */}
              <div className="bg-primary/5 border border-primary/10 rounded-xl p-2.5 flex items-center justify-between gap-2 shadow-3xs">
                <div className="min-w-0">
                  <span className="text-[8px] font-mono font-bold text-primary block uppercase">TRENDING</span>
                  <h4 className="text-[11px] font-bold text-on-surface leading-tight truncate">
                    인기 급상승: <span className="text-primary font-black">"{recommendData.keyword}"</span>
                  </h4>
                  <p className="text-[9px] text-on-surface-variant leading-relaxed font-medium truncate">
                    검색량 {recommendData.naverCount.toLocaleString()}건
                  </p>
                </div>
                <div className="w-8 h-8 rounded-full bg-white border border-hairline flex items-center justify-center text-base shrink-0 shadow-3xs select-none">
                  {getBakeryEmoji([recommendData.keyword])}
                </div>
              </div>

              {/* Horizontal Scroll list inside Sidebar */}
              <div className="relative w-full flex items-center">
                {showTrendLeft && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollTrend("left");
                    }}
                    className="absolute -left-1.5 z-10 shrink-0 w-6 h-6 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary transition-all active:scale-90 cursor-pointer animate-fade-in"
                    title="이전 빵집"
                  >
                    <ChevronLeft size={12} />
                  </button>
                )}

                <div 
                  ref={trendScrollRef}
                  onScroll={handleTrendScroll}
                  className="w-full flex gap-2.5 overflow-x-auto pb-1.5 snap-x no-scrollbar scroll-smooth px-3.5"
                >
                  {recommendData.bakeries.map((bakery: Bakery) => {
                    const hasSaved = user?.savedBakeries.includes(bakery.id);
                    const emoji = getBakeryEmoji(bakery.categories);
                    
                    return (
                      <div
                        key={bakery.id}
                        className="bg-surface-container-lowest border border-hairline rounded-xl w-[145px] shrink-0 snap-start flex flex-col overflow-hidden shadow-3xs hover:border-primary/40 transition-all cursor-pointer"
                        onClick={() => {
                          setSelectedBakery(bakery);
                          panToCoordinates(bakery.latitude, bakery.longitude);
                        }}
                      >
                        {/* Bakery Image */}
                        <div className="relative h-16 w-full">
                          <img
                            src={bakery.image}
                            alt={bakery.name}
                            referrerPolicy="no-referrer"
                            onError={(e) => {
                              e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                            }}
                            className="w-full h-full object-cover"
                          />
                          <div className="absolute inset-0 bg-gradient-to-t from-black/50 via-transparent to-transparent"></div>
                          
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
                            className="absolute top-1 right-1 p-1 rounded-full bg-black/20 backdrop-blur-xs text-white hover:bg-black/40 transition-colors"
                          >
                            <Heart
                              size={9}
                              fill={hasSaved ? "#ef4444" : "none"}
                              className={hasSaved ? "text-red-500" : "text-white"}
                            />
                          </button>

                          {/* Category Badge */}
                          <span className="absolute bottom-1 left-1.5 text-[7px] font-bold text-white bg-black/60 px-1 rounded-xs">
                            {bakery.categories[0]}
                          </span>
                        </div>

                        {/* Content */}
                        <div className="p-1.5 flex-grow flex flex-col justify-between space-y-1">
                          <div className="min-w-0">
                            <h5 className="text-[10px] font-bold text-on-surface truncate flex items-center gap-0.5">
                              <span>{emoji}</span>
                              <span className="truncate">{bakery.name}</span>
                            </h5>
                            <p className="text-[8px] text-on-surface-variant font-medium leading-tight mt-0.5 line-clamp-1">
                              {bakery.description}
                            </p>
                          </div>

                          <div className="border-t border-hairline pt-1 flex items-center justify-between text-[8px] font-bold text-on-surface-variant font-mono">
                            <span>⭐ {Number(bakery.rating).toFixed(1)}</span>
                            <span className="text-primary font-bold">확인 📍</span>
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>

                {showTrendRight && (
                  <button
                    onClick={(e) => {
                      e.stopPropagation();
                      scrollTrend("right");
                    }}
                    className="absolute -right-1.5 z-10 shrink-0 w-6 h-6 rounded-full bg-white/95 border border-hairline shadow-md flex items-center justify-center text-on-surface-variant hover:text-primary transition-all active:scale-90 cursor-pointer animate-fade-in"
                    title="다음 빵집"
                  >
                    <ChevronRight size={12} />
                  </button>
                )}
              </div>
            </div>
          ) : null}
        </div>
      )}
    </div>
  );
}

// Custom Premium Interactive Virtual Map Component
export default function MapTab(props: MapTabProps) {
  // Navigation & Category states
  const [searchQuery, setSearchQuery] = useState("");
  const [showAutoComplete, setShowAutoComplete] = useState(false);
  const getStorageKey = (userId?: string) => {
    if (userId && !userId.startsWith("guest-")) {
      return `recentSearches_${userId}`;
    }
    return "recentSearches_guest";
  };

  const [recentSearches, setRecentSearches] = useState<string[]>([]);

  useEffect(() => {
    const key = getStorageKey(props.user?.uid);
    const saved = localStorage.getItem(key);
    const now = Date.now();
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        const formatted = parsed.map((item: any) => {
          if (typeof item === "string") {
            return { query: item, timestamp: now };
          }
          return item;
        });

        const valid = formatted.filter((item: any) => (now - item.timestamp) < THREE_DAYS_MS);
        setRecentSearches(valid.map((v: any) => v.query));
        localStorage.setItem(key, JSON.stringify(valid));
      } catch (e) {
        console.warn("Failed to parse recent searches:", e);
        setRecentSearches([]);
      }
    } else {
      const defaults = ["소금빵", "베이글", "망원"];
      const formattedDefaults = defaults.map(d => ({ query: d, timestamp: now }));
      setRecentSearches(defaults);
      localStorage.setItem(key, JSON.stringify(formattedDefaults));
    }
  }, [props.user?.uid]);

  const [selectedCategories, setSelectedCategories] = useState<string[]>([]);
  const [selectedBakery, setSelectedBakery] = useState<Bakery | null>(null);
  const [selectedCourse, setSelectedCourse] = useState<Course | null>(null);
  const [activeList, setActiveList] = useState<{ title: string; bakeries: Bakery[] } | null>(null);

  // Custom mockup overlay filter states
  const [isSignatureFilter, setIsSignatureFilter] = useState(false);
  const [isOpenNowFilter, setIsOpenNowFilter] = useState(false);
  const [isDistanceFilter, setIsDistanceFilter] = useState(false);



  // Trigger search across Korea dynamically using Naver Search backend API
  const triggerSearch = async (query: string) => {
    if (!query.trim()) return;
    try {
      if (props.fetchBakeries) {
        await props.fetchBakeries(query);
      }
    } catch (err) {
      console.warn("Failed to trigger nationwide search:", err);
    }
  };

  // Horizontal scroll refs & controllers
  const categoryScrollRef = useRef<HTMLDivElement>(null);
  const courseWaypointsScrollRef = useRef<HTMLDivElement>(null);

  const [showCourseLeft, setShowCourseLeft] = useState(false);
  const [showCourseRight, setShowCourseRight] = useState(true);

  const handleCourseScroll = () => {
    const container = courseWaypointsScrollRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;
    const maxScrollLeft = scrollWidth - clientWidth;
    if (maxScrollLeft <= 0) {
      setShowCourseLeft(false);
      setShowCourseRight(false);
      return;
    }
    const scrollRatio = scrollLeft / maxScrollLeft;
    setShowCourseLeft(scrollRatio > 0.2);
    setShowCourseRight(scrollRatio < 0.8);
  };

  useEffect(() => {
    setShowCourseLeft(false);
    setShowCourseRight(true);
  }, [selectedCourse]);

  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const updateScrollButtons = () => {
    const el = categoryScrollRef.current;
    if (el) {
      const { scrollLeft, scrollWidth, clientWidth } = el;
      setCanScrollLeft(scrollLeft > 2);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 2);
    }
  };

  const scrollCategory = (direction: "left" | "right") => {
    if (categoryScrollRef.current) {
      const scrollAmount = direction === "left" ? -150 : 150;
      categoryScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
      setTimeout(updateScrollButtons, 300);
    }
  };

  const scrollCourseWaypoints = (direction: "left" | "right") => {
    if (courseWaypointsScrollRef.current) {
      const scrollAmount = direction === "left" ? -150 : 150;
      courseWaypointsScrollRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  // Centering & Map Viewports
  const MANGWON_CENTER_LAT = 37.556;
  const MANGWON_CENTER_LNG = 126.901;

  const [mapCenter, setMapCenter] = useState({ lat: 37.5555, lng: 126.9030 });
  const [mapZoom, setMapZoom] = useState(12);

  // Dynamically discover and fetch Kakao registered bakeries around the center coordinates of the map!
  useEffect(() => {
    const delayDebounce = setTimeout(async () => {
      if (!mapCenter.lat || !mapCenter.lng) return;
      try {
        console.log(`[Discover Coords] Discovering bakeries around center Lat: ${mapCenter.lat}, Lng: ${mapCenter.lng}`);
        const response = await fetch("/api/bakeries/discover", {
          method: "POST",
          headers: {
            "Content-Type": "application/json"
          },
          body: JSON.stringify({
            lat: mapCenter.lat,
            lng: mapCenter.lng,
            radius: 5000 // 5km search radius
          })
        });
        
        if (response.ok) {
          const data = await response.json();
          if (data.newlyAddedCount > 0) {
            console.log(`[Discover Coords] Successfully discovered & registered ${data.newlyAddedCount} new bakeries around map view.`);
            if (props.fetchBakeries) {
              await props.fetchBakeries();
            }
          }
        }
      } catch (err) {
        console.warn("Failed to discover bakeries dynamically around map center:", err);
      }
    }, 800); // 800ms debounce to prevent API thrashing

    return () => clearTimeout(delayDebounce);
  }, [mapCenter.lat, mapCenter.lng, props.fetchBakeries]);

  // Real GPS Geolocation States
  const [userLat, setUserLat] = useState(37.5555);
  const [userLng, setUserLng] = useState(126.9030);
  const [gpsError, setGpsError] = useState("");

  // Centering animation ref
  const animationRef = useRef<number | null>(null);

  // Real Google Maps Integration States
  const [googleApiKey, setGoogleApiKey] = useState<string>("");
  const [isLoadingApiKey, setIsLoadingApiKey] = useState(true);
  const [isGoogleMapFailed, setIsGoogleMapFailed] = useState(false);
  const [googleMapErrorMsg, setGoogleMapErrorMsg] = useState("");

  const [isKakaoReady, setIsKakaoReady] = useState(false);
  const [isKakaoTimeout, setIsKakaoTimeout] = useState(false);
  const [currentHost, setCurrentHost] = useState("");

  // Safely wait for window.naver script (Naver Maps API v3)
  useEffect(() => {
    if (typeof window !== "undefined") {
      setCurrentHost(window.location.host);
    }

    const checkAndLoadNaver = () => {
      if (window.naver && window.naver.maps) {
        console.log("Naver Maps API loaded successfully!");
        setIsKakaoReady(true);
        return true;
      }
      return false;
    };

    let timeoutId: any = null;

    if (checkAndLoadNaver()) {
      return;
    }

    timeoutId = setTimeout(() => {
      setIsKakaoTimeout(true);
    }, 12000);

    const interval = setInterval(() => {
      if (checkAndLoadNaver()) {
        clearInterval(interval);
        if (timeoutId) clearTimeout(timeoutId);
      }
    }, 200);

    return () => {
      if (interval) clearInterval(interval);
      if (timeoutId) clearTimeout(timeoutId);
    };
  }, []);

  // Track category scroll changes
  useEffect(() => {
    const el = categoryScrollRef.current;
    if (el) {
      el.addEventListener("scroll", updateScrollButtons);
      window.addEventListener("resize", updateScrollButtons);
      updateScrollButtons();
      setTimeout(updateScrollButtons, 500);
    }
    return () => {
      if (el) {
        el.removeEventListener("scroll", updateScrollButtons);
      }
      window.removeEventListener("resize", updateScrollButtons);
    };
  }, [props.bakeries]);

  // --- KAKAO MAPS INTEGRATION ---
  const mapContainerRef = useRef<HTMLDivElement>(null);
  const kakaoMapInstanceRef = useRef<any>(null);
  const kakaoMarkersRef = useRef<any[]>([]);
  const kakaoPolylineRef = useRef<any>(null);
  const kakaoCircleRef = useRef<any>(null);
  const kakaoUserMarkerRef = useRef<any>(null);

  // Native Naver Map Smooth Panning
  const panToCoordinates = (targetLat: number, targetLng: number) => {
    if (kakaoMapInstanceRef.current && window.naver && window.naver.maps) {
      const moveLatLon = new window.naver.maps.LatLng(targetLat, targetLng);
      kakaoMapInstanceRef.current.panTo(moveLatLon);
    }
    setMapCenter({ lat: targetLat, lng: targetLng });
  };

  // Naver Keyword/Address Search & Automatic registration
  const searchKakaoPlaces = (query: string) => {
    if (!window.naver || !window.naver.maps || !query.trim()) return;

    const searchQueryStr = query.endsWith("빵집") || query.endsWith("베이커리") ? query : `${query} 빵집`;

    // Naver Geocoder / Service fallback
    if (window.naver.maps.Service && window.naver.maps.Service.geocode) {
      window.naver.maps.Service.geocode({ query: searchQueryStr }, async (status: any, response: any) => {
        if (status === window.naver.maps.Service.Status.OK && response.v2 && response.v2.addresses.length > 0) {
          const addresses = response.v2.addresses;
          const formatted = addresses.map((addr: any, idx: number) => {
            let mainImage = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
            const searchBread = query.trim();
            const targetBread = ["소금빵", "크루아상", "식빵", "베이글", "타르트", "단팥빵", "케이크", "스콘"].find(b => searchBread.includes(b)) || "소금빵";

            return {
              id: `naver-${idx}-${Date.now()}`,
              name: addr.roadAddress || addr.jibunAddress || searchQueryStr,
              description: `${searchQueryStr} 베이커리 맛집입니다.`,
              latitude: parseFloat(addr.y),
              longitude: parseFloat(addr.x),
              address: addr.roadAddress || addr.jibunAddress,
              phone: "전화번호 정보 없음",
              rating: 4.5 + (Math.floor(Math.random() * 5) / 10),
              image: mainImage,
              categories: [targetBread, "베이커리"],
              representativeMenu: [
                {
                  id: `menu-naver-${idx}-1`,
                  name: `시그니처 ${targetBread}`,
                  price: 3800,
                  image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
                  reason: "매일 직접 구워내는 베이커리 시그니처 메뉴입니다.",
                  reasonLabel: "대표 시그니처"
                }
              ],
              visitInfo: {
                openTime: { "월": "09:00 - 21:00", "화": "09:00 - 21:00", "수": "09:00 - 21:00", "목": "09:00 - 21:00", "금": "09:00 - 21:00", "토": "09:00 - 21:00", "일": "09:00 - 21:00" },
                hasDineIn: true,
                hasTakeout: true,
                hasCoolPack: false,
                hasParking: false
              }
            };
          });

          try {
            const res = await fetch("/api/bakeries/register", {
              method: "POST",
              headers: { "Content-Type": "application/json" },
              body: JSON.stringify(formatted)
            });
            if (res.ok && props.fetchBakeries) {
              await props.fetchBakeries();
            }
          } catch (e) {
            console.warn("Failed to register Naver Places bakeries:", e);
          }
        }
      });
    }
  };

  // Debounce search query changes
  useEffect(() => {
    if (searchQuery.trim()) {
      const handler = setTimeout(() => {
        searchKakaoPlaces(searchQuery);
        triggerSearch(searchQuery);
      }, 600);
      return () => clearTimeout(handler);
    }
  }, [searchQuery]);

  // Sync external selections
  useEffect(() => {
    if (props.selectedBakeryFromOther) {
      const b = props.selectedBakeryFromOther;
      setSelectedBakery(b);
      panToCoordinates(b.latitude, b.longitude);
      props.setSelectedBakeryFromOther(null);
    }
  }, [props.selectedBakeryFromOther]);

  // Centering & Zoom when selectedBakery changes
  useEffect(() => {
    if (selectedBakery) {
      setMapZoom(16);
      panToCoordinates(selectedBakery.latitude, selectedBakery.longitude);
    }
  }, [selectedBakery]);

  useEffect(() => {
    if (props.selectedCourseFromOther) {
      const course = props.selectedCourseFromOther;
      setSelectedCourse(course);
      setSelectedBakery(null);
      
      const courseBakeries = course.bakeryIds
        .map(id => props.bakeries.find(x => x.id === id))
        .filter((b): b is Bakery => b !== undefined);

      if (courseBakeries.length > 0 && kakaoMapInstanceRef.current && window.naver && window.naver.maps) {
        const bounds = new window.naver.maps.LatLngBounds();
        courseBakeries.forEach(b => {
          bounds.extend(new window.naver.maps.LatLng(b.latitude, b.longitude));
        });
        kakaoMapInstanceRef.current.fitBounds(bounds);
      } else if (courseBakeries.length > 0) {
        const avgLat = courseBakeries.reduce((sum, b) => sum + b.latitude, 0) / courseBakeries.length;
        const avgLng = courseBakeries.reduce((sum, b) => sum + b.longitude, 0) / courseBakeries.length;
        panToCoordinates(avgLat, avgLng);
        setMapZoom(14);
      }

      if (props.setSelectedCourseFromOther) {
        props.setSelectedCourseFromOther(null);
      }
    }
  }, [props.selectedCourseFromOther, props.setSelectedCourseFromOther, props.bakeries, isKakaoReady]);

  useEffect(() => {
    if (props.searchQueryFromOther) {
      setSearchQuery(props.searchQueryFromOther);
      const matchCat = CATEGORIES_LIST.find(c => c === props.searchQueryFromOther);
      if (matchCat) {
        setSelectedCategories([matchCat]);
      } else {
        setSelectedCategories([]);
      }
      triggerSearch(props.searchQueryFromOther);
      if (props.setSearchQueryFromOther) {
        props.setSearchQueryFromOther("");
      }
    }
  }, [props.searchQueryFromOther, props.setSearchQueryFromOther]);

  // Trigger GPS Geolocation tracking & 1km Radius Map Panning
  const triggerRealGPS = () => {
    if (!navigator.geolocation) {
      setGpsError("이 브라우저에서는 실시간 GPS를 지원하지 않습니다.");
      return;
    }
    setGpsError("");
    navigator.geolocation.getCurrentPosition(
      (position) => {
        const { latitude, longitude } = position.coords;
        setUserLat(latitude);
        setUserLng(longitude);
        panToCoordinates(latitude, longitude);
        // Level 3 in Kakao Map shows approx ~1km radius view
        setMapZoom(16);
      },
      (error) => {
        console.warn("Geolocation tracking error:", error);
        setGpsError("GPS 위치 권한을 확인하거나, iframe 환경인 경우 상단 '새 탭으로 열기'를 클릭해 주세요.");
      },
      { enableHighAccuracy: true, timeout: 8000 }
    );
  };

  useEffect(() => {
    triggerRealGPS();
  }, []);

  const addRecentSearch = (query: string) => {
    if (!query.trim()) return;
    const cleanQ = query.trim();
    const key = getStorageKey(props.user?.uid);
    const now = Date.now();
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

    const saved = localStorage.getItem(key);
    let items: { query: string; timestamp: number }[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        items = parsed.map((item: any) => {
          if (typeof item === "string") {
            return { query: item, timestamp: now };
          }
          return item;
        });
      } catch (e) {
        items = [];
      }
    }

    const filteredOld = items.filter(item => item.query !== cleanQ && (now - item.timestamp) < THREE_DAYS_MS);
    const updated = [{ query: cleanQ, timestamp: now }, ...filteredOld].slice(0, 10);

    setRecentSearches(updated.map(u => u.query));
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const deleteRecentSearch = (query: string) => {
    const key = getStorageKey(props.user?.uid);
    const now = Date.now();
    const THREE_DAYS_MS = 3 * 24 * 60 * 60 * 1000;

    const saved = localStorage.getItem(key);
    let items: { query: string; timestamp: number }[] = [];
    if (saved) {
      try {
        const parsed = JSON.parse(saved);
        items = parsed.map((item: any) => {
          if (typeof item === "string") {
            return { query: item, timestamp: now };
          }
          return item;
        });
      } catch (e) {
        items = [];
      }
    }

    const updated = items.filter(item => item.query !== query && (now - item.timestamp) < THREE_DAYS_MS);

    setRecentSearches(updated.map(u => u.query));
    localStorage.setItem(key, JSON.stringify(updated));
  };

  const filteredBakeries = props.bakeries.filter(bakery => {
    // If a course is selected, strictly display ONLY the bakeries included in this course
    if (selectedCourse) {
      return selectedCourse.bakeryIds.includes(bakery.id);
    }

    if (searchQuery.trim()) {
      const q = searchQuery.toLowerCase().trim();
      const matchName = bakery.name.toLowerCase().includes(q);
      const matchDesc = bakery.description.toLowerCase().includes(q);
      const matchCat = bakery.categories.some(c => c.toLowerCase().includes(q));
      const matchMenu = bakery.representativeMenu.some(m => m.name.toLowerCase().includes(q));
      if (!matchName && !matchDesc && !matchCat && !matchMenu) return false;
    }

    if (selectedCategories.length > 0) {
      const matchesAll = selectedCategories.every(cat => bakery.categories.includes(cat));
      if (!matchesAll) return false;
    }

    if (isSignatureFilter) {
      if (bakery.rating < 4.7) return false;
    }

    if (isOpenNowFilter) {
      const statusObj = getWorkingStatus(bakery);
      if (statusObj.text !== "영업중") return false;
    }

    return true;
  });

  const finalFilteredBakeries = selectedCourse
    ? selectedCourse.bakeryIds
        .map(id => props.bakeries.find(b => b.id === id))
        .filter((b): b is Bakery => b !== undefined)
    : isDistanceFilter
    ? [...filteredBakeries].sort((a, b) => {
        const distA = getDistance(userLat, userLng, a.latitude, a.longitude);
        const distB = getDistance(userLat, userLng, b.latitude, b.longitude);
        return distA - distB;
      })
    : filteredBakeries;

  const toggleCategory = (cat: string) => {
    if (selectedCategories.includes(cat)) {
      const updated = selectedCategories.filter(c => c !== cat);
      setSelectedCategories(updated);
      if (updated.length > 0) {
        const filtered = props.bakeries.filter(b => updated.every(c => b.categories.includes(c)));
        const sorted = [...filtered].sort((a, b) => b.bookmarkCount - a.bookmarkCount);
        setActiveList({
          title: `🍞 ${updated.join(" + ")} 베이커리 리스트`,
          bakeries: sorted
        });
      } else {
        setActiveList(null);
      }
    } else {
      const updated = [...selectedCategories, cat];
      setSelectedCategories(updated);
      triggerSearch(cat);
      
      const filtered = props.bakeries.filter(b => updated.every(c => b.categories.includes(c)));
      const sorted = [...filtered].sort((a, b) => b.bookmarkCount - a.bookmarkCount);
      setActiveList({
        title: `🍞 ${updated.join(" + ")} 베이커리 리스트`,
        bakeries: sorted
      });
      setSelectedBakery(null);
    }
  };

  useEffect(() => {
    if (activeList) {
      if (activeList.title.startsWith("📍")) {
        const hubName = activeList.title.replace("📍 ", "").replace(" 베이커리 리스트", "");
        let filtered: Bakery[] = [];
        if (hubName === "전국 전체") {
          filtered = props.bakeries;
        } else {
          const localName = hubName.split(" ").pop() || "";
          filtered = props.bakeries.filter(b => b.address.includes(localName) || b.name.includes(localName));
        }
        const sorted = [...filtered].sort((a, b) => b.bookmarkCount - a.bookmarkCount);
        setActiveList({
          title: activeList.title,
          bakeries: sorted
        });
      } else if (activeList.title.startsWith("🍞")) {
        const filtered = props.bakeries.filter(b => selectedCategories.every(c => b.categories.includes(c)));
        const sorted = [...filtered].sort((a, b) => b.bookmarkCount - a.bookmarkCount);
        setActiveList({
          title: activeList.title,
          bakeries: sorted
        });
      }
    }
  }, [props.bakeries]);

  // Reset viewport orientation
  const resetMap = () => {
    panToCoordinates(36.25, 127.80);
    setMapZoom(7);
  };

  // Naver Map Instance Initializer
  useEffect(() => {
    if (!isKakaoReady || !mapContainerRef.current || !window.naver || !window.naver.maps) return;

    const container = mapContainerRef.current;
    const options = {
      center: new window.naver.maps.LatLng(mapCenter.lat, mapCenter.lng),
      zoom: mapZoom,
      zoomControl: false,
      mapDataControl: false,
      scaleControl: false
    };

    const map = new window.naver.maps.Map(container, options);
    kakaoMapInstanceRef.current = map;

    // Event listener for map bounds/zoom changes
    const listener = window.naver.maps.Event.addListener(map, 'idle', () => {
      const center = map.getCenter();
      const zoom = map.getZoom();
      setMapCenter({ lat: center.lat(), lng: center.lng() });
      setMapZoom(zoom);
    });

    return () => {
      if (listener) window.naver.maps.Event.removeListener(listener);
      if (kakaoMapInstanceRef.current) {
        kakaoMapInstanceRef.current = null;
      }
    };
  }, [isKakaoReady]);

  // Sync zoom changes to Naver Map
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstanceRef.current || !window.naver || !window.naver.maps) return;
    if (kakaoMapInstanceRef.current.getZoom() !== mapZoom) {
      kakaoMapInstanceRef.current.setZoom(mapZoom);
    }
  }, [mapZoom, isKakaoReady]);

  // Sync bakery markers with custom Marker DOM
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstanceRef.current || !window.naver || !window.naver.maps) return;

    // Clear old markers
    kakaoMarkersRef.current.forEach(marker => marker.setMap(null));
    kakaoMarkersRef.current = [];

    const map = kakaoMapInstanceRef.current;

    finalFilteredBakeries.forEach(bakery => {
      const isSelected = selectedBakery?.id === bakery.id;
      const isInCourse = selectedCourse?.bakeryIds.includes(bakery.id);
      const emoji = getBakeryEmoji(bakery.categories);

      let courseStepNum = 0;
      if (selectedCourse) {
        const stepIdx = selectedCourse.bakeryIds.indexOf(bakery.id);
        if (stepIdx !== -1) {
          courseStepNum = stepIdx + 1;
        }
      }

      const isTransitStation = bakery.categories.includes("지하철역") || bakery.categories.includes("출발점");

      const markerHtml = `
        <div class="relative flex flex-col items-center cursor-pointer select-none transition-transform duration-150 hover:scale-105">
          <div class="relative flex flex-col items-center animate-fade-in">
            ${isSelected ? `
              <div class="flex items-center justify-center w-11 h-11 bg-white border-2 border-[#fc4c02] text-choco-brown rounded-2xl shadow-xl z-50 scale-110 relative">
                <span class="text-xl select-none leading-none">${isTransitStation ? "🚇" : emoji}</span>
              </div>
              <div class="w-2 h-2 -mt-1 rotate-45 border-r border-b bg-white border-[#fc4c02]"></div>
              <div class="mt-1 px-2 py-0.5 rounded-md text-[9px] font-black shadow-md whitespace-nowrap border bg-white text-[#fc4c02] border-[#fc4c02] tracking-wider font-extrabold max-w-[120px] truncate">
                ${courseStepNum > 0 ? `[${courseStepNum}] ` : ''}${bakery.name}
              </div>
            ` : `
              <div class="flex items-center justify-center w-9 h-9 rounded-full shadow-md border relative ${
                isInCourse 
                  ? isTransitStation ? "bg-blue-600 border-white text-white scale-110 z-30" : "bg-[#fc4c02] border-white text-white scale-105 z-25" 
                  : "bg-white border-choco-brown/30 text-choco-brown"
              }">
                ${isInCourse ? `
                  <span class="text-xs font-black select-none leading-none">${isTransitStation ? "🚉" : courseStepNum}</span>
                ` : `
                  <span class="text-base select-none leading-none">${emoji}</span>
                `}
              </div>
              <div class="w-2 h-2 -mt-1 rotate-45 border-r border-b ${
                isInCourse ? (isTransitStation ? "bg-blue-600 border-white" : "bg-[#fc4c02] border-white") : "bg-white border-choco-brown/30"
              }"></div>
              <div class="mt-1 px-2 py-0.5 rounded-md text-[9px] font-black shadow-md whitespace-nowrap border ${
                isInCourse ? "bg-white text-[#fc4c02] border-[#fc4c02]" : "bg-white text-choco-brown border-choco-brown/20"
              } max-w-[130px] truncate">
                ${courseStepNum > 0 ? `[${courseStepNum}] ` : ''}${bakery.name}
              </div>
            `}
          </div>
        </div>
      `;

      const marker = new window.naver.maps.Marker({
        position: new window.naver.maps.LatLng(bakery.latitude, bakery.longitude),
        map: map,
        icon: {
          content: markerHtml,
          anchor: new window.naver.maps.Point(20, 40)
        }
      });

      window.naver.maps.Event.addListener(marker, 'click', () => {
        setSelectedBakery(bakery);
        panToCoordinates(bakery.latitude, bakery.longitude);
      });

      kakaoMarkersRef.current.push(marker);
    });
  }, [finalFilteredBakeries, selectedBakery, selectedCourse, isKakaoReady]);

  // Sync real-time GPS user dot overlay
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstanceRef.current || !window.naver || !window.naver.maps) return;

    if (kakaoUserMarkerRef.current) {
      kakaoUserMarkerRef.current.setMap(null);
    }

    const map = kakaoMapInstanceRef.current;

    const userHtml = `
      <div class="relative flex items-center justify-center w-9 h-9">
        <div class="absolute w-7 h-7 bg-[#fc4c02]/30 rounded-full animate-ping"></div>
        <div class="w-4 h-4 bg-[#fc4c02] border-2 border-white rounded-full shadow-md"></div>
      </div>
    `;

    const userMarker = new window.naver.maps.Marker({
      position: new window.naver.maps.LatLng(userLat, userLng),
      map: map,
      icon: {
        content: userHtml,
        anchor: new window.naver.maps.Point(18, 18)
      },
      zIndex: 100
    });

    kakaoUserMarkerRef.current = userMarker;
  }, [userLat, userLng, isKakaoReady]);

  // Sync active course polyline routing
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstanceRef.current || !window.naver || !window.naver.maps) return;

    if (kakaoPolylineRef.current) {
      kakaoPolylineRef.current.setMap(null);
      kakaoPolylineRef.current = null;
    }

    if (!selectedCourse) return;

    const map = kakaoMapInstanceRef.current;

    const path = selectedCourse.bakeryIds
      .map(id => {
        const b = props.bakeries.find(bak => bak.id === id);
        return b ? new window.naver.maps.LatLng(b.latitude, b.longitude) : null;
      })
      .filter((pos): pos is any => pos !== null);

    if (path.length === 0) return;

    const polyline = new window.naver.maps.Polyline({
      map: map,
      path: path,
      strokeColor: '#fc4c02',
      strokeWeight: 5,
      strokeOpacity: 0.9,
      strokeStyle: 'solid'
    });

    kakaoPolylineRef.current = polyline;

    return () => {
      if (polyline) {
        polyline.setMap(null);
      }
    };
  }, [selectedCourse, props.bakeries, isKakaoReady]);

  // Sync selected bakery 2km circle helper
  useEffect(() => {
    if (!isKakaoReady || !kakaoMapInstanceRef.current || !window.naver || !window.naver.maps) return;

    if (kakaoCircleRef.current) {
      kakaoCircleRef.current.setMap(null);
      kakaoCircleRef.current = null;
    }

    if (!selectedBakery) return;

    const map = kakaoMapInstanceRef.current;

    const circle = new window.naver.maps.Circle({
      map: map,
      center: new window.naver.maps.LatLng(selectedBakery.latitude, selectedBakery.longitude),
      radius: 2000,
      strokeWeight: 1,
      strokeColor: '#fc4c02',
      strokeOpacity: 0.3,
      fillColor: '#fc4c02',
      fillOpacity: 0.05
    });

    kakaoCircleRef.current = circle;
  }, [selectedBakery, isKakaoReady]);



  return (
    <div className="flex flex-col lg:grid lg:grid-cols-[380px_1fr] lg:grid-rows-[auto_1fr] h-full lg:h-[calc(100vh-140px)] min-h-[500px] w-full gap-5 relative select-none overflow-y-auto lg:overflow-visible pb-10 lg:pb-0">
      <MapSearchBar
        bakeries={props.bakeries}
        searchQuery={searchQuery}
        setSearchQuery={setSearchQuery}
        showAutoComplete={showAutoComplete}
        setShowAutoComplete={setShowAutoComplete}
        recentSearches={recentSearches}
        addRecentSearch={addRecentSearch}
        deleteRecentSearch={deleteRecentSearch}
        filteredBakeries={finalFilteredBakeries}
        selectedBakery={selectedBakery}
        setSelectedBakery={setSelectedBakery}
        panToCoordinates={panToCoordinates}
        triggerSearch={triggerSearch}
      />

      <MapDetailPanel
        bakeries={props.bakeries}
        selectedBakery={selectedBakery}
        setSelectedBakery={setSelectedBakery}
        selectedCourse={selectedCourse}
        setSelectedCourse={setSelectedCourse}
        onOpenAuth={props.onOpenAuth}
        onToggleBookmark={props.onToggleBookmark}
        getWorkingStatus={getWorkingStatus}
        user={props.user}
        panToCoordinates={panToCoordinates}
        onSelectBakery={props.onSelectBakery}
        activeList={activeList}
        setActiveList={setActiveList}
        userLat={userLat}
        userLng={userLng}
      />

      {/* Map Viewport & Regional Jumps Combined Container */}
      <div 
        className={`w-full bg-[#f5f3f0] border border-choco-brown/10 rounded-3xl overflow-hidden relative flex flex-col shadow-sm transition-all duration-300 lg:col-start-2 lg:row-start-1 lg:row-span-2 order-2 lg:order-none ${
          selectedBakery 
            ? "h-[280px] lg:h-full shrink-0" 
            : "h-[380px] lg:h-full shrink-0"
        }`}
      >
        {/* Category Filters Overlaid Top */}
        <div className="absolute top-4 left-4 right-4 z-40 flex items-center pointer-events-none">
          {canScrollLeft && (
            <button 
              onClick={() => scrollCategory("left")}
              className="absolute -left-1 z-50 pointer-events-auto shrink-0 w-6 h-6 rounded-full bg-white/95 backdrop-blur-xs border border-choco-brown/15 shadow-md flex items-center justify-center text-choco-brown hover:bg-gray-100 transition-all active:scale-90 cursor-pointer"
              title="왼쪽 카테고리 더보기"
            >
              <ChevronLeft size={10} />
            </button>
          )}

          <div 
            ref={categoryScrollRef}
            className="grow flex gap-1.5 overflow-x-auto pb-1 px-5 pointer-events-auto snap-x max-w-full no-scrollbar scroll-smooth"
            onScroll={updateScrollButtons}
          >
            {CATEGORIES_LIST.map(cat => {
              const selected = selectedCategories.includes(cat);
              const emoji = getCategoryEmoji(cat);
              return (
                <button
                  key={cat}
                  onClick={() => toggleCategory(cat)}
                  className={`snap-start shrink-0 text-xs font-bold px-3 py-1.5 rounded-full border transition-all flex items-center gap-1.5 cursor-pointer shadow-2xs ${
                    selected 
                      ? "bg-primary text-white border-primary scale-105" 
                      : "bg-white/95 backdrop-blur-xs text-choco-brown border-choco-brown/10 hover:bg-surface-variant/20"
                  }`}
                >
                  <span className="text-sm select-none">{emoji}</span>
                  <span>{cat}</span>
                </button>
              );
            })}
          </div>

          {canScrollRight && (
            <button 
              onClick={() => scrollCategory("right")}
              className="absolute -right-1 z-50 pointer-events-auto shrink-0 w-6 h-6 rounded-full bg-white/95 backdrop-blur-xs border border-choco-brown/15 shadow-md flex items-center justify-center text-choco-brown hover:bg-gray-100 transition-all active:scale-90 cursor-pointer"
              title="오른쪽 카테고리 더보기"
            >
              <ChevronRight size={10} />
            </button>
          )}
        </div>

        {/* Real GPS Indicator & Locator Button */}
        <div className="absolute top-16 right-4 z-40 flex items-center gap-1.5 bg-white/95 backdrop-blur-xs border border-choco-brown/15 px-2.5 py-1.5 rounded-lg shadow-xs pointer-events-auto">
          <div className="relative flex items-center justify-center w-2.5 h-2.5 shrink-0">
            <div className="absolute w-2.5 h-2.5 bg-[#fc4c02]/40 rounded-full animate-ping" />
            <div className="w-1.5 h-1.5 bg-[#fc4c02] rounded-full" />
          </div>
          <span className="text-[10px] font-black text-choco-brown whitespace-nowrap">실시간 GPS 활성화</span>
          <button 
            onClick={triggerRealGPS}
            className="ml-1 px-1.5 py-0.5 bg-primary/10 hover:bg-primary/20 text-primary text-[9px] font-bold rounded-md cursor-pointer transition-colors"
            title="현재 내 위치로 이동"
          >
            내 위치 탐색
          </button>
        </div>

        {googleMapErrorMsg && (
          <div className="absolute top-28 left-4 right-4 z-40 p-2.5 bg-amber-50 border border-amber-200 text-amber-800 text-[11px] rounded-lg flex items-center justify-between gap-1.5 break-keep shadow-xs">
            <div className="flex items-center gap-1.5">
              <Info size={12} className="shrink-0 text-amber-600" />
              <span>{googleMapErrorMsg}</span>
            </div>
            <button 
              onClick={() => setGoogleMapErrorMsg("")}
              className="text-amber-800 hover:text-amber-950 font-bold p-1 cursor-pointer"
            >
              <X size={12} />
            </button>
          </div>
        )}

        {gpsError && (
          <div className={`absolute left-4 right-4 z-40 p-2.5 bg-red-50 border border-red-200 text-red-800 text-[11px] rounded-lg flex items-center gap-1.5 break-keep shadow-xs ${googleMapErrorMsg ? "top-40" : "top-28"}`}>
            <Info size={12} className="shrink-0 text-red-500" />
            <span>{gpsError}</span>
          </div>
        )}

        {/* Custom Map Canvas Container */}
        <div className="grow relative overflow-hidden h-full w-full bg-[#eef1ed]">
          <div 
            ref={mapContainerRef}
            className="absolute inset-0 w-full h-full"
            id="kakao-map"
          />
          {!isKakaoReady && (
            <div className="absolute inset-0 flex flex-col items-center justify-center bg-[#fdfbf7] text-choco-brown p-5 z-50 overflow-y-auto">
              {!isKakaoTimeout ? (
                <div className="flex flex-col items-center gap-2.5 animate-pulse">
                  <div className="w-6 h-6 border-2 border-amber-800 border-t-transparent rounded-full animate-spin" />
                  <span className="text-[11px] font-bold text-choco-brown/80">카카오 지도를 로드하는 중...</span>
                </div>
              ) : (
                <div className="max-w-md w-full bg-white border border-choco-brown/10 rounded-2xl p-4.5 shadow-sm space-y-3.5 text-left">
                  <div className="flex items-center gap-2 text-amber-800">
                    <HelpCircle size={18} className="shrink-0" />
                    <h3 className="text-xs font-bold">카카오 지도 로드가 지연되고 있습니다</h3>
                  </div>
                  
                  <p className="text-[10px] text-choco-brown/70 leading-normal break-keep">
                    카카오 지도가 표시되지 않는 경우, 카카오 개발자 센터의 도메인 설정 또는 프리뷰 환경의 프레임 제한일 가능성이 높습니다. 아래 조치법을 시도해 보세요:
                  </p>

                  <div className="space-y-2.5 pt-0.5 text-[10px] text-choco-brown/80">
                    <div className="bg-amber-50/50 border border-amber-100/70 rounded-xl p-2.5 space-y-1">
                      <div className="font-extrabold flex items-center gap-1 text-amber-900">
                        <span className="w-3.5 h-3.5 bg-amber-150 text-amber-950 text-[8px] font-black rounded-full flex items-center justify-center">1</span>
                        <span>허용 도메인 등록</span>
                      </div>
                      <p className="text-[9px] pl-4.5 leading-normal break-all text-choco-brown/80">
                        <strong>카카오 개발자 콘솔</strong> &gt; [내 애플리케이션] &gt; [플랫폼] &gt; <strong>[Web]</strong>에 아래의 현재 도메인이 등록되어 있어야 합니다.<br />
                        <span className="text-primary font-bold">현재 도메인:</span> <code className="bg-slate-100 px-1 py-0.2 rounded font-mono text-[8px]">{currentHost || "loading..."}</code>
                      </p>
                    </div>

                    <div className="bg-amber-50/50 border border-amber-100/70 rounded-xl p-2.5 space-y-1">
                      <div className="font-extrabold flex items-center gap-1 text-amber-900">
                        <span className="w-3.5 h-3.5 bg-amber-150 text-amber-950 text-[8px] font-black rounded-full flex items-center justify-center">2</span>
                        <span>새 탭으로 열기 (iframe 제한)</span>
                      </div>
                      <p className="text-[9px] pl-4.5 leading-normal text-choco-brown/80">
                        임베디드 프리뷰 창(iframe) 내부에서는 카카오 API 보안 제한으로 작동이 차단될 수 있습니다. 
                        상단 우측의 <strong>'새 탭으로 열기'</strong> 아이콘을 눌러 새 탭에서 실행하면 바로 해결됩니다!
                      </p>
                    </div>

                    <div className="bg-amber-50/50 border border-amber-100/70 rounded-xl p-2.5 space-y-1">
                      <div className="font-extrabold flex items-center gap-1 text-amber-900">
                        <span className="w-3.5 h-3.5 bg-amber-150 text-amber-950 text-[8px] font-black rounded-full flex items-center justify-center">3</span>
                        <span>개인 앱 키 사용 시</span>
                      </div>
                      <p className="text-[9px] pl-4.5 leading-normal text-choco-brown/80">
                        개인 키를 등록하신 경우, <code>index.html</code> 파일 24번째 줄에 본인의 Kakao JavaScript 키를 넣어주세요.
                      </p>
                    </div>
                  </div>

                  <div className="pt-1 flex justify-end">
                    <button
                      onClick={() => {
                        setIsKakaoTimeout(false);
                        if (window.kakao && window.kakao.maps) {
                          window.kakao.maps.load(() => {
                            setIsKakaoReady(true);
                          });
                        }
                      }}
                      className="px-3 py-1 bg-primary text-white text-[10px] font-bold rounded-lg hover:bg-primary-dark cursor-pointer transition-colors"
                    >
                      다시 시도
                    </button>
                  </div>
                </div>
              )}
            </div>
          )}
        </div>

        {/* Regional Quick Jumps removed from map overlay */}

        {/* Map Interface Tools Overlay */}
        <div className={`absolute flex flex-col gap-2 z-40 transition-all duration-300 ${selectedCourse ? "bottom-36 right-4" : "bottom-4 right-4"}`}>
          <button 
            onClick={() => setMapZoom(prev => Math.min(prev + 1, 18))}
            className="w-9 h-9 bg-white/95 backdrop-blur-xs border border-choco-brown/15 hover:bg-gray-100 rounded-lg flex items-center justify-center font-display font-bold text-lg text-choco-brown shadow-xs cursor-pointer"
            title="지도 확대"
          >
            +
          </button>
          <button 
            onClick={() => setMapZoom(prev => Math.max(prev - 1, 12))}
            className="w-9 h-9 bg-white/95 backdrop-blur-xs border border-choco-brown/15 hover:bg-gray-100 rounded-lg flex items-center justify-center font-display font-bold text-lg text-choco-brown shadow-xs cursor-pointer"
            title="지도 축소"
          >
            −
          </button>
          <button 
            onClick={triggerRealGPS}
            className="w-9 h-9 bg-white/95 backdrop-blur-xs border border-choco-brown/15 hover:bg-primary/10 hover:text-primary rounded-lg flex items-center justify-center text-choco-brown shadow-xs cursor-pointer transition-colors"
            title="내 접속 위치로 이동 (반경 3km)"
          >
            <Navigation size={16} className="fill-primary/20 text-primary" />
          </button>
        </div>

        {/* Active Course Waypoint Detail Overlay */}
        {selectedCourse && (
          <div className="absolute bottom-4 left-4 right-4 z-40 bg-white/95 backdrop-blur-md border border-hairline rounded-2xl shadow-lg p-3.5 max-w-full overflow-hidden animate-slide-up select-text">
            <div className="flex justify-between items-center mb-2">
              <div className="flex items-center gap-1.5">
                <span className="text-[10px] font-extrabold text-white bg-choco-brown px-2 py-0.5 rounded-full uppercase tracking-wider">
                  {selectedCourse.theme}
                </span>
                <span className="text-xs font-bold text-on-surface">순례 경로: {selectedCourse.title} ({selectedCourse.bakeryIds.length}개)</span>
              </div>
              <button 
                onClick={() => setSelectedCourse(null)}
                className="p-1 hover:bg-slate-100 rounded-full transition-colors text-on-surface-variant cursor-pointer"
                title="경로 닫기"
              >
                <X size={14} />
              </button>
            </div>
            
            <div className="relative w-full flex items-center">
              {showCourseLeft && (
                <button
                  onClick={() => scrollCourseWaypoints("left")}
                  className="absolute left-1 z-10 shrink-0 w-6 h-6 sm:w-7 h-7 rounded-full bg-white/95 border border-hairline shadow-xs flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
                  title="이전 코스 빵집"
                >
                  <ChevronLeft size={13} />
                </button>
              )}

              <div 
                ref={courseWaypointsScrollRef}
                onScroll={handleCourseScroll}
                className="w-full flex gap-3 overflow-x-auto pb-1 snap-x no-scrollbar scroll-smooth px-8 sm:px-10"
              >
                {selectedCourse.bakeryIds.map((id, index) => {
                  const b = props.bakeries.find(bak => bak.id === id);
                  if (!b) return null;
                  const isSelected = selectedBakery?.id === b.id;
                  const emoji = getBakeryEmoji(b.categories);
                  
                  return (
                    <div
                      key={b.id}
                      onClick={() => {
                        setSelectedBakery(b);
                        panToCoordinates(b.latitude, b.longitude);
                      }}
                      className={`flex items-center gap-2.5 p-2 rounded-xl border shrink-0 w-[180px] snap-start cursor-pointer transition-all ${
                        isSelected 
                          ? "bg-primary/10 border-primary shadow-xs scale-[1.02]" 
                          : "bg-white border-hairline hover:bg-surface-container-low"
                      }`}
                    >
                      {/* Index badge & Emoji */}
                      <div className="relative shrink-0 w-9 h-9 rounded-lg bg-surface-container-low flex items-center justify-center font-bold text-xs border border-hairline">
                        <span className="absolute -top-1.5 -left-1.5 w-4 h-4 rounded-full bg-primary text-white flex items-center justify-center text-[9px] font-extrabold shadow-2xs">
                          {index + 1}
                        </span>
                        <span className="text-lg select-none">{emoji}</span>
                      </div>
                      
                      <div className="min-w-0 flex-1">
                        <h5 className="text-[11px] font-extrabold text-on-surface truncate">{b.name}</h5>
                        <p className="text-[9px] text-on-surface-variant truncate font-medium mt-0.5">
                          {b.categories.slice(0, 2).join(", ")}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              {showCourseRight && (
                <button
                  onClick={() => scrollCourseWaypoints("right")}
                  className="absolute right-1 z-10 shrink-0 w-6 h-6 sm:w-7 h-7 rounded-full bg-white/95 border border-hairline shadow-xs flex items-center justify-center text-on-surface-variant hover:text-primary hover:bg-slate-50 transition-all active:scale-90 cursor-pointer"
                  title="다음 코스 빵집"
                >
                  <ChevronRight size={13} />
                </button>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}

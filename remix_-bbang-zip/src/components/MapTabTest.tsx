import React, { useState } from "react";
import { 
  Search, 
  MapPin, 
  ExternalLink, 
  Navigation, 
  Heart, 
  Clock, 
  ChevronRight,
  Info,
  Sparkles,
  ArrowLeft
} from "lucide-react";
import { Bakery, Course, UserProfile } from "../types";
import { CATEGORIES_LIST } from "../data/bakeries";
import { getBakeryEmoji, getWorkingStatus } from "./MapTab";

interface MapTabTestProps {
  bakeries: Bakery[];
  courses: Course[];
  user: UserProfile | null;
  onOpenAuth: () => void;
  onToggleBookmark: (bakeryId: string) => void;
  selectedBakeryFromOther: Bakery | null;
  setSelectedBakeryFromOther: (b: Bakery | null) => void;
  selectedCourseFromOther: Course | null;
  setSelectedCourseFromOther: (c: Course | null) => void;
  searchQueryFromOther: string;
  setSearchQueryFromOther: (q: string) => void;
  onSelectBakery: (bakery: Bakery) => void;
  fetchBakeries?: () => Promise<void>;
  onReturnToOriginalMap?: () => void;
}

export default function MapTabTest({
  bakeries,
  courses,
  user,
  onOpenAuth,
  onToggleBookmark,
  selectedBakeryFromOther,
  setSelectedBakeryFromOther,
  selectedCourseFromOther,
  setSelectedCourseFromOther,
  searchQueryFromOther,
  setSearchQueryFromOther,
  onSelectBakery,
  onReturnToOriginalMap
}: MapTabTestProps) {
  const [searchQuery, setSearchQuery] = useState(searchQueryFromOther || "");
  const [selectedCategory, setSelectedCategory] = useState("전체");

  // Filtered bakeries list
  const filteredBakeries = bakeries.filter(b => {
    const matchesSearch = !searchQuery.trim() || 
      b.name.includes(searchQuery) || 
      b.address.includes(searchQuery) ||
      b.categories.some(c => c.includes(searchQuery));

    const matchesCategory = selectedCategory === "전체" || b.categories.includes(selectedCategory);

    return matchesSearch && matchesCategory;
  });

  // Open Naver Map Web/App externally
  const openNaverMapExternal = (bakery: Bakery) => {
    const query = encodeURIComponent(`${bakery.name} ${bakery.address}`);
    // Naver Map Web URL with search query & coordinates
    const webUrl = `https://map.naver.com/v5/search/${query}?c=${bakery.longitude},${bakery.latitude},15,0,0,0,dh`;
    window.open(webUrl, "_blank", "noopener,noreferrer");
  };

  // Open Naver Map Navigation externally
  const openNaverMapNavigation = (bakery: Bakery) => {
    const name = encodeURIComponent(bakery.name);
    // Naver Map Web Direction URL
    const naviUrl = `https://map.naver.com/v5/directions/-/-/${bakery.longitude},${bakery.latitude},${name}/-/car?c=15,0,0,0,dh`;
    window.open(naviUrl, "_blank", "noopener,noreferrer");
  };

  return (
    <div className="w-full max-w-4xl mx-auto px-4 py-6 space-y-6">
      {/* Test Banner Header */}
      <div className="bg-amber-500/10 border border-amber-500/30 rounded-3xl p-5 flex items-center justify-between gap-4">
        <div className="space-y-1">
          <div className="flex items-center gap-2">
            <span className="bg-amber-500 text-white text-[10px] font-bold px-2 py-0.5 rounded-full uppercase tracking-wider">
              테스트 모드 (External Map Test)
            </span>
            <span className="text-xs font-bold text-amber-800">네이버 지도 외부 연결 테스트</span>
          </div>
          <p className="text-xs text-amber-900/80 font-medium">
            인라인 지도 대신 클릭 시 네이버 지도 웹/앱으로 직접 이동하여 장소 및 길찾기를 확인합니다.
          </p>
        </div>
        {onReturnToOriginalMap && (
          <button
            onClick={onReturnToOriginalMap}
            className="shrink-0 bg-white hover:bg-amber-50 text-amber-900 font-bold text-xs px-4 py-2.5 rounded-2xl border border-amber-300 shadow-xs flex items-center gap-1.5 cursor-pointer transition-all active:scale-95"
          >
            <ArrowLeft size={14} />
            <span>원래 지도로 돌아가기</span>
          </button>
        )}
      </div>

      {/* Search Bar & Category Filters */}
      <div className="space-y-3 bg-white border border-hairline p-4 rounded-3xl shadow-xs">
        <div className="relative">
          <Search size={18} className="absolute left-3.5 top-1/2 -translate-y-1/2 text-muted" />
          <input 
            type="text" 
            placeholder="빵집 이름, 동네이름, 빵 종류 검색..."
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            className="w-full pl-10 pr-4 py-3 text-xs bg-surface border border-hairline rounded-2xl focus:outline-none focus:border-primary font-medium"
          />
        </div>

        {/* Category Pills */}
        <div className="flex items-center gap-1.5 overflow-x-auto pb-1 scrollbar-none">
          {["전체", ...CATEGORIES_LIST].map(cat => (
            <button
              key={cat}
              onClick={() => setSelectedCategory(cat)}
              className={`px-3 py-1.5 rounded-full text-xs font-bold whitespace-nowrap transition-all cursor-pointer ${
                selectedCategory === cat
                  ? "bg-primary text-white shadow-xs"
                  : "bg-surface text-body hover:bg-hairline"
              }`}
            >
              {cat}
            </button>
          ))}
        </div>
      </div>

      {/* Bakeries List */}
      <div className="space-y-3">
        <div className="flex items-center justify-between px-1">
          <span className="text-xs font-bold text-muted">
            검색 결과 <strong className="text-primary">{filteredBakeries.length}</strong>곳
          </span>
        </div>

        <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
          {filteredBakeries.map(bakery => {
            const status = getWorkingStatus(bakery);
            const isBookmarked = user?.savedBakeries?.includes(bakery.id);

            return (
              <div 
                key={bakery.id}
                className="bg-white border border-hairline rounded-3xl p-4 shadow-xs hover:shadow-md transition-all flex flex-col justify-between space-y-4"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex items-center gap-3 min-w-0">
                    <img 
                      src={bakery.image} 
                      alt={bakery.name}
                      referrerPolicy="no-referrer"
                      className="w-14 h-14 rounded-2xl object-cover shrink-0 border border-hairline"
                    />
                    <div className="min-w-0 space-y-1">
                      <div className="flex items-center gap-1.5 flex-wrap">
                        <span className={`text-[9px] font-bold px-2 py-0.5 rounded-full border ${status.color}`}>
                          {status.text}
                        </span>
                        <span className="text-[10px] font-bold text-muted">★ {bakery.rating.toFixed(1)}</span>
                      </div>
                      <h3 
                        onClick={() => onSelectBakery(bakery)}
                        className="text-sm font-extrabold text-ink truncate cursor-pointer hover:text-primary transition-colors flex items-center gap-1"
                      >
                        <span>{getBakeryEmoji(bakery.categories)}</span>
                        <span className="truncate">{bakery.name}</span>
                      </h3>
                      <p className="text-[11px] text-muted truncate flex items-center gap-1">
                        <MapPin size={11} className="shrink-0" />
                        <span className="truncate">{bakery.address}</span>
                      </p>
                    </div>
                  </div>

                  <button
                    onClick={() => {
                      if (!user || user.uid.startsWith("guest-")) {
                        onOpenAuth();
                      } else {
                        onToggleBookmark(bakery.id);
                      }
                    }}
                    className="p-2 rounded-full hover:bg-surface transition-colors cursor-pointer shrink-0"
                  >
                    <Heart 
                      size={18} 
                      fill={isBookmarked ? "#ef4444" : "none"} 
                      className={isBookmarked ? "text-red-500" : "text-muted"}
                    />
                  </button>
                </div>

                {/* External Action Buttons */}
                <div className="grid grid-cols-2 gap-2 pt-2 border-t border-hairline">
                  <button
                    onClick={() => openNaverMapExternal(bakery)}
                    className="w-full bg-emerald-50 hover:bg-emerald-100 text-emerald-700 font-bold text-xs py-2.5 rounded-xl border border-emerald-200/60 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <ExternalLink size={13} />
                    <span>네이버 지도에서 보기</span>
                  </button>

                  <button
                    onClick={() => openNaverMapNavigation(bakery)}
                    className="w-full bg-primary/10 hover:bg-primary/20 text-primary font-bold text-xs py-2.5 rounded-xl border border-primary/20 flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                  >
                    <Navigation size={13} />
                    <span>네이버 길찾기</span>
                  </button>
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}

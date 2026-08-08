import React, { useState, useEffect } from "react";
import { motion } from "motion/react";
import { 
  ArrowLeft, 
  Heart, 
  Clock, 
  Coffee, 
  ShoppingBag, 
  Activity, 
  Car, 
  Phone, 
  MapPin, 
  Star,
  Map,
  Store,
  Compass,
  Navigation,
  Share2
} from "lucide-react";
import { Bakery, UserProfile } from "../types";
import { getBakeryEmoji } from "./MapTab";
import { db } from "../lib/firebase";
import { doc, getDoc } from "firebase/firestore";
import { shareBakeryToKakao } from "../lib/kakaoShare";

interface BakeryDetailProps {
  bakery: Bakery;
  user: UserProfile | null;
  onBack: () => void;
  onToggleBookmark: (bakeryId: string) => void;
  onOpenAuth: () => void;
  onGoToMap: (bakery: Bakery) => void;
  onRateBakery?: (bakeryId: string, rating: number) => Promise<void>;
}

export default function BakeryDetail({
  bakery,
  user,
  onBack,
  onToggleBookmark,
  onOpenAuth,
  onGoToMap,
  onRateBakery
}: BakeryDetailProps) {
  const isBookmarked = user && !user.uid.startsWith("guest-") && user.savedBakeries.includes(bakery.id);

  const [userRating, setUserRating] = useState<number>(0);
  const [hoverRating, setHoverRating] = useState<number>(0);

  useEffect(() => {
    if (user && !user.uid.startsWith("guest-")) {
      const fetchUserRating = async () => {
        try {
          const ratingId = `${user.uid}_${bakery.id}`;
          const ratingSnap = await getDoc(doc(db, "bakeryRatings", ratingId));
          if (ratingSnap.exists()) {
            setUserRating(ratingSnap.data().rating);
          } else {
            setUserRating(0);
          }
        } catch (err) {
          console.warn("Failed to fetch user rating from Firestore:", err);
        }
      };
      fetchUserRating();
    } else {
      setUserRating(0);
    }
  }, [user, bakery.id]);

  const handleStarClick = async (star: number) => {
    if (!user || user.uid.startsWith("guest-")) {
      onOpenAuth();
      return;
    }

    try {
      setUserRating(star);
      if (onRateBakery) {
        await onRateBakery(bakery.id, star);
      }
    } catch (err) {
      console.error("Failed to submit star rating:", err);
    }
  };

  const [shareFeedback, setShareFeedback] = useState<string | boolean>(false);

  const handleShareClick = async () => {
    const res = await shareBakeryToKakao({
      id: bakery.id,
      name: bakery.name,
      description: bakery.description,
      image: bakery.image,
      categories: bakery.categories,
      rating: bakery.rating
    });
    
    if (res === "copied") {
      setShareFeedback("copied");
      setTimeout(() => setShareFeedback(false), 2500);
    } else if (res) {
      setShareFeedback("success");
      setTimeout(() => setShareFeedback(false), 2500);
    }
  };
  
  const [showAllHours, setShowAllHours] = useState(false);
  const [kakaoPhotos, setKakaoPhotos] = useState<string[]>([]);
  const [kakaoDetails, setKakaoDetails] = useState<{
    phone?: string;
    rating?: number;
    ratingCount?: number;
    website?: string;
    openingHours?: string[];
    reviews?: { author: string; rating: number; text: string; time: string }[];
  } | null>(null);
  const [loadingPhotos, setLoadingPhotos] = useState(false);

  useEffect(() => {
    let active = true;
    const fetchDetails = async () => {
      setLoadingPhotos(true);
      try {
        const res = await fetch(`/api/bakeries/${bakery.id}/kakao-details`);
        if (res.ok && active) {
          const data = await res.json();
          if (data.photos && data.photos.length > 0) {
            setKakaoPhotos(data.photos);
          }
          setKakaoDetails(data);
        }
      } catch (err) {
        console.error("Failed to fetch Kakao Local details", err);
      } finally {
        if (active) setLoadingPhotos(false);
      }
    };

    fetchDetails();
    return () => {
      active = false;
    };
  }, [bakery.id]);

  // Business Hours status computer
  const getWorkingStatus = () => {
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

  const status = getWorkingStatus();
  const emoji = getBakeryEmoji(bakery.categories);

  return (
    <motion.div
      initial={{ opacity: 0, y: 24 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, ease: [0.16, 1, 0.3, 1] }}
      className="max-w-3xl mx-auto space-y-6 pb-12 break-keep"
    >
      
      {/* 1. Hero banner */}
      <div className="relative h-64 sm:h-80 w-full rounded-3xl overflow-hidden border border-hairline shadow-sm">
        {/* Kakao Share Button (Placed next to Bookmark/Heart button) */}
        <button
          onClick={handleShareClick}
          className="absolute top-4 right-16 z-20 p-2.5 rounded-full bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] active:scale-90 transition-all cursor-pointer shadow-md border border-[#FEE500]/10 flex items-center justify-center"
          title="카카오톡 공유"
        >
          <Share2 size={18} />
        </button>

        {/* Bookmark/Heart Save Button (Moved to top-right corner) */}
        <button
          onClick={() => {
            if (!user || user.uid.startsWith("guest-")) {
              onOpenAuth();
            } else {
              onToggleBookmark(bakery.id);
            }
          }}
          className="absolute top-4 right-4 z-20 p-2.5 rounded-full bg-white/85 backdrop-blur-xs hover:bg-white active:scale-90 transition-all cursor-pointer shadow-md border border-hairline"
          title="찜하기"
        >
          <Heart 
            size={18} 
            fill={isBookmarked ? "#ef4444" : "none"} 
            className={isBookmarked ? "text-red-500" : "text-slate-600"}
          />
        </button>

        <img 
          src={bakery.image} 
          alt={bakery.name}
          referrerPolicy="no-referrer"
          onError={(e) => {
            e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
          }}
          className="w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-gradient-to-t from-black/85 via-black/40 to-transparent flex items-end p-6">
          <div className="w-full space-y-2">
            <div className="flex flex-wrap items-center gap-2">
              {bakery.categories.map(cat => (
                <span key={cat} className="text-[10px] font-bold text-primary bg-primary-fixed border border-primary/20 px-2.5 py-0.5 rounded-full">
                  #{cat}
                </span>
              ))}
              <span className="text-[11px] font-mono font-bold text-white bg-secondary px-2.5 py-0.5 rounded-full flex items-center gap-1">
                <Star size={11} className="fill-yellow-400 text-yellow-400" />
                <span>{bakery.rating.toFixed(1)}</span>
                <span className="opacity-80 text-[9px] font-sans">({bakery.ratingCount || 0}명 평가)</span>
              </span>
            </div>
            <h1 className="text-xl sm:text-2xl font-display font-extrabold text-white flex items-center gap-2">
              <span>{emoji}</span>
              <span>{bakery.name}</span>
            </h1>
            <p className="text-xs text-surface-container-high font-medium flex items-center gap-1.5">
              <MapPin size={13} className="text-primary-fixed" />
              <span>{bakery.address}</span>
            </p>
          </div>
        </div>
      </div>

      {/* 2. 영업 일정 (영업 일정 위치 수정 > 베이커리 대표이미지 하단으로 위치 이동) */}
      <div className="bg-white border border-hairline rounded-3xl p-5 shadow-xs space-y-3">
        <div className="flex items-center justify-between pb-2 border-b border-hairline">
          <span className="text-xs font-bold text-on-surface flex items-center gap-1.5">
            <Clock size={14} className="text-on-surface-variant" />
            <span>영업 일정</span>
          </span>
          <div className="flex items-center gap-2">
            <span className={`text-[10px] font-bold px-2 py-0.5 rounded-full border ${status.color}`}>
              {status.text}
            </span>
            <button
              onClick={() => setShowAllHours(!showAllHours)}
              className="text-[10px] font-bold text-primary hover:underline px-2.5 py-1 rounded-xl bg-primary-fixed border border-primary/10 cursor-pointer transition-colors"
            >
              {showAllHours ? "오늘 일정만 보기" : "전체 요일 보기"}
            </button>
          </div>
        </div>

        {showAllHours ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-x-6 gap-y-1.5 text-[11px] text-on-surface-variant font-bold pt-1">
            {Object.entries(bakery.visitInfo.openTime).map(([day, time]) => {
              const isToday = day === ["일", "월", "화", "수", "목", "금", "토"][new Date().getDay()];
              return (
                <div 
                  key={day} 
                  className={`flex justify-between items-center py-1 px-2 rounded-md ${
                    isToday 
                      ? "font-extrabold text-primary bg-primary/5 border border-primary/10" 
                      : "opacity-85 border border-transparent"
                  }`}
                >
                  <span>{day}요일</span>
                  <span>{time}</span>
                </div>
              );
            })}
          </div>
        ) : (
          <div className="text-[11px] text-on-surface-variant font-bold pt-1">
            {(() => {
              const days = ["일", "월", "화", "수", "목", "금", "토"];
              const todayDay = days[new Date().getDay()];
              const todayTime = bakery.visitInfo.openTime[todayDay] || "정보 없음";
              return (
                <div className="flex justify-between items-center py-1.5 px-3 rounded-xl font-extrabold text-primary bg-primary/5 border border-primary/10">
                  <span>오늘 ({todayDay}요일)</span>
                  <span>{todayTime}</span>
                </div>
              );
            })()}
          </div>
        )}
      </div>

      {/* 3. 매장 편의시설 (매장 편의시설 위치 수정 > 베이커리 대표이미지 하단으로 위치 이동, 영업 일정 하단으로 들어갈 수 있도록 함) */}
      <div className="bg-white border border-hairline rounded-3xl p-5 shadow-xs space-y-3">
        <h3 className="text-xs font-bold text-on-surface flex items-center gap-1.5 pb-1 border-b border-hairline">
          <Store size={14} className="text-on-surface-variant" />
          <span>매장 편의시설</span>
        </h3>

        <div className="grid grid-cols-2 sm:grid-cols-4 gap-2.5">
          <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${bakery.visitInfo.hasDineIn ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-surface-container-lowest border-hairline text-on-surface-variant opacity-50"}`}>
            <Coffee size={16} />
            <span className="text-[10px] font-bold">매장 취식</span>
            <span className={`text-[9px] font-extrabold ${bakery.visitInfo.hasDineIn ? "text-emerald-700" : ""}`}>{bakery.visitInfo.hasDineIn ? "가능" : "불가"}</span>
          </div>
          <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${bakery.visitInfo.hasTakeout ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-surface-container-lowest border-hairline text-on-surface-variant opacity-50"}`}>
            <ShoppingBag size={16} />
            <span className="text-[10px] font-bold">테이크아웃</span>
            <span className={`text-[9px] font-extrabold ${bakery.visitInfo.hasTakeout ? "text-emerald-700" : ""}`}>{bakery.visitInfo.hasTakeout ? "가능" : "불가"}</span>
          </div>
          <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${bakery.visitInfo.hasCoolPack ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-surface-container-lowest border-hairline text-on-surface-variant opacity-50"}`}>
            <Activity size={16} />
            <span className="text-[10px] font-bold">보냉백 서비스</span>
            <span className={`text-[9px] font-extrabold ${bakery.visitInfo.hasCoolPack ? "text-emerald-700" : ""}`}>{bakery.visitInfo.hasCoolPack ? "가능" : "불가"}</span>
          </div>
          <div className={`p-3 rounded-2xl border text-center flex flex-col items-center justify-center gap-1 transition-all ${bakery.visitInfo.hasParking ? "bg-emerald-50 border-emerald-200 text-emerald-700" : "bg-surface-container-lowest border-hairline text-on-surface-variant opacity-50"}`}>
            <Car size={16} />
            <span className="text-[10px] font-bold">주차 지원</span>
            <span className={`text-[9px] font-extrabold ${bakery.visitInfo.hasParking ? "text-emerald-700" : ""}`}>{bakery.visitInfo.hasParking ? "가능" : "불가"}</span>
          </div>
        </div>
      </div>

      {/* 4. 대표 시그니처 메뉴 */}
      <div className="space-y-3">
        <h3 className="text-xs font-mono font-bold text-on-surface-variant uppercase tracking-wider pl-1">대표 시그니처 메뉴 ({bakery.representativeMenu.length}종)</h3>
        <div className="space-y-3">
          {bakery.representativeMenu.map(menu => (
            <div 
              key={menu.id}
              className="bg-white border border-hairline rounded-3xl p-4 flex gap-4 shadow-xs items-center"
            >
              <img 
                src={menu.image} 
                alt={menu.name}
                referrerPolicy="no-referrer"
                onError={(e) => {
                  e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                }}
                className="w-20 h-20 object-cover rounded-2xl border border-hairline shrink-0"
              />
              <div className="min-w-0 flex-1 space-y-1.5">
                <div className="flex items-center justify-between gap-2 flex-wrap">
                  <span className="text-[9px] font-extrabold text-on-primary-container bg-primary-container px-2 py-0.5 rounded-md">
                    {menu.reasonLabel}
                  </span>
                  <span className="text-xs font-extrabold text-primary font-mono">
                    ₩{menu.price.toLocaleString()}
                  </span>
                </div>
                <h4 className="text-xs font-extrabold text-on-surface">{menu.name}</h4>
                <p className="text-[10px] text-on-surface-variant leading-relaxed bg-surface-container-low p-2.5 rounded-xl border border-hairline break-keep font-medium">
                  {menu.reason}
                </p>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* 4.5. 단골 별점 평가 (방문자 별점 기능) */}
      <div className="bg-white border border-hairline rounded-3xl p-5 shadow-xs space-y-4">
        <div className="flex items-center justify-between pb-2 border-b border-hairline">
          <h3 className="text-xs font-bold text-on-surface flex items-center gap-1.5">
            <Star size={14} className="text-yellow-500 fill-yellow-500" />
            <span>단골들의 별점 한줄평</span>
          </h3>
          <span className="text-[10px] font-mono text-on-surface-variant bg-surface-container px-2 py-0.5 rounded-full font-bold">
            방문자 참여형 별점
          </span>
        </div>

        <div className="flex flex-col sm:flex-row items-center justify-around py-4 gap-6">
          {/* Average Rating Display */}
          <div className="text-center space-y-1 shrink-0">
            <div className="text-4xl font-display font-extrabold text-primary">
              {bakery.rating.toFixed(1)}
            </div>
            <div className="flex justify-center gap-0.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <Star 
                  key={star} 
                  size={14} 
                  className={star <= Math.round(bakery.rating) ? "text-yellow-500 fill-yellow-500" : "text-slate-200"} 
                />
              ))}
            </div>
            <p className="text-[10px] text-on-surface-variant font-bold">
              참여 {bakery.ratingCount || 0}명 · 찜 {bakery.bookmarkCount}회
            </p>
          </div>

          {/* User's Star Rating Selector */}
          <div className="flex flex-col items-center justify-center space-y-2 border-t sm:border-t-0 sm:border-l border-hairline pt-4 sm:pt-0 sm:pl-6 w-full sm:w-auto">
            <span className="text-[11px] font-bold text-on-surface-variant">
              {userRating ? "내가 남긴 별점" : "이 빵집에 별점 남기기"}
            </span>
            <div className="flex items-center gap-1.5">
              {[1, 2, 3, 4, 5].map((star) => (
                <button
                  key={star}
                  onClick={() => handleStarClick(star)}
                  onMouseEnter={() => setHoverRating(star)}
                  onMouseLeave={() => setHoverRating(0)}
                  className="p-1 cursor-pointer hover:scale-125 transition-all focus:outline-none"
                  title={`${star}점 주기`}
                >
                  <Star 
                    size={28} 
                    className={`${
                      star <= (hoverRating || userRating || 0) 
                        ? "text-yellow-500 fill-yellow-500 drop-shadow-xs" 
                        : "text-slate-200"
                    } transition-colors`}
                  />
                </button>
              ))}
            </div>
            <p className="text-[9px] text-slate-400 font-bold min-h-[12px]">
              {hoverRating > 0 ? (
                ["별로예요 😢", "그저 그래요 😐", "괜찮아요 🙂", "추천해요! 😄", "인생 최고의 빵집! 😍"][hoverRating - 1]
              ) : userRating > 0 ? (
                "이미 별점을 남기셨습니다 (클릭하여 수정)"
              ) : (
                "방문 경험이 있다면 별점을 꾹 눌러주세요!"
              )}
            </p>
          </div>
        </div>
      </div>

      {/* 5. 전체 메뉴 리스트 ('Google Maps 인증 데이터' 제거) */}
      {bakery.fullMenu && bakery.fullMenu.length > 0 && (
        <div className="space-y-3">
          <div className="flex items-center justify-between pl-1">
            <h3 className="text-xs font-mono font-bold text-on-surface-variant uppercase tracking-wider">전체 메뉴 ({bakery.fullMenu.length}종)</h3>
          </div>
          <div className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {bakery.fullMenu.map(item => (
              <div 
                key={item.id}
                className="bg-white border border-hairline rounded-2xl p-3 flex gap-3 shadow-[0_1px_2px_rgba(0,0,0,0.02)] hover:shadow-sm transition-all items-center"
              >
                {item.image && (
                  <img 
                    src={item.image} 
                    alt={item.name}
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                    }}
                    className="w-14 h-14 object-cover rounded-xl border border-hairline shrink-0"
                  />
                )}
                <div className="min-w-0 flex-1">
                  <h4 className="text-xs font-extrabold text-on-surface truncate">{item.name}</h4>
                  <p className="text-[11px] font-bold text-primary font-mono mt-0.5">
                    ₩{item.price.toLocaleString()}
                  </p>
                </div>
              </div>
            ))}
          </div>
        </div>
      )}

      {/* 6. Quick contact & CTA */}
      <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
        {/* Quick CTA - Go To Map */}
        <button
          onClick={() => onGoToMap(bakery)}
          className="w-full bg-primary hover:bg-opacity-95 text-white font-bold text-xs py-4 rounded-2xl transition-all shadow-md active:scale-98 cursor-pointer flex items-center justify-center gap-2"
        >
          <Map size={15} />
          <span>지도로 이 빵집 가기</span>
        </button>

        {/* Quick contact list */}
        <div className="bg-white border border-hairline rounded-2xl p-4 shadow-xs flex flex-col justify-center gap-2 text-xs font-bold text-on-surface-variant">
          <div className="flex items-center gap-2">
            <Phone size={13} className="text-primary" />
            <span>전화: {kakaoDetails?.phone || bakery.phone || "정보 없음"}</span>
          </div>
          {kakaoDetails?.website && (
            <div className="flex items-center gap-2 pt-1.5 border-t border-hairline">
              <Compass size={13} className="text-primary" />
              <a 
                href={kakaoDetails.website} 
                target="_blank" 
                rel="noopener noreferrer"
                className="text-primary hover:underline font-extrabold truncate flex-1"
              >
                카카오맵에서 자세히 보기
              </a>
            </div>
          )}
        </div>
      </div>

      {shareFeedback && (
        <div className="fixed top-24 left-1/2 -translate-x-1/2 z-[9999] bg-stone-900/95 backdrop-blur-xs text-white text-[11px] font-bold px-5 py-3 rounded-full shadow-lg border border-white/10 flex items-center gap-2 animate-fade-in whitespace-nowrap">
          <span>{shareFeedback === "copied" ? "📋 링크와 홍보글이 복사되었습니다! 카톡에 바로 붙여넣어 보세요." : "💬 카카오톡 공유가 실행되었습니다!"}</span>
        </div>
      )}

    </motion.div>
  );
}

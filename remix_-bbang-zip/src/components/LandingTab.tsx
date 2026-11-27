import React, { useState } from "react";
import { motion, AnimatePresence } from "motion/react";
import { 
  ArrowRight, 
  Check, 
  MapPin, 
  Sparkles, 
  Compass, 
  Heart, 
  Search, 
  Route,
  MessageSquare,
  Award,
  ChevronRight,
  TrendingUp,
  Bookmark,
  Sparkle,
  Star,
  RefreshCw,
  Zap,
  Map,
  Smile
} from "lucide-react";

interface LandingTabProps {
  onStart: (tab: "home" | "map" | "ai" | "community" | "my") => void;
  onOpenAuth: () => void;
  user: any;
}

export default function LandingTab({ onStart, onOpenAuth, user }: LandingTabProps) {
  // Interactive test states for the landing page hero widget
  const [selectedBreads, setSelectedBreads] = useState<string[]>(["소금빵"]);
  const [matchingStep, setMatchingStep] = useState<"idle" | "matching" | "done">("idle");
  const [matchLoadingText, setMatchLoadingText] = useState("버터 크러스트 비율 연산 중...");

  const breadOptions = [
    { id: "소금빵", emoji: "🥐", label: "소금빵", desc: "겉바속촉 고소함" },
    { id: "크루아상", emoji: "🥐", label: "크루아상", desc: "겹겹이 살아있는 결" },
    { id: "베이글", emoji: "🥯", label: "베이글", desc: "쫄깃함과 크림치즈" },
    { id: "타르트", emoji: "🥧", label: "디저트/타르트", desc: "달콤한 당 충전" }
  ];

  const handleToggleBread = (id: string) => {
    if (selectedBreads.includes(id)) {
      if (selectedBreads.length > 1) {
        setSelectedBreads(selectedBreads.filter(b => b !== id));
      }
    } else {
      setSelectedBreads([...selectedBreads, id]);
    }
  };

  const handleStartMatching = () => {
    setMatchingStep("matching");
    setMatchLoadingText("버터 고소함 비중 분석 중...");
    
    setTimeout(() => {
      setMatchLoadingText("단골 평점 가중치 연산 중...");
    }, 600);

    setTimeout(() => {
      setMatchLoadingText("최적의 빵지순례 매칭 완료! ✨");
    }, 1200);

    setTimeout(() => {
      setMatchingStep("done");
    }, 1800);
  };

  // Framer Motion Variants
  const containerVariants = {
    hidden: { opacity: 0 },
    visible: {
      opacity: 1,
      transition: {
        staggerChildren: 0.15
      }
    }
  };

  const itemVariants = {
    hidden: { opacity: 0, y: 30 },
    visible: { 
      opacity: 1, 
      y: 0, 
      transition: { duration: 0.6, ease: "easeOut" } 
    }
  };

  const heroImageVariants = {
    hidden: { opacity: 0, scale: 0.95, y: 20 },
    visible: {
      opacity: 1,
      scale: 1,
      y: 0,
      transition: { duration: 0.8, ease: "easeOut", delay: 0.2 }
    }
  };

  return (
    <div className="w-full max-w-5xl mx-auto space-y-24 pb-20 break-keep select-none overflow-hidden px-4">
      
      {/* 1. HERO SECTION - Clean, deliberate Lemonbase Studio Layout */}
      <section id="hero" className="grid grid-cols-1 lg:grid-cols-12 gap-12 py-10 items-center relative">
        
        {/* Left Side: Thesis & Direct Action Copy */}
        <motion.div 
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ duration: 0.6, ease: "easeOut" }}
          className="lg:col-span-7 space-y-6 text-left"
        >
          <div className="inline-flex items-center gap-2 bg-primary-tint border border-primary-tint px-3 py-1 rounded-md">
            <Sparkle size={12} className="text-primary fill-primary/20" />
            <span className="text-xs font-bold uppercase tracking-wider text-primary">
              AI 빵지순례 전문 가이드 어시스턴트
            </span>
          </div>

          <h1 className="text-4xl md:text-5xl font-bold tracking-tight leading-[1.25] text-[#1a2128]">
            취향의 <span className="text-primary">빵 한 조각</span>,<br />
            완벽한 동선으로 그리는<br />
            나만의 빵지도.
          </h1>

          <p className="text-sm text-[#4c5967] leading-relaxed max-w-xl font-normal">
            광고용 블로그 리뷰에서 벗어나 유저들의 단골 후기와 빵 본질 데이터만 추출하여 1:1 개인화 AI 추천 및 최적 도보 동선 지도를 설계합니다.
          </p>

          <div className="flex flex-col sm:flex-row gap-3 pt-2">
            <button
              onClick={() => onStart("ai")}
              className="bg-primary hover:bg-primary-dark text-on-primary font-bold text-xs sm:text-sm px-6 py-3.5 rounded-lg flex items-center justify-center gap-2 shadow-xs transition-all active:scale-98 cursor-pointer group"
            >
              <Sparkles size={16} className="text-white" />
              <span>AI 빵비서와 순례 설계</span>
              <ArrowRight size={14} className="transition-transform group-hover:translate-x-1" />
            </button>
            
            <button
              onClick={() => onStart("home")}
              className="bg-[#f1f5f9] hover:bg-[#e2e5e9] text-[#1a2128] font-bold text-xs sm:text-sm px-6 py-3.5 rounded-lg flex items-center justify-center gap-1.5 transition-all active:scale-98 cursor-pointer"
            >
              <span>인기 빵집 둘러보기</span>
              <ChevronRight size={14} />
            </button>
          </div>
        </motion.div>

        {/* Right Side: Visual Interactive Taste Matcher Copilot */}
        <motion.div 
          initial={{ opacity: 0, x: 40 }}
          animate={{ opacity: 1, x: 0 }}
          transition={{ duration: 0.7, ease: "easeOut", delay: 0.1 }}
          className="lg:col-span-5 bg-white border border-hairline rounded-[32px] p-6 shadow-sm relative overflow-hidden"
        >
          <div className="absolute inset-0 bg-gradient-to-br from-amber-50/20 via-transparent to-transparent pointer-events-none" />
          
          <div className="flex items-center justify-between border-b border-hairline pb-3.5 mb-4">
            <div className="flex items-center gap-2">
              <span className="w-2.5 h-2.5 rounded-full bg-amber-500 animate-pulse" />
              <h3 className="text-xs font-black text-on-surface tracking-tight uppercase">빵 순례 궁합 탐지기</h3>
            </div>
            <span className="text-[9px] font-mono font-bold bg-amber-100 text-amber-800 px-2 py-0.5 rounded-full">LABS BETA</span>
          </div>

          <AnimatePresence mode="wait">
            {matchingStep === "idle" && (
              <motion.div 
                key="step-idle"
                initial={{ opacity: 0 }}
                animate={{ opacity: 1 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <p className="text-[11px] text-on-surface-variant font-bold leading-relaxed">
                  평소 먹고 싶거나 좋아하는 빵을 하나 이상 선택해 보세요. 최고의 베이커리를 실시간 매칭해 드립니다.
                </p>

                {/* Grid selection */}
                <div className="grid grid-cols-2 gap-2">
                  {breadOptions.map((bread) => {
                    const isSelected = selectedBreads.includes(bread.id);
                    return (
                      <button
                        key={bread.id}
                        type="button"
                        onClick={() => handleToggleBread(bread.id)}
                        className={`p-3 rounded-xl border text-left transition-all cursor-pointer ${
                          isSelected 
                            ? "border-amber-500 bg-amber-500/5 ring-1 ring-amber-500" 
                            : "border-hairline bg-white hover:bg-surface-container-low"
                        }`}
                      >
                        <div className="flex justify-between items-center">
                          <span className="text-base">{bread.emoji}</span>
                          <div className={`w-3.5 h-3.5 rounded-full border flex items-center justify-center shrink-0 ${
                            isSelected ? "border-amber-500 bg-amber-500" : "border-hairline bg-white"
                          }`}>
                            {isSelected && <div className="w-1.5 h-1.5 rounded-full bg-white" />}
                          </div>
                        </div>
                        <h4 className="text-xs font-bold text-on-surface mt-2">{bread.label}</h4>
                        <p className="text-[9px] text-on-surface-variant mt-0.5 truncate">{bread.desc}</p>
                      </button>
                    );
                  })}
                </div>

                <button
                  onClick={handleStartMatching}
                  className="w-full bg-amber-600 hover:bg-amber-700 text-white font-bold text-xs py-3 rounded-xl shadow-xs transition-all active:scale-98 flex items-center justify-center gap-1.5 cursor-pointer"
                >
                  <RefreshCw size={13} className="animate-spin-slow" />
                  <span>내 취향 빵집 맞춤 탐색</span>
                </button>
              </motion.div>
            )}

            {matchingStep === "matching" && (
              <motion.div 
                key="step-matching"
                initial={{ opacity: 0, scale: 0.95 }}
                animate={{ opacity: 1, scale: 1 }}
                exit={{ opacity: 0 }}
                className="py-12 flex flex-col items-center justify-center text-center space-y-4"
              >
                <div className="relative">
                  <div className="w-16 h-16 rounded-full border-2 border-dashed border-amber-500 animate-spin-slow flex items-center justify-center" />
                  <span className="absolute inset-0 flex items-center justify-center text-2xl">🥐</span>
                </div>
                <div>
                  <h4 className="text-xs font-bold text-on-surface">AI 맞춤 연산 분석 중</h4>
                  <p className="text-[10px] text-on-surface-variant mt-1.5 font-bold animate-pulse">{matchLoadingText}</p>
                </div>
              </motion.div>
            )}

            {matchingStep === "done" && (
              <motion.div 
                key="step-done"
                initial={{ opacity: 0, y: 15 }}
                animate={{ opacity: 1, y: 0 }}
                exit={{ opacity: 0 }}
                className="space-y-4"
              >
                <div className="p-3 bg-emerald-50 border border-emerald-100 rounded-xl flex items-center gap-2">
                  <Smile size={16} className="text-emerald-600" />
                  <span className="text-[10px] font-bold text-emerald-800">성공적으로 빵순이 매칭 노선이 도출되었습니다!</span>
                </div>

                {/* Match Result Card */}
                <div className="bg-surface-container-low border border-hairline rounded-2xl p-4 flex gap-3.5 relative">
                  <img 
                    src="https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80" 
                    alt="Milomeal"
                    referrerPolicy="no-referrer"
                    onError={(e) => {
                      e.currentTarget.src = "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80";
                    }}
                    className="w-16 h-16 object-cover rounded-xl border border-hairline shrink-0"
                  />
                  <div className="min-w-0 flex-1 flex flex-col justify-between">
                    <div>
                      <div className="flex items-center justify-between">
                        <h4 className="text-xs font-black text-on-surface truncate">밀로밀 (MiloMeal)</h4>
                        <span className="text-[9px] font-bold text-amber-500">★ 4.9</span>
                      </div>
                      <p className="text-[10px] text-on-surface-variant truncate mt-0.5">서울 마포구 희우정로10길 9</p>
                    </div>
                    <div className="flex items-center justify-between text-[9px] pt-1">
                      <span className="font-bold text-amber-600 bg-amber-50 px-1.5 py-0.5 rounded">소금빵 · 식사빵 최고봉</span>
                      <span className="text-on-surface-variant">현재 위치로부터 1.2km</span>
                    </div>
                  </div>
                </div>

                <div className="flex gap-2">
                  <button
                    onClick={() => {
                      setSelectedBreads(["소금빵"]);
                      setMatchingStep("idle");
                    }}
                    className="w-1/3 border border-hairline hover:bg-surface-container-low text-on-surface font-bold text-xs py-3 rounded-xl transition-all cursor-pointer"
                  >
                    다시 하기
                  </button>
                  <button
                    onClick={() => onStart("ai")}
                    className="w-2/3 bg-primary text-on-primary font-bold text-xs py-3 rounded-xl shadow-xs hover:opacity-95 transition-all active:scale-98 flex items-center justify-center gap-1 cursor-pointer"
                  >
                    <Sparkles size={12} className="text-amber-400" />
                    <span>이 코스로 가기</span>
                  </button>
                </div>
              </motion.div>
            )}
          </AnimatePresence>
        </motion.div>
      </section>

      {/* 2. THE PROBLEM SECTION - Beautiful contrasting analysis */}
      <motion.section 
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={itemVariants}
        className="space-y-10"
      >
        <div className="text-center space-y-3">
          <span className="text-[10px] font-mono tracking-widest font-black text-primary bg-primary/10 px-3 py-1 rounded-full uppercase">
            WHY BBANG ZIP?
          </span>
          <h2 className="text-2xl sm:text-3xl font-sans font-black tracking-tight text-on-surface">
            광고 가득한 맛집 검색에 지치셨나요?
          </h2>
          <p className="text-xs sm:text-sm text-on-surface-variant max-w-xl mx-auto leading-relaxed font-medium">
            블로그 광고, 협찬 리뷰, 불필요한 술집 광고 속에서 허탈한 빵지순례 길을 걸었던 불편함을 확실히 극복해 드립니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 gap-6 pt-4">
          
          {/* 포털 검색 */}
          <div className="bg-white border border-hairline rounded-3xl p-6 space-y-4 shadow-3xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-red-100 text-red-600 flex items-center justify-center text-xs font-black">✕</span>
              <h3 className="text-xs font-black text-on-surface uppercase">기존 포털 맛집 검색</h3>
            </div>
            
            <ul className="space-y-3 text-xs text-on-surface-variant font-medium">
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">·</span>
                <span>불필요한 고깃집, 술집 광고 사이에서 고통받는 검색 피로</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">·</span>
                <span>실제 빵 시그니처 메뉴가 무엇인지 파악하기 어려움</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-red-500 font-bold">·</span>
                <span>동선 계산을 직접 지도와 매장별로 따로 설계해야 하는 번거로움</span>
              </li>
            </ul>
          </div>

          {/* 빵집 플랫폼 */}
          <div className="bg-primary/5 border border-primary/20 rounded-3xl p-6 space-y-4 shadow-3xs">
            <div className="flex items-center gap-2">
              <span className="w-6 h-6 rounded-full bg-amber-100 text-amber-700 flex items-center justify-center text-xs font-black">✓</span>
              <h3 className="text-xs font-black text-primary uppercase">BBANG ZIP (빵집)</h3>
            </div>
            
            <ul className="space-y-3 text-xs text-on-surface font-semibold">
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">·</span>
                <span>오직 베이커리와 디저트 카테고리에만 특화된 순수 정보 아카이빙</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">·</span>
                <span>단골 사용자들이 저장하고 지지한 원픽 시그니처 대표 메뉴 제안</span>
              </li>
              <li className="flex items-start gap-2">
                <span className="text-amber-600 font-bold">·</span>
                <span>AI가 최단 도보 경로, 예상 동선 시간까지 한 번에 일괄 맵핑</span>
              </li>
            </ul>
          </div>

        </div>
      </motion.section>

      {/* 3. CORE FEATURES BENTO GRID - Beautifully Visual and Clean */}
      <motion.section 
        id="features" 
        className="space-y-10"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true, margin: "-100px" }}
        variants={containerVariants}
      >
        <div className="text-center max-w-md mx-auto space-y-3">
          <span className="text-[10px] font-mono tracking-widest font-black text-amber-700 bg-amber-500/10 px-3 py-1 rounded-full uppercase">
            Platform Capabilities
          </span>
          <h2 className="text-2xl sm:text-3xl font-sans font-black tracking-tight text-on-surface">
            비교할 수 없이 직관적인 핵심 기능
          </h2>
          <p className="text-xs text-on-surface-variant font-medium">
            전통 지도의 번거로움을 걷어내고 오직 빵지순례자 맞춤으로 튜닝했습니다.
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6 pt-4">
          
          {/* Card 1: Bread-First Map (2-columns wide on desktop) */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="md:col-span-2 bg-white border border-hairline rounded-[28px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative shadow-3xs hover:border-amber-500/30 transition-all group min-h-[300px]"
          >
            <div className="space-y-2 max-w-md z-10">
              <div className="w-10 h-10 bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                <Compass size={20} />
              </div>
              <h3 className="text-xs sm:text-sm font-black text-on-surface">
                Bread-First 실시간 빵지도
              </h3>
              <p className="text-[11px] text-on-surface-variant font-medium leading-relaxed">
                가게 명칭을 일일이 검색하는 대신 소금빵, 구움과자, 베이글 등 대표 카테고리를 눌러 최단 반경 빵집을 실시간으로 확인하고 길 안내를 받습니다.
              </p>
            </div>

            {/* Simulated Map Visual */}
            <div className="mt-6 bg-surface-container-low border border-hairline rounded-2xl p-4 relative h-36 overflow-hidden">
              <div className="absolute inset-0 bg-[#E8ECE9] opacity-40" />
              {/* Fake Map Grid lines */}
              <div className="absolute inset-0 border-r border-b border-black/5" style={{ backgroundSize: "40px 40px", backgroundImage: "linear-gradient(to right, rgba(0,0,0,0.02) 1px, transparent 1px), linear-gradient(to bottom, rgba(0,0,0,0.02) 1px, transparent 1px)" }} />
              
              <div className="absolute top-1/2 left-1/3 bg-white border border-amber-500/30 p-2 rounded-xl shadow-md flex items-center gap-2 max-w-[150px] animate-bounce-slow">
                <span className="text-base shrink-0">🥐</span>
                <div className="min-w-0">
                  <h4 className="font-bold text-[9px] text-on-surface truncate">소금방</h4>
                  <p className="text-[7px] text-on-surface-variant truncate">현재 위치로부터 800m</p>
                </div>
              </div>

              <div className="absolute bottom-4 right-8 bg-white border border-hairline p-2 rounded-xl shadow-md flex items-center gap-2 max-w-[130px]">
                <span className="text-base shrink-0">🥯</span>
                <div className="min-w-0">
                  <h4 className="font-bold text-[9px] text-on-surface truncate">나무베이글</h4>
                  <p className="text-[7px] text-on-surface-variant truncate">현재 위치로부터 1.5km</p>
                </div>
              </div>
            </div>
          </motion.div>

          {/* Card 2: AI Bot */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white border border-hairline rounded-[28px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative shadow-3xs hover:border-amber-500/30 transition-all group min-h-[300px]"
          >
            <div className="space-y-2 z-10">
              <div className="w-10 h-10 bg-primary/10 text-primary border border-primary/20 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                <Sparkles size={18} className="text-primary fill-primary/10 animate-pulse" />
              </div>
              <h3 className="text-xs sm:text-sm font-black text-on-surface">
                1:1 취향 맞춤 AI 빵비서
              </h3>
              <p className="text-[11px] text-on-surface-variant font-medium leading-relaxed">
                단골님의 취향 선호 종류와 하트 저장 목록을 기억해 두었다가, 1초 만에 개인화된 전국의 맞춤 명작 베이커리를 제안해 줍니다.
              </p>
            </div>

            {/* Chat Mockup */}
            <div className="mt-6 space-y-2 pt-2 select-none">
              <div className="bg-primary text-on-primary text-[9px] font-bold p-2.5 rounded-2xl rounded-tr-none max-w-[85%] ml-auto shadow-3xs">
                밀로밀 소금빵 왜 추천해?
              </div>
              <div className="bg-surface-container-low border border-hairline text-on-surface text-[9px] font-bold p-2.5 rounded-2xl rounded-tl-none max-w-[85%] shadow-3xs leading-relaxed">
                버터 홀 동굴이 완벽하고 밑면 크러스트의 바삭함이 월등해 단골 98%가 찬사한 극상의 소금빵입니다!
              </div>
            </div>
          </motion.div>

          {/* Card 3: Route Builder */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="bg-white border border-hairline rounded-[28px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative shadow-3xs hover:border-amber-500/30 transition-all group min-h-[300px]"
          >
            <div className="space-y-2 z-10">
              <div className="w-10 h-10 bg-amber-500/10 text-amber-600 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                <Route size={20} />
              </div>
              <h3 className="text-xs sm:text-sm font-black text-on-surface">
                지능형 최적 빵 투어 노선 설계
              </h3>
              <p className="text-[11px] text-on-surface-variant font-medium leading-relaxed">
                원하는 테마 설명글만 적으시면, AI가 빵집간 최단 이동 동선과 도보 이동 시간을 정확히 조합해 지도에 올려 줍니다.
              </p>
            </div>

            {/* Route sequence list mock */}
            <div className="mt-6 bg-surface-container-low border border-hairline rounded-2xl p-3.5 space-y-2">
              <div className="flex items-center justify-between text-[9px] font-black">
                <span className="text-amber-700 bg-amber-100 px-2 py-0.5 rounded-full uppercase">담백소금 투어</span>
                <span className="text-on-surface-variant">🚶 도보 12분</span>
              </div>
              <div className="flex items-center gap-1 justify-center text-[8px] text-on-surface font-black pt-1">
                <span className="bg-primary text-on-primary w-3.5 h-3.5 rounded-full flex items-center justify-center">1</span>
                <span>밀로밀</span>
                <span className="text-on-surface-variant font-normal">→</span>
                <span className="bg-primary text-on-primary w-3.5 h-3.5 rounded-full flex items-center justify-center">2</span>
                <span>소금방</span>
              </div>
            </div>
          </motion.div>

          {/* Card 4: Stored Lists & Collections (2-columns wide on desktop) */}
          <motion.div 
            variants={itemVariants}
            whileHover={{ y: -5, transition: { duration: 0.2 } }}
            className="md:col-span-2 bg-white border border-hairline rounded-[28px] p-6 sm:p-8 flex flex-col justify-between overflow-hidden relative shadow-3xs hover:border-amber-500/30 transition-all group min-h-[300px]"
          >
            <div className="space-y-2 max-w-md z-10">
              <div className="w-10 h-10 bg-primary/10 text-primary border border-primary/20 rounded-2xl flex items-center justify-center mb-3 group-hover:scale-110 transition-transform duration-300">
                <Heart size={18} className="text-primary fill-primary/10" />
              </div>
              <h3 className="text-xs sm:text-sm font-black text-on-surface">
                나만의 폴더별 아카이빙 & 친구 공유
              </h3>
              <p className="text-[11px] text-on-surface-variant font-medium leading-relaxed">
                가고 싶은 소중한 빵지들을 폴더별로 나누어 찜하고 보관하세요. 나만의 주말 망원동 투어 노선 폴더를 공유 가능한 스마트 링크로 만들어 소중한 이들에게 즉시 보낼 수 있습니다.
              </p>
            </div>

            {/* Folder design list */}
            <div className="mt-6 flex flex-col sm:flex-row gap-3 pt-2">
              <div className="bg-white border border-hairline rounded-xl p-3 flex-1 flex items-center justify-between shadow-3xs hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">🥖</span>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[10px] text-on-surface truncate">인생 소금빵 정주행 폴더</h4>
                    <p className="text-[8px] text-on-surface-variant font-bold">망원동 5개 매장 포함</p>
                  </div>
                </div>
                <Bookmark size={12} className="text-amber-600 shrink-0" />
              </div>

              <div className="bg-white border border-hairline rounded-xl p-3 flex-1 flex items-center justify-between shadow-3xs hover:scale-[1.02] transition-transform">
                <div className="flex items-center gap-2 min-w-0">
                  <span className="text-xl">🍰</span>
                  <div className="min-w-0">
                    <h4 className="font-extrabold text-[10px] text-on-surface truncate">달달 구움과자 아지트</h4>
                    <p className="text-[8px] text-on-surface-variant font-bold">합정/망원 대동여지도</p>
                  </div>
                </div>
                <Bookmark size={12} className="text-amber-600 shrink-0" />
              </div>
            </div>
          </motion.div>

        </div>
      </motion.section>

      {/* 4. SLEEK CALL-TO-ACTION SECTION */}
      <motion.section 
        id="cta" 
        className="text-center py-8"
        initial="hidden"
        whileInView="visible"
        viewport={{ once: true }}
        variants={itemVariants}
      >
        <div className="max-w-xl mx-auto space-y-6">
          <h2 className="text-2xl sm:text-3xl font-sans font-black tracking-tight text-on-surface leading-tight">
            오늘 당신만을 위한<br />완벽한 빵지순례 노선을 그려보세요
          </h2>
          <p className="text-xs text-on-surface-variant leading-relaxed max-w-sm mx-auto font-medium">
            실시간 AI 빵비서 큐레이션과 함께 나침반처럼 정확하게 길을 나설 준비를 시작해 보세요.
          </p>

          <div className="pt-4 flex flex-col sm:flex-row justify-center items-center gap-3">
            <button
              onClick={() => onStart("ai")}
              className="w-full sm:w-auto bg-primary hover:bg-opacity-90 text-on-primary font-bold text-xs px-8 py-4 rounded-xl flex items-center justify-center gap-2 shadow-md transition-all active:scale-95 cursor-pointer"
            >
              <Sparkles size={14} />
              <span>AI 빵비서와 설계 시작</span>
            </button>
            
            {!user && (
              <button
                onClick={onOpenAuth}
                className="w-full sm:w-auto bg-white border border-hairline hover:bg-surface-container-low text-on-surface font-bold text-xs px-8 py-4 rounded-xl transition-all active:scale-95 cursor-pointer shadow-3xs"
              >
                단골 무료 등록하기
              </button>
            )}
          </div>
        </div>
      </motion.section>

      {/* Footer */}
      <footer className="text-center text-[10px] font-mono tracking-widest text-on-surface-variant/60 pt-10 border-t border-hairline font-bold uppercase">
        <p>© 2026 BBANG ZIP LABS. ALL RIGHTS RESERVED. FOR THE BREAD PILGRIM.</p>
      </footer>

    </div>
  );
}

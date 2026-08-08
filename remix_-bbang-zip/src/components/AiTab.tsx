import React, { useState, useEffect, useRef } from "react";
import {
  Sparkles,
  Send,
  User,
  Compass,
  Clock,
  MapPin,
  BrainCircuit,
  X,
  MessageSquare
} from "lucide-react";
import { Bakery, Course, UserProfile } from "../types";
import { collection, query, getDocs, setDoc, updateDoc, deleteDoc, doc, orderBy, serverTimestamp } from "firebase/firestore";
import { db, handleFirestoreError, OperationType } from "../lib/firebase";

interface AiTabProps {
  bakeries: Bakery[];
  user: UserProfile | null;
  onOpenAuth: () => void;
  onAddCustomCourse: (course: Course) => void;
  onSelectBakeryOnMap: (bakery: Bakery) => void;
  onSelectCourseOnMap?: (course: Course) => void;
  onSelectBakery?: (bakery: Bakery) => void;
}

interface ChatMessage {
  id: string;
  role: "user" | "model";
  content: string;
  bakeryIds?: string[];
}

interface ChatSession {
  id: string;
  title: string;
  messages: ChatMessage[];
  createdAt: any;
  updatedAt: any;
}

interface CourseSession {
  id: string;
  theme: string;
  course: Course;
  createdAt: any;
  updatedAt: any;
}

export default function AiTab({
  bakeries,
  user,
  onOpenAuth,
  onAddCustomCourse,
  onSelectBakeryOnMap,
  onSelectCourseOnMap,
  onSelectBakery
}: AiTabProps) {
  // Sub Tabs State
  const [activeSubTab, setActiveSubTab] = useState<"bot" | "course">("bot");

  // Chat States
  const [chatHistory, setChatHistory] = useState<ChatMessage[]>([]);
  const [userMessage, setUserMessage] = useState("");
  const [chatLoading, setChatLoading] = useState(false);

  // Custom Course Generation States
  const [customTheme, setCustomTheme] = useState("");
  const [courseLoading, setCourseLoading] = useState(false);
  const [generatedCourse, setGeneratedCourse] = useState<Course | null>(null);
  const [courseError, setCourseError] = useState("");

  const chatEndRef = useRef<HTMLDivElement>(null);

  // Firestore Sessions States
  const [chatSessions, setChatSessions] = useState<ChatSession[]>([]);
  const [courseSessions, setCourseSessions] = useState<CourseSession[]>([]);
  const [activeChatSessionId, setActiveChatSessionId] = useState<string | null>(null);
  const [activeCourseSessionId, setActiveCourseSessionId] = useState<string | null>(null);
  const [sessionsLoading, setSessionsLoading] = useState(false);
  const [isHistoryOpen, setIsHistoryOpen] = useState(false);

  // Scroll chat to bottom
  useEffect(() => {
    chatEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [chatHistory, chatLoading]);

  const getWelcomeMessage = () => {
    return `안녕하세요, **${user?.nickname || "단골"}**님! 🥖✨ 빵의 깊은 풍미를 디자인하는 **AI 빵비서**입니다.
${user?.nickname ? `${user.nickname}님의 선호 빵인 [${user.preferredBread.join(", ") || "소금빵, 크루아상"}]을 반영한 맞춤 빵 투어 기획과 검색을 정성껏 도와드릴게요.` : ""}
궁금한 동네나 빵집에 대해 자유롭게 질문해 보세요!`;
  };

  // Storage keys helper per account
  const getSessionStorageKey = (uid: string, type: "chat" | "course") => `bbangzip_ai_sessions_${type}_${uid}`;

  // Load user sessions on mount or when user changes
  useEffect(() => {
    if (!user) return;

    let isMounted = true;
    setSessionsLoading(true);

    const SEVEN_DAYS_MS = 7 * 24 * 60 * 60 * 1000;
    const nowMs = Date.now();

    // Helper to filter out items older than 7 days
    const isWithin7Days = (timeVal: any) => {
      if (!timeVal) return true;
      let timeMs = 0;
      if (typeof timeVal.toDate === "function") {
        timeMs = timeVal.toDate().getTime();
      } else if (timeVal instanceof Date) {
        timeMs = timeVal.getTime();
      } else if (timeVal.seconds) {
        timeMs = timeVal.seconds * 1000;
      } else {
        timeMs = new Date(timeVal).getTime();
      }
      return !isNaN(timeMs) && (nowMs - timeMs) <= SEVEN_DAYS_MS;
    };

    const fetchSessions = async () => {
      try {
        const chatKey = getSessionStorageKey(user.uid, "chat");
        const courseKey = getSessionStorageKey(user.uid, "course");

        let cachedChats: ChatSession[] = [];
        let cachedCourses: CourseSession[] = [];

        try {
          const rawC = localStorage.getItem(chatKey);
          if (rawC) {
            const parsed = JSON.parse(rawC);
            cachedChats = parsed.filter((s: any) => isWithin7Days(s.updatedAt || s.createdAt));
          }
          const rawCr = localStorage.getItem(courseKey);
          if (rawCr) {
            const parsed = JSON.parse(rawCr);
            cachedCourses = parsed.filter((s: any) => isWithin7Days(s.updatedAt || s.createdAt));
          }
        } catch (e) {
          console.warn("Local storage session cache parse error:", e);
        }

        // Set local cache immediately so tab switches or page reload never wipe sessions!
        if (cachedChats.length > 0) setChatSessions(cachedChats);
        if (cachedCourses.length > 0) setCourseSessions(cachedCourses);

        // Optional Firestore fetch if logged in with real account
        if (!user.uid.startsWith("guest-") && !user.uid.startsWith("local-user-")) {
          const chatColRef = collection(db, `users/${user.uid}/chatSessions`);
          const chatQuery = query(chatColRef, orderBy("updatedAt", "desc"));
          const chatSnap = await getDocs(chatQuery).catch(() => null);

          if (chatSnap) {
            const chats: ChatSession[] = [];
            chatSnap.forEach((docSnap) => {
              const data = docSnap.data();
              if (isWithin7Days(data.updatedAt || data.createdAt)) {
                chats.push({
                  id: docSnap.id,
                  title: data.title || "새로운 대화",
                  messages: data.messages || [],
                  createdAt: data.createdAt,
                  updatedAt: data.updatedAt
                });
              }
            });
            if (chats.length > 0) cachedChats = chats;
          }

          const courseColRef = collection(db, `users/${user.uid}/courseSessions`);
          const courseQuery = query(courseColRef, orderBy("updatedAt", "desc"));
          const courseSnap = await getDocs(courseQuery).catch(() => null);

          if (courseSnap) {
            const coursesList: CourseSession[] = [];
            courseSnap.forEach((docSnap) => {
              const data = docSnap.data();
              if (isWithin7Days(data.updatedAt || data.createdAt)) {
                coursesList.push({
                  id: docSnap.id,
                  theme: data.theme || "",
                  course: data.course || null,
                  createdAt: data.createdAt,
                  updatedAt: data.updatedAt
                });
              }
            });
            if (coursesList.length > 0) cachedCourses = coursesList;
          }
        }

        if (!isMounted) return;

        setChatSessions(cachedChats);
        setCourseSessions(cachedCourses);

        // Update local storage backup with 7-day filtered lists
        localStorage.setItem(chatKey, JSON.stringify(cachedChats));
        localStorage.setItem(courseKey, JSON.stringify(cachedCourses));

        // Restore active selection or set defaults
        if (cachedChats.length > 0) {
          setActiveChatSessionId(prev => prev || cachedChats[0].id);
          setChatHistory(prev => (prev.length > 1 ? prev : cachedChats[0].messages));
        } else {
          setActiveChatSessionId(null);
          setChatHistory([
            { id: "init", role: "model", content: getWelcomeMessage() }
          ]);
        }

        if (cachedCourses.length > 0) {
          setActiveCourseSessionId(prev => prev || cachedCourses[0].id);
          setCustomTheme(prev => prev || cachedCourses[0].theme);
          setGeneratedCourse(prev => prev || cachedCourses[0].course);
        } else {
          setActiveCourseSessionId(null);
          setCustomTheme("");
          setGeneratedCourse(null);
        }
      } catch (err) {
        console.error("Error loading sessions:", err);
      } finally {
        if (isMounted) {
          setSessionsLoading(false);
        }
      }
    };

    fetchSessions();

    return () => {
      isMounted = false;
    };
  }, [user]);

  const isGuest = !user || user.uid.startsWith("guest-");

  if (isGuest) {
    return (
      <div className="max-w-md mx-auto text-center py-16 px-6 bg-white border border-hairline rounded-[24px] shadow-xs break-keep">
        <div className="w-16 h-16 rounded-full bg-primary-fixed text-primary flex items-center justify-center mx-auto mb-5 shadow-xs">
          <Sparkles size={28} />
        </div>
        <h2 className="font-sans font-bold text-base text-on-surface">AI 빵비서는 단골 전용 서비스입니다</h2>
        <p className="text-xs text-on-surface-variant mt-2.5 max-w-xs mx-auto leading-relaxed font-medium">
          회원 가입 후 단골이 되시면 1:1 개인 맞춤 취향 빵 추천, 실시간 AI 빵비서 큐레이션 및 나만의 맞춤 순례 노선 설계를 무제한으로 이용하실 수 있습니다!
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

  // Group Sessions by Date Range
  const groupSessionsByDate = <T extends { createdAt: any }>(sessions: T[]) => {
    const today: T[] = [];
    const week: T[] = [];
    const month: T[] = [];
    const older: T[] = [];

    const now = new Date();
    const todayStart = new Date(now.getFullYear(), now.getMonth(), now.getDate()).getTime();
    const oneDay = 24 * 60 * 60 * 1000;

    sessions.forEach(session => {
      if (!session.createdAt) {
        today.push(session);
        return;
      }

      let date: Date;
      if (typeof session.createdAt.toDate === "function") {
        date = session.createdAt.toDate();
      } else if (session.createdAt instanceof Date) {
        date = session.createdAt;
      } else if (session.createdAt.seconds) {
        date = new Date(session.createdAt.seconds * 1000);
      } else {
        date = new Date(session.createdAt);
      }

      const time = date.getTime();

      if (time >= todayStart) {
        today.push(session);
      } else if (time >= todayStart - 7 * oneDay) {
        week.push(session);
      } else if (time >= todayStart - 30 * oneDay) {
        month.push(session);
      } else {
        older.push(session);
      }
    });

    return { today, week, month, older };
  };

  // Start New Chat Session
  const handleStartNewChat = () => {
    setActiveChatSessionId(null);
    setChatHistory([
      { id: "init", role: "model", content: getWelcomeMessage() }
    ]);
  };

  // Start New Course Session
  const handleStartNewCourse = () => {
    setActiveCourseSessionId(null);
    setCustomTheme("");
    setGeneratedCourse(null);
  };

  // Load Selected Chat Session
  const handleSelectChatSession = (sessionId: string) => {
    const session = chatSessions.find(s => s.id === sessionId);
    if (session) {
      setActiveChatSessionId(sessionId);
      setChatHistory(session.messages);
    }
  };

  // Load Selected Course Session
  const handleSelectCourseSession = (sessionId: string) => {
    const session = courseSessions.find(s => s.id === sessionId);
    if (session) {
      setActiveCourseSessionId(sessionId);
      setCustomTheme(session.theme);
      setGeneratedCourse(session.course);
    }
  };

  // Delete Chat Session
  const handleDeleteChatSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!window.confirm("이 대화 기록을 삭제하시겠습니까?")) return;

    try {
      const docRef = doc(db, `users/${user.uid}/chatSessions`, sessionId);
      await deleteDoc(docRef).catch(err => handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/chatSessions/${sessionId}`));

      setChatSessions(prev => prev.filter(s => s.id !== sessionId));
      if (activeChatSessionId === sessionId) {
        handleStartNewChat();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Delete Course Session
  const handleDeleteCourseSession = async (e: React.MouseEvent, sessionId: string) => {
    e.stopPropagation();
    if (!window.confirm("이 코스 이력을 삭제하시겠습니까?")) return;

    try {
      const docRef = doc(db, `users/${user.uid}/courseSessions`, sessionId);
      await deleteDoc(docRef).catch(err => handleFirestoreError(err, OperationType.DELETE, `users/${user.uid}/courseSessions/${sessionId}`));

      setCourseSessions(prev => prev.filter(s => s.id !== sessionId));
      if (activeCourseSessionId === sessionId) {
        handleStartNewCourse();
      }
    } catch (err) {
      console.error(err);
    }
  };

  // Handle Chat message send (FEAT-08)
  const handleSendMessage = async (e?: React.FormEvent, directMessage?: string) => {
    if (e) e.preventDefault();
    const textToSend = directMessage || userMessage;
    if (!textToSend.trim() || chatLoading) return;

    const userMsgObj: ChatMessage = {
      id: `user-${Date.now()}`,
      role: "user",
      content: textToSend
    };

    const updatedHistory = [...chatHistory, userMsgObj];
    setChatHistory(updatedHistory);
    if (!directMessage) setUserMessage("");
    setChatLoading(true);

    try {
      const response = await fetch("/api/gemini/recommend", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          nickname: user?.nickname || "비회원 빵순이",
          preferredBread: user?.preferredBread || [],
          savedBakeryIds: user?.savedBakeries || [],
          chatHistory: chatHistory.map(m => ({ role: m.role, content: m.content })),
          userMessage: textToSend
        })
      });

      const data = await response.json();
      if (response.ok) {
        const botMsgObj: ChatMessage = {
          id: `bot-${Date.now()}`,
          role: "model",
          content: data.answer || "죄송해요, 분석 중 문제가 발생했습니다.",
          bakeryIds: data.bakeryIds || []
        };

        const finalHistory = [...updatedHistory, botMsgObj];
        setChatHistory(finalHistory);

        // Persistent Session Save & Immediate History Update
        if (user) {
          const sessionId = activeChatSessionId || `chat-${Date.now()}`;
          const title = textToSend.slice(0, 18) + (textToSend.length > 18 ? "..." : "");

          let updatedSessions: ChatSession[] = [];
          if (!activeChatSessionId) {
            setActiveChatSessionId(sessionId);
            const newS: ChatSession = {
              id: sessionId,
              title,
              messages: finalHistory,
              createdAt: new Date(),
              updatedAt: new Date()
            };
            updatedSessions = [newS, ...chatSessions];
            setChatSessions(updatedSessions);
          } else {
            updatedSessions = chatSessions.map(s => {
              if (s.id === activeChatSessionId) {
                return {
                  ...s,
                  messages: finalHistory,
                  updatedAt: new Date()
                };
              }
              return s;
            });
            setChatSessions(updatedSessions);
          }

          // Save to LocalStorage immediately per account
          localStorage.setItem(getSessionStorageKey(user.uid, "chat"), JSON.stringify(updatedSessions));

          // Optional Firestore sync
          if (!user.uid.startsWith("guest-") && !user.uid.startsWith("local-user-")) {
            try {
              const docRef = doc(db, `users/${user.uid}/chatSessions`, sessionId);
              if (!activeChatSessionId) {
                await setDoc(docRef, {
                  id: sessionId,
                  title,
                  messages: finalHistory,
                  createdAt: serverTimestamp(),
                  updatedAt: serverTimestamp()
                }).catch(err => console.warn("Firestore chat session save bypassed:", err));
              } else {
                await updateDoc(docRef, {
                  messages: finalHistory,
                  updatedAt: serverTimestamp()
                }).catch(err => console.warn("Firestore chat session update bypassed:", err));
              }
            } catch (fsErr) {
              console.warn("Firestore chat session background sync failed:", fsErr);
            }
          }
        }
      } else {
        throw new Error(data.error || "AI 대화 응답 실패");
      }
    } catch (err: any) {
      console.error("AI Chat Error:", err);
      setChatHistory(prev => [...prev, {
        id: `bot-err-${Date.now()}`,
        role: "model",
        content: "😢 AI 답변을 불러오는 중 오류가 발생했습니다. 잠시 후 다시 입력해 주세요."
      }]);
    } finally {
      setChatLoading(false);
    }
  };

  // Trigger quick personalized curation
  const triggerQuickCuration = () => {
    const prompt = user
      ? `현재 나의 취향인 [${user.preferredBread.join(", ")}]과 관심 매장을 총합 분석하여 나만을 위한 베스트 전국 베이커리 1곳과 추천 메뉴를 자세한 이유와 함께 큐레이션해줘.`
      : "전국에서 실패 없는 초보자용 시그니처 빵지순례 빵집들을 큐레이션해줘.";
    handleSendMessage(undefined, prompt);
  };

  // Generate Custom AI Course (FEAT-10)
  const handleGenerateCourse = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!customTheme.trim() || courseLoading) return;

    setCourseLoading(true);
    setGeneratedCourse(null);
    setCourseError("");

    try {
      const response = await fetch("/api/gemini/course", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          theme: customTheme,
          preferredBread: user?.preferredBread || []
        })
      });

      const data = await response.json();
      if (response.ok && data.title) {
        // Hydrate bakeryIds into objects or validate
        const bakeryIds = (data.bakeryIds || []).filter((id: string) => bakeries.some(b => b.id === id));
        if (bakeryIds.length < 2) {
          data.bakeryIds = ["bakery-1", "bakery-3"];
        }

        const newCourse: Course = {
          id: `custom-course-${Date.now()}`,
          title: data.title,
          description: data.description,
          theme: data.theme || "AI 특화 코스",
          totalDuration: data.totalDuration || 40,
          totalDistance: data.totalDistance || 1.1,
          bakeryIds: data.bakeryIds
        };

        setGeneratedCourse(newCourse);

        // Save Course creation history to State & LocalStorage
        if (user) {
          const sessionId = `course-${Date.now()}`;
          setActiveCourseSessionId(sessionId);
          const newCS: CourseSession = {
            id: sessionId,
            theme: customTheme,
            course: newCourse,
            createdAt: new Date(),
            updatedAt: new Date()
          };
          const updatedCourses = [newCS, ...courseSessions];
          setCourseSessions(updatedCourses);
          localStorage.setItem(getSessionStorageKey(user.uid, "course"), JSON.stringify(updatedCourses));

          if (!user.uid.startsWith("guest-") && !user.uid.startsWith("local-user-")) {
            try {
              const docRef = doc(db, `users/${user.uid}/courseSessions`, sessionId);
              await setDoc(docRef, {
                id: sessionId,
                theme: customTheme,
                course: newCourse,
                createdAt: serverTimestamp(),
                updatedAt: serverTimestamp()
              }).catch(err => console.warn("Firestore course session save bypassed:", err));
            } catch (fsErr) {
              console.warn("Firestore course session background sync error:", fsErr);
            }
          }
        }
      } else {
        throw new Error("올바른 JSON 코스 데이터가 반환되지 않았습니다.");
      }
    } catch (err: any) {
      console.error("Course Generation Error:", err);
      // Only set error message if data generation genuinely failed
      if (!generatedCourse) {
        setCourseError("최적 노선 도출 중 오류가 발생했습니다. 잠시 후 다시 시도해 주세요!");
      }
    } finally {
      setCourseLoading(false);
    }
  };

  const handleApplyCourse = () => {
    if (!generatedCourse) return;
    onAddCustomCourse(generatedCourse);
    alert(`'${generatedCourse.title}' 코스가 성공적으로 설계되어 My 탭 - 빵지리스트 및 지도 탭의 코스 리스트에 등록되었습니다! 🗺️✨`);
  };

  // Helper renderer for Grouped Sessions
  const renderSessionGroup = (
    label: string,
    groupList: any[],
    activeId: string | null,
    onSelect: (id: string) => void,
    onDelete: (e: React.MouseEvent, id: string) => void,
    isCourse: boolean = false
  ) => {
    if (groupList.length === 0) return null;

    return (
      <div className="space-y-1 mt-3 first:mt-0">
        <h4 className="text-[9px] font-bold text-on-surface-variant px-2 pb-1 border-b border-hairline uppercase tracking-wider">
          {label}
        </h4>
        <div className="space-y-0.5">
          {groupList.map((session) => {
            const isActive = session.id === activeId;
            const displayTitle = isCourse ? (session.course?.title || session.theme) : session.title;
            return (
              <div
                key={session.id}
                onClick={() => {
                  onSelect(session.id);
                  setIsHistoryOpen(false); // Close mobile drawer
                }}
                className={`group flex items-center justify-between px-2.5 py-2 rounded-xl text-[11px] font-bold transition-all cursor-pointer ${isActive
                  ? "bg-primary text-white shadow-xs"
                  : "text-on-surface hover:bg-surface-container-low"
                  }`}
              >
                <div className="flex items-center gap-1.5 min-w-0 flex-1">
                  <MessageSquare size={12} className={isActive ? "text-white shrink-0" : "text-primary shrink-0"} />
                  <span className="truncate pr-1">{displayTitle}</span>
                </div>
                <button
                  type="button"
                  onClick={(e) => onDelete(e, session.id)}
                  className={`opacity-0 group-hover:opacity-100 p-0.5 rounded-md hover:bg-red-500 hover:text-white transition-all shrink-0 ${isActive ? "text-white/80 hover:bg-white/20" : "text-on-surface-variant"
                    }`}
                  title="삭제"
                >
                  <X size={10} />
                </button>
              </div>
            );
          })}
        </div>
      </div>
    );
  };

  return (
    <div className="flex flex-col gap-6 w-full max-w-5xl mx-auto h-full">
      {/* Lemonbase Style Segmented Sub-Tab Header */}
      <div className="flex bg-[#f1f5f9] border border-[#e2e5e9] p-1 rounded-xl max-w-md mx-auto w-full shadow-xs shrink-0">
        <button
          type="button"
          onClick={() => setActiveSubTab("bot")}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${activeSubTab === "bot"
            ? "bg-[#328af6] text-white shadow-xs"
            : "text-[#4c5967] hover:text-[#1a2128] hover:bg-white/50"
            }`}
        >
          <Sparkles size={14} />
          <span>AI 빵봇</span>
        </button>
        <button
          type="button"
          onClick={() => setActiveSubTab("course")}
          className={`flex-1 py-2.5 text-xs font-bold rounded-lg transition-all flex items-center justify-center gap-2 cursor-pointer ${activeSubTab === "course"
            ? "bg-[#328af6] text-white shadow-xs"
            : "text-[#4c5967] hover:text-[#1a2128] hover:bg-white/50"
            }`}
        >
          <BrainCircuit size={14} />
          <span>AI 빵지순례 코스 만들기</span>
        </button>
      </div>

      {/* Main Grid: Left Sidebar + Right Panel */}
      <div className="flex flex-col lg:flex-row gap-5 grow min-h-0 w-full relative">
        {/* Toggle Button for Mobile History */}
        <div className="lg:hidden flex justify-between items-center bg-white px-4 py-2 border border-hairline rounded-xl shadow-xs">
          <button
            type="button"
            onClick={() => setIsHistoryOpen(!isHistoryOpen)}
            className="flex items-center gap-1.5 text-xs font-bold text-primary"
          >
            <MessageSquare size={14} />
            <span>{isHistoryOpen ? "히스토리 닫기" : "히스토리 목록 보기"}</span>
          </button>
          <span className="text-[11px] text-on-surface-variant font-bold">
            {activeSubTab === "bot" ? "AI 빵봇" : "AI 빵지순례 코스 만들기"}
          </span>
        </div>

        {/* Sidebar Panel */}
        <div className={`
          ${isHistoryOpen ? "flex" : "hidden lg:flex"} 
          absolute lg:relative top-12 lg:top-0 left-0 z-20 lg:z-0
          w-full lg:w-[240px] shrink-0 bg-white border border-hairline rounded-[24px] 
          flex-col p-4 shadow-md lg:shadow-xs h-[480px] lg:h-[580px] overflow-hidden
        `}>
          {activeSubTab === "bot" ? (
            <>
              <button
                type="button"
                onClick={handleStartNewChat}
                className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold py-2.5 rounded-xl transition-colors border border-primary/20 cursor-pointer active:scale-95 mb-4 shrink-0"
              >
                <Sparkles size={14} />
                <span>새 대화 시작</span>
              </button>

              <div className="grow overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                {sessionsLoading ? (
                  <div className="text-center py-12 text-on-surface-variant text-[11px] italic font-medium">
                    대화 목록을 불러오는 중...
                  </div>
                ) : (
                  (() => {
                    const { today, week, month, older } = groupSessionsByDate(chatSessions);
                    const isEmpty = chatSessions.length === 0;

                    if (isEmpty) {
                      return (
                        <div className="text-center py-8 text-on-surface-variant text-[10px] font-medium leading-relaxed">
                          대화 기록이 없습니다.<br />AI 빵봇에게 질문하여 대화를 시작해 보세요!
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {renderSessionGroup("하루", today, activeChatSessionId, handleSelectChatSession, handleDeleteChatSession)}
                        {renderSessionGroup("일주일", week, activeChatSessionId, handleSelectChatSession, handleDeleteChatSession)}
                        {renderSessionGroup("한달", month, activeChatSessionId, handleSelectChatSession, handleDeleteChatSession)}
                        {renderSessionGroup("이전 기록", older, activeChatSessionId, handleSelectChatSession, handleDeleteChatSession)}
                      </div>
                    );
                  })()
                )}
              </div>
            </>
          ) : (
            <>
              <button
                type="button"
                onClick={handleStartNewCourse}
                className="w-full flex items-center justify-center gap-2 bg-primary/10 hover:bg-primary/15 text-primary text-xs font-bold py-2.5 rounded-xl transition-colors border border-primary/20 cursor-pointer active:scale-95 mb-4 shrink-0"
              >
                <BrainCircuit size={14} />
                <span>새 코스 만들기</span>
              </button>

              <div className="grow overflow-y-auto space-y-4 pr-1 scrollbar-thin">
                {sessionsLoading ? (
                  <div className="text-center py-12 text-on-surface-variant text-[11px] italic font-medium">
                    코스 목록을 불러오는 중...
                  </div>
                ) : (
                  (() => {
                    const { today, week, month, older } = groupSessionsByDate(courseSessions);
                    const isEmpty = courseSessions.length === 0;

                    if (isEmpty) {
                      return (
                        <div className="text-center py-8 text-on-surface-variant text-[10px] font-medium leading-relaxed">
                          코스 이력이 없습니다.<br />나만의 빵지순례 코스를 만들어 보세요!
                        </div>
                      );
                    }

                    return (
                      <div className="space-y-4">
                        {renderSessionGroup("하루", today, activeCourseSessionId, handleSelectCourseSession, handleDeleteCourseSession, true)}
                        {renderSessionGroup("일주일", week, activeCourseSessionId, handleSelectCourseSession, handleDeleteCourseSession, true)}
                        {renderSessionGroup("한달", month, activeCourseSessionId, handleSelectCourseSession, handleDeleteCourseSession, true)}
                        {renderSessionGroup("이전 기록", older, activeCourseSessionId, handleSelectCourseSession, handleDeleteCourseSession, true)}
                      </div>
                    );
                  })()
                )}
              </div>
            </>
          )}
        </div>

        {/* Content Area */}
        <div className="flex-1 min-w-0">
          {activeSubTab === "bot" ? (
            /* Conversational AI Secretary (FEAT-08) */
            <div className="bg-white border border-hairline rounded-[24px] flex flex-col h-[580px] overflow-hidden shadow-xs w-full">
              {/* Chat Header */}
              <div className="p-4 border-b border-hairline bg-white flex items-center justify-between shrink-0">
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 rounded-full bg-primary flex items-center justify-center text-white shadow-xs">
                    <Sparkles size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-on-surface">AI 빵봇</h3>
                    <p className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">REALTIME AI CURATION & EXPERT SYSTEM</p>
                  </div>
                </div>
              </div>

              {/* Chat Area */}
              <div className="grow overflow-y-auto p-4 space-y-4">
                {chatHistory.map((msg) => {
                  const isBot = msg.role === "model";
                  return (
                    <div
                      key={msg.id}
                      className={`flex gap-2.5 ${isBot ? "justify-start" : "justify-end"}`}
                    >
                      {isBot && (
                        <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold shrink-0 shadow-xs">
                          B
                        </div>
                      )}

                      <div className={`max-w-[82%] p-3.5 rounded-2xl text-xs leading-relaxed ${isBot
                        ? "bg-surface-container-low text-on-surface border border-hairline rounded-tl-none rounded-[18px]"
                        : "bg-primary text-white rounded-tr-none rounded-[18px] shadow-xs"
                        }`}>
                        {/* Simplistic MarkDown parser simulation */}
                        <div className="whitespace-pre-wrap space-y-1.5 break-keep">
                          {msg.content.split("\n").map((line, idx) => {
                            const cleanLine = line.replace(/^#+\s*/, "");
                            const boldRegex = /\*\*(.*?)\*\*/g;
                            const parts = [];
                            let lastIndex = 0;
                            let match;

                            while ((match = boldRegex.exec(cleanLine)) !== null) {
                              if (match.index > lastIndex) {
                                parts.push(cleanLine.substring(lastIndex, match.index));
                              }
                              parts.push(<strong key={match.index} className={isBot ? "font-bold text-primary" : "font-black text-white"}>{match[1]}</strong>);
                              lastIndex = boldRegex.lastIndex;
                            }

                            if (lastIndex < cleanLine.length) {
                              parts.push(cleanLine.substring(lastIndex));
                            }

                            return (
                              <p key={idx}>
                                {parts.length > 0 ? parts : cleanLine}
                              </p>
                            );
                          })}
                        </div>

                        {/* Recommended Bakeries list & MAP Jump Button */}
                        {isBot && (() => {
                          const recommended = msg.bakeryIds && msg.bakeryIds.length > 0
                            ? bakeries.filter(b => msg.bakeryIds!.includes(b.id))
                            : bakeries.filter(b => msg.content.includes(b.name));

                          if (recommended.length === 0) return null;

                          return (
                            <div className="mt-4 pt-3 border-t border-hairline space-y-3">
                              <span className="text-[10px] font-bold text-primary flex items-center gap-1">
                                ✨ 추천 베이커리 ({recommended.length})
                              </span>

                              {/* Horizontal Scroll Cards */}
                              <div className="flex gap-2.5 overflow-x-auto pb-1 scrollbar-thin scrollbar-thumb-surface-container-high">
                                {recommended.map(b => (
                                  <div
                                    key={b.id}
                                    onClick={() => onSelectBakery && onSelectBakery(b)}
                                    className="flex gap-2.5 bg-white border border-hairline hover:border-primary/40 rounded-xl p-2.5 min-w-[210px] max-w-[230px] shrink-0 cursor-pointer transition-all hover:shadow-xs active:scale-98"
                                  >
                                    <img
                                      src={b.image}
                                      alt={b.name}
                                      referrerPolicy="no-referrer"
                                      className="w-12 h-12 rounded-lg object-cover bg-surface-container shrink-0"
                                    />
                                    <div className="min-w-0 flex flex-col justify-between">
                                      <div>
                                        <h4 className="font-bold text-[11px] text-on-surface truncate leading-tight">
                                          {b.name}
                                        </h4>
                                        <p className="text-[9px] text-on-surface-variant truncate mt-0.5">
                                          {b.address}
                                        </p>
                                      </div>
                                      <div className="flex items-center gap-1.5 mt-1.5">
                                        <span className="text-[10px] text-amber-500 font-bold flex items-center gap-0.5">
                                          ★ {Number(b.rating).toFixed(1)}
                                        </span>
                                        <span className="text-[8px] bg-secondary-container text-on-secondary-container px-1 rounded font-medium">
                                          {b.categories[0]}
                                        </span>
                                      </div>
                                    </div>
                                  </div>
                                ))}
                              </div>

                              {/* Map Action Button */}
                              <div className="flex gap-2">
                                <button
                                  type="button"
                                  onClick={() => {
                                    if (recommended[0]) {
                                      onSelectBakeryOnMap(recommended[0]);
                                    }
                                  }}
                                  className="w-full flex items-center justify-center gap-1.5 bg-primary/10 hover:bg-primary/15 text-primary text-[10px] font-bold rounded-lg cursor-pointer transition-colors border border-primary/20 py-2"
                                >
                                  <MapPin size={11} />
                                  <span>지도에서 위치 보기 ({recommended[0]?.name} 등)</span>
                                </button>
                              </div>
                            </div>
                          );
                        })()}
                      </div>

                      {!isBot && (
                        <div className="w-7 h-7 rounded-full bg-surface-container-high text-primary border border-hairline flex items-center justify-center text-[10px] font-bold shrink-0">
                          <User size={12} />
                        </div>
                      )}
                    </div>
                  );
                })}

                {chatLoading && (
                  <div className="flex gap-2.5 justify-start animate-pulse">
                    <div className="w-7 h-7 rounded-full bg-primary text-white flex items-center justify-center text-[10px] font-bold shrink-0">
                      ...
                    </div>
                    <div className="p-3 bg-surface-container-low border border-hairline rounded-[18px] rounded-tl-none text-xs text-on-surface-variant italic font-semibold break-keep">
                      AI 빵비서가 맛있는 빵 정보를 정밀 분석하고 있습니다...
                    </div>
                  </div>
                )}

                <div ref={chatEndRef} />
              </div>

              {/* Input area */}
              <form onSubmit={handleSendMessage} className="p-3 border-t border-hairline bg-surface-container-low flex gap-2 shrink-0">
                <input
                  type="text"
                  value={userMessage}
                  onChange={e => setUserMessage(e.target.value)}
                  placeholder="AI 빵비서에게 어울리는 빵집을 무엇이든 질문하세요..."
                  className="grow bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-xl px-4 py-2.5 text-xs transition-colors"
                />
                <button
                  type="submit"
                  disabled={chatLoading || !userMessage.trim()}
                  className="p-2.5 bg-primary text-white rounded-xl hover:opacity-90 transition-all disabled:opacity-40 cursor-pointer active:scale-95 shrink-0"
                >
                  <Send size={14} />
                </button>
              </form>
            </div>
          ) : (
            /* AI Custom Course Designer (FEAT-10) */
            <div className="bg-white border border-hairline rounded-[24px] p-6 shadow-xs w-full flex flex-col justify-between min-h-[500px] h-[580px] overflow-y-auto">
              <div className="space-y-4">
                <div className="flex items-center gap-2">
                  <div className="w-7 h-7 rounded-lg bg-secondary-container text-secondary flex items-center justify-center">
                    <BrainCircuit size={16} />
                  </div>
                  <div>
                    <h3 className="text-xs font-bold text-on-surface">AI 빵지순례 코스 만들기</h3>
                    <p className="text-[9px] text-on-surface-variant font-bold uppercase tracking-wider">CUSTOM PATH COMPILER & SHORTEST ROUTE DESIGN</p>
                  </div>
                </div>

                <p className="text-xs text-on-surface-variant leading-relaxed break-keep font-medium">
                  스스로 가고 싶은 테마를 간단히 적어주시면, AI가 망원동 및 서울 주요 베이커리 좌표를 연산하여 최적의 동선, 도보 예상 시간, 이동 거리를 설계해 드립니다.
                </p>

                <form onSubmit={handleGenerateCourse} className="space-y-3">
                  <div>
                    <label className="block text-[9px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">희망하는 코스 테마 설명</label>
                    <textarea
                      required
                      rows={3}
                      value={customTheme}
                      onChange={e => setCustomTheme(e.target.value)}
                      placeholder="예: 주말 아침 가벼운 발걸음으로 바삭 촉촉한 소금빵 투어 돌기 또는 달콤쫀득한 휘낭시에 디저트 맛집 투어"
                      className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-xl p-3 text-xs transition-colors resize-none break-keep font-medium"
                    />
                  </div>

                  <button
                    type="submit"
                    disabled={courseLoading || !customTheme.trim()}
                    className="w-full bg-primary text-white font-mono font-bold text-xs py-2.5 rounded-lg transition-all hover:opacity-90 disabled:opacity-50 shadow-xs cursor-pointer active:scale-95"
                  >
                    {courseLoading ? "AI가 정밀 경로를 최적화 연산 중..." : "AI 최적 빵지순례 코스 만들기 시작"}
                  </button>
                </form>

                {courseError && (
                  <div className="mt-3 p-3 bg-red-50 border border-red-200 text-red-700 text-xs rounded-lg break-keep">
                    {courseError}
                  </div>
                )}
              </div>

              {/* Generated Course Result */}
              {generatedCourse && (
                <div className="mt-6 p-5 bg-white border border-hairline rounded-[20px] animate-fade-in relative shadow-md overflow-hidden shrink-0">
                  <div className="absolute top-0 left-0 right-0 h-1 ribbon-gradient"></div>

                  {/* Close Button on Top Right */}
                  <button
                    type="button"
                    onClick={() => {
                      setGeneratedCourse(null);
                      setCustomTheme("");
                    }}
                    className="absolute top-3.5 right-3.5 p-1 text-on-surface-variant hover:text-red-500 hover:bg-surface-container-low rounded-full transition-colors cursor-pointer"
                    title="경로 창 닫기"
                  >
                    <X size={15} />
                  </button>

                  <div className="flex justify-between items-start gap-1 pr-6">
                    <span className="text-[9px] font-mono font-bold text-on-secondary-container bg-secondary-container px-2 py-0.5 rounded-full uppercase tracking-wider">
                      {generatedCourse.theme}
                    </span>
                    <span className="text-[10px] text-on-surface-variant font-bold flex items-center gap-1 font-mono">
                      <Clock size={12} />
                      <span>도보 {generatedCourse.totalDuration}분 · {generatedCourse.totalDistance}km</span>
                    </span>
                  </div>
                  <h4 className="text-xs font-bold text-on-surface mt-2.5 break-keep">{generatedCourse.title}</h4>
                  <p className="text-[11px] text-on-surface-variant mt-1.5 leading-relaxed break-keep font-medium">{generatedCourse.description}</p>

                  {/* Visited sequence */}
                  <div className="mt-3.5 space-y-3.5 border-l border-dashed border-hairline pl-3.5 ml-2">
                    {generatedCourse.bakeryIds.map((bid, index) => {
                      const bObj = bakeries.find(b => b.id === bid);
                      if (!bObj) return null;
                      return (
                        <div key={bid} className="relative flex items-center justify-between text-xs text-on-surface font-bold">
                          {/* step marker */}
                          <span className="absolute -left-[23px] w-4.5 h-4.5 rounded-full bg-primary text-white text-[9px] font-bold flex items-center justify-center font-mono">
                            {index + 1}
                          </span>
                          <span className="break-keep">{bObj.name}</span>
                          <span className="text-[9px] text-on-surface-variant bg-surface-container-low px-1.5 py-0.5 rounded-sm font-bold">{bObj.categories.join(", ")}</span>
                        </div>
                      );
                    })}
                  </div>

                  {(() => {
                    const isCourseSaved = user?.customLists?.some(list => list.title === generatedCourse.title);
                    return (
                      <div className="mt-4 flex gap-2 pt-2 border-t border-hairline">
                        <button
                          type="button"
                          onClick={() => {
                            if (generatedCourse && onSelectCourseOnMap) {
                              onSelectCourseOnMap(generatedCourse);
                            }
                          }}
                          className="w-1/3 border border-hairline text-on-surface hover:text-primary hover:border-primary text-[11px] font-bold py-2 rounded-lg hover:bg-primary/5 cursor-pointer transition-all"
                        >
                          상세보기
                        </button>
                        <button
                          type="button"
                          onClick={handleApplyCourse}
                          disabled={!!isCourseSaved}
                          className={`w-2/3 text-[11px] font-bold py-2 rounded-lg flex items-center justify-center gap-1 shadow-xs transition-all ${isCourseSaved
                            ? "bg-secondary-fixed text-secondary border border-secondary/20 cursor-default"
                            : "bg-secondary text-white hover:opacity-90 cursor-pointer active:scale-95"
                            }`}
                        >
                          <Compass size={12} className={isCourseSaved ? "fill-secondary/20" : ""} />
                          <span>{isCourseSaved ? "컬렉션 등록 완료" : "내 빵지순례 노선 등록"}</span>
                        </button>
                      </div>
                    );
                  })()}
                </div>
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}

import React, { useState, useEffect } from "react";
import { 
  MessageSquare, 
  Heart, 
  MessageCircle, 
  Plus, 
  Trash2, 
  Clock, 
  Users, 
  Filter, 
  ChevronDown, 
  ChevronUp, 
  Send 
} from "lucide-react";
import { Post, Comment, UserProfile } from "../types";

interface CommunityTabProps {
  user: UserProfile | null;
  onOpenAuth: () => void;
}

export default function CommunityTab({ user, onOpenAuth }: CommunityTabProps) {
  const [posts, setPosts] = useState<Post[]>([]);
  const [activeCategory, setActiveCategory] = useState<"전체" | "빵수다" | "빵메이트">("전체");
  const [loading, setLoading] = useState(false);

  // New Post form states
  const [showWriteForm, setShowWriteForm] = useState(false);
  const [newPostCategory, setNewPostCategory] = useState<"빵수다" | "빵메이트">("빵수다");
  const [newTitle, setNewTitle] = useState("");
  const [newContent, setNewContent] = useState("");
  const [writeLoading, setWriteLoading] = useState(false);

  // Active expanded comments tracker (postId -> boolean)
  const [expandedComments, setExpandedComments] = useState<{ [postId: string]: boolean }>({});
  // Comment inputs tracker (postId -> text)
  const [commentTexts, setCommentTexts] = useState<{ [postId: string]: string }>({});

  // Fetch posts on mount
  useEffect(() => {
    fetchPosts();
  }, []);

  const fetchPosts = async () => {
    setLoading(true);
    try {
      const response = await fetch("/api/posts");
      const data = await response.json();
      if (response.ok) {
        setPosts(data);
      }
    } catch (err) {
      console.error("Error fetching posts:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleCreatePost = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!user) {
      onOpenAuth();
      return;
    }
    if (!newTitle.trim() || !newContent.trim()) return;

    setWriteLoading(true);
    try {
      const response = await fetch("/api/posts", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          category: newPostCategory,
          title: newTitle,
          content: newContent,
          authorId: user.uid,
          authorNickname: user.nickname
        })
      });

      const data = await response.json();
      if (response.ok) {
        setPosts(prev => [data, ...prev]);
        setNewTitle("");
        setNewContent("");
        setShowWriteForm(false);
      }
    } catch (err) {
      console.error(err);
    } finally {
      setWriteLoading(false);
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
        setPosts(prev => prev.filter(p => p.id !== postId));
      }
    } catch (err) {
      console.error(err);
    }
  };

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
        setPosts(prev => prev.map(p => p.id === postId ? { ...p, likes: data.likes } : p));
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
        setPosts(prev => prev.map(p => {
          if (p.id === postId) {
            return { ...p, comments: [...p.comments, data] };
          }
          return p;
        }));
        setCommentTexts(prev => ({ ...prev, [postId]: "" }));
        // Ensure expanded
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

  // Filter posts
  const filteredPosts = posts.filter(post => {
    if (activeCategory === "전체") return true;
    return post.category === activeCategory;
  });

  // Relative time helper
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

  return (
    <div className="max-w-3xl mx-auto space-y-6">
      
      {/* Community Header & Action */}
      <div className="flex flex-col sm:flex-row items-center justify-between gap-4 bg-white border border-hairline rounded-2xl p-4 shadow-xs">
        <div className="flex items-center gap-3">
          <div className="w-10 h-10 rounded-full bg-primary text-white flex items-center justify-center shadow-xs">
            <MessageSquare size={18} />
          </div>
          <div className="break-keep">
            <h2 className="font-sans font-bold text-sm text-on-surface">동네 빵수다 & 빵메이트 구인</h2>
            <p className="text-[10px] text-on-surface-variant font-bold uppercase tracking-wider">MANGWON BREAD TALK & MEETUPS</p>
          </div>
        </div>

        <button
          onClick={() => {
            if (!user) {
              onOpenAuth();
            } else {
              setShowWriteForm(!showWriteForm);
            }
          }}
          className="bg-primary text-white font-bold text-xs px-4 py-2.5 rounded-lg hover:opacity-95 transition-all flex items-center gap-1.5 shadow-xs cursor-pointer active:scale-95"
        >
          <Plus size={14} />
          <span>새 글 작성하기</span>
        </button>
      </div>

      {/* Writing form (FEAT-12) */}
      {showWriteForm && user && (
        <form onSubmit={handleCreatePost} className="bg-white border border-hairline rounded-[24px] p-5 space-y-4 shadow-md animate-slide-up">
          <div className="flex items-center justify-between border-b border-hairline pb-3">
            <h3 className="text-xs font-bold text-on-surface">새로운 게시글 등록</h3>
            <div className="flex gap-1 bg-white p-1 rounded-lg border border-hairline">
              <button
                type="button"
                onClick={() => setNewPostCategory("빵수다")}
                className={`text-[10px] font-bold px-3 py-1 rounded-md transition-colors ${
                  newPostCategory === "빵수다" ? "bg-primary text-white" : "text-on-surface-variant hover:text-primary"
                }`}
              >
                빵수다
              </button>
              <button
                type="button"
                onClick={() => setNewPostCategory("빵메이트")}
                className={`text-[10px] font-bold px-3 py-1 rounded-md transition-colors ${
                  newPostCategory === "빵메이트" ? "bg-primary text-white" : "text-on-surface-variant hover:text-primary"
                }`}
              >
                빵메이트 🤝
              </button>
            </div>
          </div>

          <div className="space-y-3">
            <div>
              <label className="block text-[9px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">글 제목</label>
              <input
                type="text"
                required
                value={newTitle}
                onChange={e => setNewTitle(e.target.value)}
                placeholder="제목을 명확하게 입력해 주세요"
                className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg p-2.5 text-xs transition-colors font-bold"
              />
            </div>

            <div>
              <label className="block text-[9px] font-mono font-bold text-on-surface-variant mb-1.5 uppercase tracking-wider">글 본문 내용</label>
              <textarea
                required
                rows={5}
                value={newContent}
                onChange={e => setNewContent(e.target.value)}
                placeholder={
                  newPostCategory === "빵수다" 
                    ? "오늘 방문한 빵집 후기나, 궁금한 빵 소식을 동네 주민들과 공유해 보세요!"
                    : "일시, 방문하고 싶은 코스, 나이대, 동행 요건 등을 매력적으로 적어보세요."
                }
                className="w-full bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg p-3 text-xs transition-colors resize-none font-medium"
              />
            </div>
          </div>

          <div className="flex justify-end gap-2 pt-2 border-t border-hairline">
            <button
              type="button"
              onClick={() => setShowWriteForm(false)}
              className="px-4 py-2 border border-hairline text-on-surface rounded-lg text-xs font-bold hover:bg-surface-container-low cursor-pointer"
            >
              작성 취소
            </button>
            <button
              type="submit"
              disabled={writeLoading || !newTitle.trim() || !newContent.trim()}
              className="px-5 py-2 bg-primary text-white rounded-lg text-xs font-bold hover:opacity-90 transition-all disabled:opacity-50 cursor-pointer active:scale-95"
            >
              {writeLoading ? "등록 중..." : "게시글 발행하기"}
            </button>
          </div>
        </form>
      )}

      {/* Category Filter Pills */}
      <div className="flex gap-2 border-b border-hairline pb-2">
        {(["전체", "빵수다", "빵메이트"] as const).map(cat => {
          const active = activeCategory === cat;
          return (
            <button
              key={cat}
              onClick={() => setActiveCategory(cat)}
              className={`text-xs font-bold px-4 py-2 rounded-lg transition-colors border cursor-pointer ${
                active 
                  ? "bg-primary text-white border-primary" 
                  : "bg-white text-on-surface-variant border-hairline hover:bg-surface-container-low"
              }`}
            >
              {cat}
            </button>
          );
        })}
      </div>

      {/* Posts Feed */}
      {loading ? (
        <div className="text-center py-12 text-xs text-on-surface-variant italic font-bold">
          동네 빵순이들의 대화 피드를 불러오고 있습니다...
        </div>
      ) : filteredPosts.length === 0 ? (
        <div className="text-center py-12 text-xs text-on-surface-variant border border-dashed border-hairline rounded-2xl bg-white font-bold break-keep">
          아직 작성된 대화 글이 없습니다. 첫 수다의 주인공이 되어 보세요! 🍞✨
        </div>
      ) : (
        <div className="space-y-4">
          {filteredPosts.map(post => {
            const isLiked = user && post.likes.includes(user.uid);
            const isAuthor = user && post.authorId === user.uid;
            const isCommentsOpen = expandedComments[post.id];

            return (
              <div key={post.id} className="bg-white border border-hairline rounded-2xl overflow-hidden shadow-xs">
                {/* Post Header */}
                <div className="p-4 flex justify-between items-start">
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
                      {post.authorId === "user-123" && (
                        <span className="text-[8px] font-bold text-primary bg-primary-fixed px-1 py-0.5 rounded-sm">단골손님</span>
                      )}
                    </div>
                    <h3 className="font-sans font-bold text-xs text-on-surface mt-2.5 break-keep">{post.title}</h3>
                  </div>

                  <div className="flex items-center gap-2 text-on-surface-variant text-[10px] font-bold">
                    <Clock size={12} />
                    <span>{formatTime(post.createdAt)}</span>
                    
                    {isAuthor && (
                      <button 
                        onClick={() => handleDeletePost(post.id)}
                        className="p-1 hover:bg-red-50 hover:text-red-600 rounded-md transition-colors ml-1.5 cursor-pointer"
                        title="글 삭제"
                      >
                        <Trash2 size={13} />
                      </button>
                    )}
                  </div>
                </div>

                {/* Post Content */}
                <div className="px-4 pb-4 text-xs text-on-surface leading-relaxed whitespace-pre-wrap break-keep font-medium">
                  {post.content}
                </div>

                {/* Post Actions */}
                <div className="px-4 py-2.5 bg-surface-container-low border-t border-hairline flex items-center justify-between text-xs font-bold text-on-surface-variant">
                  <div className="flex gap-4">
                    <button 
                      onClick={() => handleLikePost(post.id)}
                      className={`flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer ${isLiked ? "text-primary font-bold" : ""}`}
                    >
                      <Heart size={14} fill={isLiked ? "#fc4c02" : "none"} className={isLiked ? "text-primary border-none" : ""} />
                      <span>{post.likes.length}</span>
                    </button>

                    <button 
                      onClick={() => toggleComments(post.id)}
                      className="flex items-center gap-1.5 hover:text-primary transition-colors cursor-pointer"
                    >
                      <MessageCircle size={14} />
                      <span>{post.comments.length}</span>
                    </button>
                  </div>

                  <button 
                    onClick={() => toggleComments(post.id)}
                    className="hover:text-primary text-[11px] flex items-center gap-0.5 cursor-pointer font-bold"
                  >
                    <span>댓글 {isCommentsOpen ? "접기" : "보기"}</span>
                    {isCommentsOpen ? <ChevronUp size={12} /> : <ChevronDown size={12} />}
                  </button>
                </div>

                {/* Expanded Comments Section (FEAT-12) */}
                {isCommentsOpen && (
                  <div className="bg-surface-container-low border-t border-hairline p-4 space-y-3">
                    {post.comments.length > 0 && (
                      <div className="space-y-2.5">
                        {post.comments.map(comment => (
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
                        placeholder={user ? "따뜻한 댓글을 남겨 동네 단골들과 소통해 보세요..." : "로그인 후 댓글 작성이 가능합니다."}
                        disabled={!user}
                        className="grow bg-white text-on-surface border border-hairline focus:border-primary focus:ring-1 focus:ring-primary focus:outline-hidden rounded-lg px-3 py-2 text-xs transition-colors font-medium"
                      />
                      <button
                        type="submit"
                        disabled={!user || !(commentTexts[post.id] || "").trim()}
                        className="p-2.5 bg-primary text-white rounded-lg hover:opacity-90 transition-all disabled:opacity-40 cursor-pointer active:scale-95"
                      >
                        <Send size={12} />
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
  );
}

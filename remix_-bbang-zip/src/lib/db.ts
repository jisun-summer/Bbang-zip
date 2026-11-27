import type { User } from "@supabase/supabase-js";
import { supabase } from "./supabase";
import { Comment, CustomList, Post, UserProfile } from "../types";

// Guests get a client-generated uid ("guest-...") and never touch the database.
export const isGuestUid = (uid: string) => uid.startsWith("guest-");

// ------------------------------------------------------------
// Profile & bookmarks
// ------------------------------------------------------------
export async function fetchProfile(userId: string): Promise<UserProfile | null> {
  const [{ data: profile, error }, { data: bookmarks }] = await Promise.all([
    supabase.from("profiles").select("*").eq("id", userId).maybeSingle(),
    supabase.from("bookmarks").select("bakery_id").eq("user_id", userId),
  ]);
  if (error) throw error;
  if (!profile) return null;

  return {
    uid: profile.id,
    nickname: profile.nickname,
    email: profile.email ?? "",
    preferredBread: profile.preferred_bread ?? [],
    customLists: (profile.custom_lists ?? []) as CustomList[],
    profileImage: profile.profile_image ?? undefined,
    savedBakeries: (bookmarks ?? []).map((b) => b.bakery_id),
  };
}

// Fallback for accounts created before the signup trigger existed
export async function createProfile(user: User) {
  const meta = user.user_metadata ?? {};
  const { error } = await supabase.from("profiles").upsert({
    id: user.id,
    nickname: meta.nickname || meta.full_name || user.email?.split("@")[0] || "단골손님",
    email: user.email,
    preferred_bread: Array.isArray(meta.preferredBread) ? meta.preferredBread : [],
  });
  if (error) throw error;
}

export async function updateProfile(
  userId: string,
  fields: Partial<Pick<UserProfile, "nickname" | "preferredBread" | "customLists" | "profileImage">>
) {
  const row: Record<string, unknown> = { updated_at: new Date().toISOString() };
  if (fields.nickname !== undefined) row.nickname = fields.nickname;
  if (fields.preferredBread !== undefined) row.preferred_bread = fields.preferredBread;
  if (fields.customLists !== undefined) row.custom_lists = fields.customLists;
  if (fields.profileImage !== undefined) row.profile_image = fields.profileImage;

  const { error } = await supabase.from("profiles").update(row).eq("id", userId);
  if (error) throw error;
}

export async function setBookmark(userId: string, bakeryId: string, saved: boolean) {
  const { error } = saved
    ? await supabase.from("bookmarks").upsert({ user_id: userId, bakery_id: bakeryId })
    : await supabase.from("bookmarks").delete().eq("user_id", userId).eq("bakery_id", bakeryId);
  if (error) throw error;
}

export async function deleteMyAccount() {
  const { error } = await supabase.rpc("delete_my_account");
  if (error) throw error;
  await supabase.auth.signOut();
}

// ------------------------------------------------------------
// Ratings & aggregate stats
// ------------------------------------------------------------
export type BakeryStats = { ratingSum: number; ratingCount: number; saveCount: number };

export async function fetchBakeryStats(): Promise<Record<string, BakeryStats>> {
  const { data, error } = await supabase.rpc("bakery_stats");
  if (error) throw error;
  const map: Record<string, BakeryStats> = {};
  for (const row of data ?? []) {
    map[row.bakery_id] = {
      ratingSum: Number(row.rating_sum),
      ratingCount: Number(row.rating_count),
      saveCount: Number(row.save_count),
    };
  }
  return map;
}

export async function fetchMyRating(userId: string, bakeryId: string): Promise<number> {
  const { data, error } = await supabase
    .from("ratings")
    .select("rating")
    .eq("user_id", userId)
    .eq("bakery_id", bakeryId)
    .maybeSingle();
  if (error) throw error;
  return data?.rating ?? 0;
}

export async function upsertRating(userId: string, bakeryId: string, rating: number) {
  const { error } = await supabase.from("ratings").upsert({
    user_id: userId,
    bakery_id: bakeryId,
    rating,
    updated_at: new Date().toISOString(),
  });
  if (error) throw error;
}

// ------------------------------------------------------------
// AI chat / course history
// ------------------------------------------------------------
export async function listChatSessions() {
  const { data, error } = await supabase
    .from("chat_sessions")
    .select("id, title, messages, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((s) => ({
    id: s.id,
    title: s.title,
    messages: s.messages,
    createdAt: s.created_at,
    updatedAt: s.updated_at,
  }));
}

export async function saveChatSession(session: { id: string; title: string; messages: unknown[] }) {
  const { error } = await supabase
    .from("chat_sessions")
    .upsert({ ...session, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function deleteChatSession(id: string) {
  const { error } = await supabase.from("chat_sessions").delete().eq("id", id);
  if (error) throw error;
}

export async function listCourseSessions() {
  const { data, error } = await supabase
    .from("course_sessions")
    .select("id, theme, course, created_at, updated_at")
    .order("updated_at", { ascending: false });
  if (error) throw error;
  return (data ?? []).map((s) => ({
    id: s.id,
    theme: s.theme,
    course: s.course,
    createdAt: s.created_at,
    updatedAt: s.updated_at,
  }));
}

export async function saveCourseSession(session: { id: string; theme: string; course: unknown }) {
  const { error } = await supabase
    .from("course_sessions")
    .upsert({ ...session, updated_at: new Date().toISOString() });
  if (error) throw error;
}

export async function deleteCourseSession(id: string) {
  const { error } = await supabase.from("course_sessions").delete().eq("id", id);
  if (error) throw error;
}

// ------------------------------------------------------------
// Community
// ------------------------------------------------------------
export async function listPosts(): Promise<Post[]> {
  const { data, error } = await supabase
    .from("posts")
    .select("*, post_likes(user_id), comments(*)")
    .order("created_at", { ascending: false })
    .order("created_at", { referencedTable: "comments", ascending: true });
  if (error) throw error;

  return (data ?? []).map((p) => ({
    id: p.id,
    category: p.category,
    title: p.title,
    content: p.content,
    authorId: p.author_id,
    authorNickname: p.author_nickname,
    createdAt: p.created_at,
    likes: (p.post_likes ?? []).map((l: { user_id: string }) => l.user_id),
    comments: (p.comments ?? []).map(
      (c: any): Comment => ({
        id: c.id,
        postId: c.post_id,
        authorId: c.author_id,
        authorNickname: c.author_nickname,
        content: c.content,
        createdAt: c.created_at,
      })
    ),
  }));
}

export async function createPost(post: {
  category: Post["category"];
  title: string;
  content: string;
  authorNickname: string;
}) {
  const { error } = await supabase.from("posts").insert({
    category: post.category,
    title: post.title,
    content: post.content,
    author_nickname: post.authorNickname,
  });
  if (error) throw error;
}

export async function deletePost(postId: string) {
  const { error } = await supabase.from("posts").delete().eq("id", postId);
  if (error) throw error;
}

export async function setPostLike(postId: string, userId: string, liked: boolean) {
  const { error } = liked
    ? await supabase.from("post_likes").upsert({ post_id: postId, user_id: userId })
    : await supabase.from("post_likes").delete().eq("post_id", postId).eq("user_id", userId);
  if (error) throw error;
}

export async function addComment(postId: string, content: string, authorNickname: string) {
  const { error } = await supabase
    .from("comments")
    .insert({ post_id: postId, content, author_nickname: authorNickname });
  if (error) throw error;
}

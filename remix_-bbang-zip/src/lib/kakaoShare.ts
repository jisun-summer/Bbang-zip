const KAKAO_APP_KEY = import.meta.env.VITE_KAKAO_JS_KEY;

export function initKakao() {
  if (typeof window !== "undefined") {
    const Kakao = (window as any).Kakao;
    if (Kakao) {
      if (!Kakao.isInitialized() && KAKAO_APP_KEY) {
        try {
          Kakao.init(KAKAO_APP_KEY);
        } catch (err) {
          console.warn("Kakao initialization failed:", err);
        }
      }
      return Kakao;
    }
  }
  return null;
}

export async function shareCourseToKakao(params: {
  id: string;
  title: string;
  description: string;
  bakeryNames: string[];
}): Promise<boolean | "copied"> {
  const Kakao = initKakao();
  const shareUrl = `${window.location.origin}?course=${encodeURIComponent(params.id)}`;
  const routeStr = params.bakeryNames.join(" ➔ ");

  if (Kakao && Kakao.Share) {
    try {
      Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: `[Bbang Zip 추천] ${params.title}`,
          description: `📍 순례 동선: ${routeStr}\n\n${params.description || ""}`,
          imageUrl: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
          link: {
            mobileWebUrl: shareUrl,
            webUrl: shareUrl,
          },
        },
        buttons: [
          {
            title: "코스 보기",
            link: {
              mobileWebUrl: shareUrl,
              webUrl: shareUrl,
            },
          },
        ],
      });
      return true;
    } catch (err) {
      console.error("Kakao share default failed:", err);
    }
  }

  // Fallback to Web Share API or Clipboard copy
  return handleFallbackShare({
    title: `[Bbang Zip 추천] ${params.title}`,
    text: `[Bbang Zip 추천] ${params.title}\n\n📍 순례 동선: ${routeStr}\n\n${params.description || ""}\n\n지금 빵집지도에서 코스를 확인해 보세요!`,
    url: shareUrl,
  });
}

export async function shareBakeryToKakao(params: {
  id: string;
  name: string;
  description: string;
  image: string;
  categories: string[];
  rating: number;
}): Promise<boolean | "copied"> {
  const Kakao = initKakao();
  const shareUrl = `${window.location.origin}?bakery=${encodeURIComponent(params.id)}`;
  const catsStr = params.categories.map((c) => `#${c}`).join(" ");

  if (Kakao && Kakao.Share) {
    try {
      Kakao.Share.sendDefault({
        objectType: "feed",
        content: {
          title: `[Bbang Zip 추천] ${params.name}`,
          description: `⭐ 평점: ${params.rating.toFixed(1)}\n🏷️ 카테고리: ${catsStr}\n\n${params.description}`,
          imageUrl: params.image || "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
          link: {
            mobileWebUrl: shareUrl,
            webUrl: shareUrl,
          },
        },
        buttons: [
          {
            title: "빵집 상세 정보",
            link: {
              mobileWebUrl: shareUrl,
              webUrl: shareUrl,
            },
          },
        ],
      });
      return true;
    } catch (err) {
      console.error("Kakao share default failed:", err);
    }
  }

  // Fallback
  return handleFallbackShare({
    title: `[Bbang Zip 추천] ${params.name}`,
    text: `🥐 상호명: ${params.name}\n⭐ 평점: ${params.rating.toFixed(1)}\n🏷️ 카테고리: ${catsStr}\n\n${params.description}\n\n지금 빵집지도에서 확인해 보세요!`,
    url: shareUrl,
  });
}

export async function copyToClipboard(text: string): Promise<boolean> {
  // Try navigator.clipboard.writeText
  if (typeof navigator !== "undefined" && navigator.clipboard && navigator.clipboard.writeText) {
    try {
      await navigator.clipboard.writeText(text);
      return true;
    } catch (err) {
      console.warn("navigator.clipboard.writeText failed, trying document.execCommand fallback:", err);
    }
  }

  // Fallback to legacy document.execCommand("copy")
  if (typeof document !== "undefined") {
    try {
      const textArea = document.createElement("textarea");
      textArea.value = text;
      // Position out of sight
      textArea.style.position = "fixed";
      textArea.style.top = "0";
      textArea.style.left = "0";
      textArea.style.width = "2em";
      textArea.style.height = "2em";
      textArea.style.padding = "0";
      textArea.style.border = "none";
      textArea.style.outline = "none";
      textArea.style.boxShadow = "none";
      textArea.style.background = "transparent";
      
      document.body.appendChild(textArea);
      textArea.focus();
      textArea.select();
      
      const successful = document.execCommand("copy");
      document.body.removeChild(textArea);
      
      if (successful) {
        return true;
      }
    } catch (err) {
      console.error("execCommand fallback failed:", err);
    }
  }

  return false;
}

async function handleFallbackShare(params: { title: string; text: string; url: string }) {
  if (typeof navigator !== "undefined" && navigator.share) {
    try {
      await navigator.share({
        title: params.title,
        text: params.text,
      });
      return true;
    } catch (err) {
      console.log("Web Share API cancelled or failed:", err);
    }
  }

  // Fallback to Clipboard copy
  const fullText = `${params.title}\n\n${params.text}`;
  const copied = await copyToClipboard(fullText);
  return copied ? "copied" : false;
}

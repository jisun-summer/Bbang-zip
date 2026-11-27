import React, { useEffect, useRef, useState } from "react";
import { X, Download, Copy, Check, Share2, Sparkles } from "lucide-react";
import { shareCourseToKakao, copyToClipboard } from "../lib/kakaoShare";

interface BreadcrumbShareModalProps {
  isOpen: boolean;
  onClose: () => void;
  title: string;
  description: string;
  bakeryNames: string[];
  courseIdOrListId: string;
  themeEmoji?: string;
}

export const BreadcrumbShareModal: React.FC<BreadcrumbShareModalProps> = ({
  isOpen,
  onClose,
  title,
  description,
  bakeryNames,
  courseIdOrListId,
  themeEmoji = "🍞"
}) => {
  const canvasRef = useRef<HTMLCanvasElement | null>( null);
  const [imgUrl, setImgUrl] = useState<string>("");
  const [copied, setCopied] = useState<boolean>(false);
  const [errorMsg, setErrorMsg] = useState<string>("");

  useEffect(() => {
    if (!isOpen) return;

    // Generate canvas-based breadcrumb image
    const canvas = document.createElement("canvas");
    canvas.width = 600;
    canvas.height = 420;
    const ctx = canvas.getContext("2d");

    if (!ctx) {
      setErrorMsg("이미지를 생성할 수 없습니다.");
      return;
    }

    // 1. Draw warm bakery-style background with border
    const gradient = ctx.createLinearGradient(0, 0, 0, 420);
    gradient.addColorStop(0, "#FCF8F2"); // Warm creamy beige
    gradient.addColorStop(1, "#F3E9DC"); // Slightly deeper warm beige
    ctx.fillStyle = gradient;
    ctx.fillRect(0, 0, 600, 420);

    // Inner dotted border
    ctx.strokeStyle = "#DDB892";
    ctx.lineWidth = 3;
    ctx.setLineDash([8, 6]);
    ctx.strokeRect(15, 15, 570, 390);
    ctx.setLineDash([]); // Reset line dash

    // 2. Draw Header
    ctx.fillStyle = "#7F5539";
    ctx.font = "bold 13px 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
    ctx.fillText("🥐 Remix 빵집지도 · 빵지순례 코스", 35, 45);

    // Header Separator line
    ctx.strokeStyle = "#E6CCB2";
    ctx.lineWidth = 1.5;
    ctx.beginPath();
    ctx.moveTo(35, 55);
    ctx.lineTo(565, 55);
    ctx.stroke();

    // 3. Draw Title (with Emoji)
    ctx.fillStyle = "#5C3D2E";
    ctx.font = "bold 24px 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
    // Title can be long, so truncate if necessary
    const displayTitle = title.length > 20 ? title.substring(0, 18) + "..." : title;
    ctx.fillText(`${themeEmoji} ${displayTitle}`, 35, 95);

    // Description text wrapping
    ctx.fillStyle = "#7F5539";
    ctx.font = "medium 13px 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
    
    const descText = description || "소중한 베이커리 명소들을 한눈에 담은 탐방 리스트";
    // Wrap description lines if too long
    const wrapText = (text: string, maxWidth: number) => {
      const words = text.split(" ");
      const lines = [];
      let currentLine = words[0] || "";

      for (let i = 1; i < words.length; i++) {
        const word = words[i];
        const width = ctx.measureText(currentLine + " " + word).width;
        if (width < maxWidth) {
          currentLine += " " + word;
        } else {
          lines.push(currentLine);
          currentLine = word;
        }
      }
      lines.push(currentLine);
      return lines;
    };

    const descLines = wrapText(descText, 520);
    let currentY = 125;
    descLines.slice(0, 2).forEach((line) => {
      ctx.fillText(line, 35, currentY);
      currentY += 18;
    });

    // 4. Draw Breadcrumbs Area
    ctx.fillStyle = "#E6CCB2";
    ctx.beginPath();
    ctx.roundRect(35, 175, 530, 160, 16);
    ctx.fill();
    ctx.strokeStyle = "#B08968";
    ctx.lineWidth = 1;
    ctx.stroke();

    // Title inside breadcrumb area
    ctx.fillStyle = "#5C3D2E";
    ctx.font = "bold 11px 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
    ctx.fillText("📍 코스 순례 동선", 50, 200);

    // Draw connected breadcrumb circles & bakery names
    const count = bakeryNames.length;
    if (count === 0) {
      ctx.fillStyle = "#7F5539";
      ctx.font = "italic 12px sans-serif";
      ctx.fillText("등록된 빵집이 없습니다.", 55, 250);
    } else {
      // We dynamically calculate node positions based on the number of bakeries
      const startX = 65;
      const endX = 535;
      const spacingX = count > 1 ? (endX - startX) / (count - 1) : 0;
      const centerY = 250;

      // Draw connection line
      if (count > 1) {
        ctx.strokeStyle = "#9C6644";
        ctx.lineWidth = 3;
        ctx.beginPath();
        ctx.moveTo(startX, centerY);
        ctx.lineTo(endX, centerY);
        ctx.stroke();
      }

      bakeryNames.forEach((name, idx) => {
        const cx = count > 1 ? startX + idx * spacingX : (startX + endX) / 2;
        
        // Node circle outer
        ctx.fillStyle = "#9C6644";
        ctx.beginPath();
        ctx.arc(cx, centerY, 9, 0, Math.PI * 2);
        ctx.fill();

        // Node circle inner
        ctx.fillStyle = "#FFF";
        ctx.beginPath();
        ctx.arc(cx, centerY, 5, 0, Math.PI * 2);
        ctx.fill();

        // Step number label above node
        ctx.fillStyle = "#5C3D2E";
        ctx.font = "bold 10px monospace";
        ctx.textAlign = "center";
        ctx.fillText(`${idx + 1}`, cx, centerY - 14);

        // Bakery name below node (Rotated or wrapped if tight, but let's draw centered and truncate)
        ctx.fillStyle = "#5C3D2E";
        ctx.font = "bold 11px 'Malgun Gothic', 'Apple SD Gothic Neo', sans-serif";
        const displayName = name.length > 7 ? name.substring(0, 6) + ".." : name;
        ctx.fillText(displayName, cx, centerY + 24);

        // Category/subtext if fits
        ctx.fillStyle = "#7F5539";
        ctx.font = "medium 8px sans-serif";
        ctx.fillText("🥯", cx, centerY + 36);
      });
      
      // Reset text align for later drawings
      ctx.textAlign = "left";
    }

    // 5. Draw Footer (Watermark & QR-like invite)
    ctx.fillStyle = "#7F5539";
    ctx.font = "medium 10px sans-serif";
    ctx.fillText("remix-bbangzip.web.app", 35, 385);

    ctx.textAlign = "right";
    ctx.fillText("매일 갓 구운 행복을 지도로 만나보세요 ✨", 565, 385);
    ctx.textAlign = "left";

    // Convert canvas to base64 image URL
    try {
      const dataUrl = canvas.toDataURL("image/png");
      setImgUrl(dataUrl);
    } catch (err) {
      console.error("Canvas toDataURL failed:", err);
      setErrorMsg("이미지 생성 도중 보안 오류가 발생했습니다.");
    }
  }, [isOpen, title, description, bakeryNames, themeEmoji]);

  if (!isOpen) return null;

  // Social media text copy helper
  const handleCopyText = async () => {
    const shareUrl = `${window.location.origin}?course=${courseIdOrListId}`;
    const routeFlow = bakeryNames.join(" ➔ ");
    
    const text = `✨ [Remix 빵집지도] 제가 추천하는 빵지순례 코스를 소개합니다!

🥖 테마 코스: ${title}
🌾 "${description || '맛있는 빵들이 가득한 명소'}"

📍 순례 동선:
${routeFlow}

지금 빵집지도에서 코스를 직접 확인하고 찜해두세요!
🔗 ${shareUrl}`;

    const successful = await copyToClipboard(text);
    if (successful) {
      setCopied(true);
      setTimeout(() => setCopied(false), 2000);
    } else {
      console.error("Failed to copy text with robust fallback.");
    }
  };

  const handleDownload = () => {
    if (!imgUrl) return;
    const a = document.createElement("a");
    a.href = imgUrl;
    // Replace non-ascii or spaces for filename safety
    const safeTitle = title.replace(/[^a-zA-Z0-9가-힣]/g, "_");
    a.download = `remix_bbangzip_${safeTitle}_course.png`;
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
  };

  const [kakaoShared, setKakaoShared] = useState<boolean>(false);
  const [kakaoCopied, setKakaoCopied] = useState<boolean>(false);

  const handleKakaoShare = async () => {
    const res = await shareCourseToKakao({
      id: courseIdOrListId,
      title,
      description,
      bakeryNames,
    });
    if (res === "copied") {
      setKakaoCopied(true);
      setTimeout(() => setKakaoCopied(false), 2000);
    } else if (res) {
      setKakaoShared(true);
      setTimeout(() => setKakaoShared(false), 2000);
    }
  };

  return (
    <div id="breadcrumb-share-modal" className="fixed inset-0 bg-black/60 backdrop-blur-xs flex items-center justify-center p-4 z-[9999] animate-fade-in">
      <div className="bg-white border border-hairline w-full max-w-lg rounded-[28px] overflow-hidden shadow-2xl flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-4 px-5 border-b border-hairline flex items-center justify-between bg-surface-container-low">
          <div className="flex items-center gap-2">
            <Sparkles className="text-secondary" size={16} />
            <h3 className="font-sans font-bold text-sm text-on-surface">빵지순례 코스 이미지 공유</h3>
          </div>
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-surface-container-high rounded-full transition-colors cursor-pointer text-on-surface-variant"
          >
            <X size={16} />
          </button>
        </div>

        {/* Content */}
        <div className="p-5 overflow-y-auto space-y-4 flex-1 flex flex-col items-center">
          <p className="text-[11px] text-on-surface-variant text-center font-medium leading-relaxed max-w-sm">
            소셜 미디어나 친구에게 공유하기 좋게 이쁜 브레드크럼(동선) 카드 이미지가 생성되었습니다. 길게 누르거나 버튼을 눌러 다운로드하세요!
          </p>

          {/* Generated Image Preview Container */}
          <div className="w-full aspect-[600/420] border border-hairline rounded-2xl overflow-hidden bg-surface-container-low shadow-sm flex items-center justify-center relative">
            {imgUrl ? (
              <img 
                src={imgUrl} 
                alt="Generated Breadcrumb Share Card" 
                className="w-full h-full object-contain select-none"
                referrerPolicy="no-referrer"
              />
            ) : (
              <div className="flex flex-col items-center gap-2 py-10">
                <div className="w-8 h-8 border-3 border-primary border-t-transparent rounded-full animate-spin" />
                <span className="text-[10px] text-on-surface-variant font-bold">이미지 생성 중...</span>
              </div>
            )}
            
            {errorMsg && (
              <div className="absolute inset-0 bg-red-50/95 flex flex-col items-center justify-center p-4 text-center">
                <span className="text-xs font-bold text-red-600 mb-1">오류가 발생했습니다</span>
                <span className="text-[10px] text-on-surface-variant leading-relaxed">{errorMsg}</span>
              </div>
            )}
          </div>

          {/* Sharing Info box */}
          <div className="w-full bg-surface-container-low border border-hairline rounded-xl p-3 space-y-2">
            <span className="text-[9px] font-mono font-bold text-on-surface-variant uppercase tracking-wider block">텍스트 공유 미리보기</span>
            <div className="text-[10px] text-on-surface leading-relaxed font-medium line-clamp-3 bg-white p-2 rounded-lg border border-hairline select-all whitespace-pre-wrap">
              {`✨ [Remix 빵집지도] 추천 코스: ${title}\n📍 순례 동선: ${bakeryNames.join(" ➔ ")}`}
            </div>
          </div>
        </div>

        {/* Footer actions */}
        <div className="p-4 bg-surface-container-low border-t border-hairline flex flex-col sm:flex-row gap-2 w-full">
          <button
            onClick={handleKakaoShare}
            disabled={!imgUrl}
            className="flex-1 bg-[#FEE500] hover:bg-[#FADA0A] text-[#191919] font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-3xs"
          >
            {kakaoCopied ? (
              <>
                <Check size={14} />
                <span>클립보드 복사 완료!</span>
              </>
            ) : kakaoShared ? (
              <span>카카오톡 공유 완료 ✨</span>
            ) : (
              <>
                <span className="text-sm">💬</span>
                <span>카카오톡 공유</span>
              </>
            )}
          </button>

          <button
            onClick={handleCopyText}
            disabled={!imgUrl}
            className={`flex-1 font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer border ${
              copied
                ? "bg-emerald-50 border-emerald-200 text-emerald-700 hover:bg-emerald-100"
                : "bg-white border-hairline text-on-surface hover:bg-surface-container-high"
            }`}
          >
            {copied ? (
              <>
                <Check size={14} />
                <span>클립보드 복사 완료!</span>
              </>
            ) : (
              <>
                <Copy size={14} />
                <span>SNS 홍보글 & 링크 복사</span>
              </>
            )}
          </button>

          <button
            onClick={handleDownload}
            disabled={!imgUrl}
            className="flex-1 bg-primary hover:bg-primary/90 text-on-primary font-bold text-xs py-3 rounded-xl transition-all flex items-center justify-center gap-1.5 cursor-pointer disabled:opacity-50 disabled:cursor-not-allowed shadow-xs"
          >
            <Download size={14} />
            <span>이미지 저장 (PNG)</span>
          </button>
        </div>
      </div>
    </div>
  );
};

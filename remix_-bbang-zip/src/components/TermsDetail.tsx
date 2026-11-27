import React from "react";
import { X, ArrowLeft } from "lucide-react";

interface TermsDetailProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function TermsDetail({ isOpen, onClose }: TermsDetailProps) {
  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 bg-surface-container-lowest z-[2000] flex flex-col animate-fade-in md:p-6 p-4 overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between border-b border-hairline pb-4 mb-4 shrink-0">
        <div className="flex items-center gap-2">
          <button 
            onClick={onClose}
            className="p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-on-surface cursor-pointer"
            aria-label="뒤로 가기"
          >
            <ArrowLeft size={18} />
          </button>
          <h2 className="font-sans font-bold text-base text-on-surface">
            Bbang Zip 서비스 이용약관
          </h2>
        </div>
        <button 
          onClick={onClose}
          className="p-1.5 hover:bg-surface-container-low rounded-full transition-colors text-on-surface-variant cursor-pointer"
        >
          <X size={18} />
        </button>
      </div>

      {/* Content Container */}
      <div className="flex-1 overflow-y-auto pr-1 text-xs text-on-surface-variant space-y-4 leading-relaxed font-medium">
        <div className="p-4 bg-surface-container-low rounded-2xl border border-hairline mb-4">
          <p className="font-bold text-on-surface text-[11px] mb-1">💡 중요 요약 및 안내</p>
          <p className="text-[10px]">
            본 약관은 "Bbang Zip" 서비스가 제공하는 위치 기반 빵집 추천, 커뮤니티, AI 비서 기능 등의 이용에 관하여 회사와 회원의 권리, 의무 및 책임 사항을 규정합니다. 
            위치 정보(GPS)를 이용한 지도 탐색 서비스의 원활한 제공을 위해, 사용자의 실시간 위치가 수집 및 활용될 수 있음을 안내해 드립니다.
          </p>
        </div>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제1조 (목적)</h3>
          <p>
            본 약관은 "Bbang Zip"(이하 "회사"라 함)이 운영하는 웹/앱 애플리케이션 및 관련 제반 서비스(이하 "서비스"라 함)를 이용함에 있어, "회사"와 이용자(이하 "회원"이라 함)의 권리, 의무 및 책임 사항, 서비스 이용 조건 및 절차 등 기본적인 사항을 규정함을 목적으로 합니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제2조 (약관의 효력 및 개정)</h3>
          <p>
            1. 본 약관은 서비스를 이용하고자 하는 모든 회원에 대하여 효력을 발생합니다.<br />
            2. 회사는 관계 법령을 위배하지 않는 범위에서 본 약관을 개정할 수 있습니다.<br />
            3. 약관이 변경될 경우 회사는 최소 7일 전(회원에게 불리하거나 중대한 사항의 변경은 30일 전)에 서비스 내 공지사항을 통해 고지하며, 변경된 약관은 고지된 적용일자부터 효력이 발생합니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제3조 (서비스의 제공 및 변경)</h3>
          <p>
            회사는 회원에게 다음과 같은 서비스를 제공합니다.<br />
            1. 망원동 등 주요 빵집 정보 제공 및 지도 표시 서비스 (위치기반 서비스 포함)<br />
            2. 인공지능(AI) 기술을 기반으로 한 맞춤형 빵집 큐레이션 및 추천 서비스<br />
            3. 회원 간 리뷰, 사진 등록, 빵집 평점 부여 및 소통 커뮤니티 공간<br />
            4. 기타 회사가 자체 개발하거나 다른 회사와의 협력 제휴 등을 통해 회원에게 제공하는 일체의 서비스
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제4조 (위치기반 서비스의 제공)</h3>
          <p>
            1. 회사는 회원의 현재 위치를 활용하여 주변 베이커리 정보 탐색 및 맞춤형 거리 계산 등의 위치기반 서비스를 제공합니다.<br />
            2. 회원의 실시간 위치 정보는 관련 법령(위치정보의 보호 및 이용 등에 관한 법률)에 의거하여 엄격히 보호되며, 본래의 탐색 목적 외에 제3자에게 동의 없이 무단 제공되지 않습니다.<br />
            3. 회원은 모바일 단말기 또는 브라우저의 설정을 통해 위치 정보 수집을 언제든지 거부할 수 있습니다. 다만, 이 경우 지도 기반 서비스 등 일부 서비스의 이용이 제한될 수 있습니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제5조 (이용계약 체결 및 회원 가입)</h3>
          <p>
            1. 이용 계약은 이용자가 본 약관 및 개인정보처리방침에 동의하고 가입 절차를 완료함으로써 체결됩니다.<br />
            2. 회사는 타인의 명의를 도용하거나, 허위 정보를 기재한 경우, 또는 사회질서를 저해할 목적으로 신청한 경우 회원 가입 승인을 제한하거나 사후에 계약을 해지할 수 있습니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제6조 (계약 해지 및 이용 제한)</h3>
          <p>
            1. 회원은 언제든지 서비스 내 "마이페이지 - 회원 탈퇴" 기능을 통해 이용 계약 해지를 신청할 수 있으며, 회사는 법령이 정하는 바에 따라 이를 즉시 처리합니다.<br />
            2. 회원이 타인을 비방하거나, 광고성 게시물을 무단 도배하거나, 서비스의 정상적인 운영을 방해하는 경우 회사는 경고 없이 이용을 일시적 또는 영구적으로 제한할 수 있습니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제7조 (면책 조항)</h3>
          <p>
            1. 회사는 천재지변, 정전, 디바이스 오류 또는 이에 준하는 불가항력으로 인하여 서비스를 제공할 수 없는 경우에는 서비스 제공에 관한 책임이 면제됩니다.<br />
            2. 회사는 서비스 내에 등록된 다른 회원들의 리뷰, 조언, 정보 등의 신뢰도 및 정확성에 대해서는 보증하지 않으며 이로 인한 어떠한 손해에 대해서도 책임을 지지 않습니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">제8조 (관할 법원)</h3>
          <p>
            회사와 회원 간에 발생한 분쟁에 관한 소송은 회사의 본사 소재지를 관할하는 법원을 합의 관할 법원으로 합니다.
          </p>
        </section>

        <div className="pt-4 text-[10px] text-on-surface-variant font-mono">
          공고일자: 2026년 07월 20일<br />
          시행일자: 2026년 07월 20일
        </div>
      </div>

      {/* Button footer */}
      <div className="pt-4 border-t border-hairline mt-4 shrink-0 flex justify-end">
        <button
          onClick={onClose}
          className="bg-primary text-on-primary font-bold text-xs px-6 py-2.5 rounded-xl hover:opacity-90 active:scale-95 transition-all cursor-pointer"
        >
          확인 및 닫기
        </button>
      </div>
    </div>
  );
}

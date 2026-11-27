import React from "react";
import { X, ArrowLeft } from "lucide-react";

interface PrivacyDetailProps {
  isOpen: boolean;
  onClose: () => void;
}

export default function PrivacyDetail({ isOpen, onClose }: PrivacyDetailProps) {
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
            개인정보처리방침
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
        <div className="p-4 bg-emerald-50/50 rounded-2xl border border-emerald-100 mb-4 text-emerald-850">
          <p className="font-bold text-emerald-900 text-[11px] mb-1">🛡️ 개인정보 보호 약속</p>
          <p className="text-[10px] text-emerald-800">
            "Bbang Zip"은 회원의 소중한 개인정보를 안전하게 보호하며, 개인정보 보호법 등 관계 법령을 준수합니다. 본 방침을 통해 수집된 개인정보가 어떠한 용도와 방식으로 이용되고 있으며, 안전하게 관리하기 위해 어떠한 조치가 취해지고 있는지 알려드립니다.
          </p>
        </div>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">1. 수집하는 개인정보 항목 및 수집방법</h3>
          <p>
            회사는 회원가입, 맞춤형 AI 서비스 제공, 고객상담 등을 위해 아래와 같은 개인정보를 수집하고 있습니다.<br />
            <strong>[가입 시 필수 항목]</strong><br />
            - 이메일 주소, 비밀번호, 닉네임, 선호하는 빵 카테고리(취향 데이터)<br />
            <strong>[소셜 가입 및 연동 시 수집 항목]</strong><br />
            - 구글/카카오/애플 로그인 시 고유 식별자(UID), 이메일 주소, 프로필 닉네임<br />
            <strong>[서비스 이용 과정에서 자동으로 생성 및 수집되는 항목]</strong><br />
            - 기기 정보, IP 주소, 브라우저 정보, 쿠키, 서비스 이용 기록, 실시간 위치 정보 (위치 서비스 동의 시)
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">2. 개인정보의 수집 및 이용 목적</h3>
          <p>
            수집한 개인정보는 다음과 같은 목적을 위해서만 활용됩니다.<br />
            - <strong>회원 관리 및 본인 식별</strong>: 회원가입 의사 확인, 회원제 서비스 제공에 따른 본인 식별·인증, 회원자격 유지·관리, 부정이용 방지<br />
            - <strong>개인화 추천 서비스 및 AI 피드백</strong>: 사용자의 선호 빵 종류 및 기존 저장 데이터를 결합한 인공지능(AI) 빵비서의 초개인화 추천 및 큐레이션 코스 안내<br />
            - <strong>지도 서비스 제공</strong>: 위치 정보를 활용한 현재 내 주변 베이커리 목록 제공, 최단 거리 탐색 및 이동 시간 분석<br />
            - <strong>통계 분석 및 신규 서비스 개발</strong>: 서비스 방문 횟수, 실시간 검색 트렌드 데이터 분석 및 서비스 품질 향상
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">3. 개인정보의 보유 및 이용 기간</h3>
          <p>
            1. 회사는 원칙적으로 회원이 <strong>회원 탈퇴(이용계약 해지)를 신청한 경우, 수집된 개인정보를 지체 없이 즉시 파기</strong>합니다.<br />
            2. 관계법령의 규정에 의하여 보존할 필요가 있는 경우, 회사는 법령에서 정한 일정 기간 동안 회원 정보를 보관합니다.<br />
            - 웹사이트 방문 기록: 3개월 (통신비밀보호법)<br />
            - 소비자의 불만 또는 분쟁처리에 관한 기록: 3년 (전자상거래 등에서의 소비자보호에 관한 법률)<br />
            - 계약 또는 청약철회 등에 관한 기록: 5년 (전자상거래 등에서의 소비자보호에 관한 법률)
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">4. 개인정보의 파기절차 및 방법</h3>
          <p>
            회사는 개인정보 보유기간의 경과, 처리목적 달성 등 개인정보가 불필요하게 되었을 때에는 지체 없이 해당 개인정보를 파기합니다.<br />
            - <strong>전자적 파일 형태</strong>: 데이터베이스에서 삭제하며 물리적/기술적인 방법을 이용하여 재생할 수 없도록 영구 삭제합니다.<br />
            - <strong>종이 문서 형태</strong>: 분쇄기로 분쇄하거나 소각을 통해 파기합니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">5. 정보주체(회원)의 권리 및 행사방법</h3>
          <p>
            1. 회원은 언제든지 본인의 개인정보를 열람하거나 수정할 수 있으며 가입 해지(탈퇴)를 요청할 수 있습니다.<br />
            2. 회원은 개인정보 조회/수정을 위해 마이페이지에서 정보를 직접 변경하거나, 회원 탈퇴 버튼을 눌러 본인인증 절차를 거친 후 즉시 탈퇴할 수 있습니다.<br />
            3. 만 14세 미만 아동의 개인정보는 수집하지 않는 것을 원칙으로 합니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">6. 개인정보 보호를 위한 기술적/관리적 대책</h3>
          <p>
            회사는 회원의 개인정보를 보호하기 위해 다음과 같은 대책을 강구하고 있습니다.<br />
            - <strong>비밀번호 암호화</strong>: 회원의 비밀번호는 단방향 암호화되어 안전하게 저장되므로 본인 외에는 누구도 알 수 없습니다.<br />
            - <strong>해킹 대비 대책</strong>: 데이터 전송 시 HTTPS 보안 통신망을 사용하며, 클라우드 인프라 방화벽 등을 통해 무단 침입을 통제합니다.<br />
            - <strong>권한 최소화</strong>: 개인정보 취급 직원을 최소한으로 한정하여 관리합니다.
          </p>
        </section>

        <section className="space-y-1.5">
          <h3 className="font-bold text-on-surface text-sm">7. 개인정보 보호책임자 및 상담 문의</h3>
          <p>
            회원의 개인정보를 보호하고 관련 불만을 처리하기 위하여 아래와 같이 보호책임자를 지정하고 있습니다.<br />
            - <strong>개인정보 보호담당 부서</strong>: Bbang Zip 운영팀<br />
            - <strong>이메일 문의</strong>: support@bbangzip.com (또는 yijisun610@gmail.com)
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

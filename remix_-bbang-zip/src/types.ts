export interface MenuItem {
  id: string;
  name: string;
  price: number;
  image: string;
  reason?: string;      // 추천 근거 상세 사유
  reasonLabel?: string; // 시그니처, 인기, 언급 최다 등
}

export interface VisitInfo {
  openTime: { [key: string]: string }; // 요일별 영업시간 예: { "월": "09:00 - 21:00", "화": "09:00 - 21:00", ... }
  hasDineIn: boolean;      // 매장 취식 여부
  hasTakeout: boolean;     // 포장 가능 여부
  hasCoolPack: boolean;    // 보냉 포장 가능 여부
  hasParking: boolean;     // 주차 가능 여부
}

export interface Bakery {
  id: string;
  name: string;
  description: string;
  latitude: number;
  longitude: number;
  address: string;        // 도로명 주소 (표시용)
  jibunAddress?: string;  // 지번 주소: "방배동"처럼 동 이름 검색에 사용
  phone: string;
  rating: number;
  bookmarkCount: number;
  ratingCount?: number; // 서비스 사용자의 별점 참여 수
  categories: string[]; // 대표 빵 종류 (예: ['소금빵', '크루아상'])
  representativeMenu: MenuItem[]; // 아직 수집 경로 없음 → 빈 배열
  fullMenu?: MenuItem[];
  visitInfo?: VisitInfo;            // 영업시간/편의정보: 수집 경로 없음 → 없으면 UI에서 숨김
  image: string;                    // 네이버 이미지 검색 썸네일 (없으면 "")
  imageSourceUrl?: string;          // 이미지 출처 페이지 (저작권 표시용)
  kakaoPlaceUrl?: string;
  homepageUrl?: string;             // 주로 인스타그램
  area?: string;
  score?: number;                   // listing completeness/popularity (server/bakeries.ts#listingScore)
}

export interface Course {
  id: string;
  title: string;
  description: string;
  theme: string; // 예: '망원동 소금빵 정복', '베이글 투어'
  totalDuration: number; // 총 예상 소요 시간 (분)
  totalDistance: number; // 총 이동 거리 (km)
  bakeryIds: string[]; // 포함된 베이커리 ID 리스트 순서대로
}

export interface UserProfile {
  uid: string;
  nickname: string;
  email: string;
  preferredBread: string[]; // 선호하는 빵 종류 리스트
  savedBakeries: string[]; // 찜한 베이커리 ID 리스트
  customLists: CustomList[];
  profileImage?: string; // 커스텀 프로필 이미지
}

export interface CustomList {
  id: string;
  title: string;
  description: string;
  isPrivate: boolean;
  bakeryIds: string[];
  isCourse?: boolean;
}

export interface Post {
  id: string;
  category: '빵수다' | '빵메이트';
  title: string;
  content: string;
  authorId: string;
  authorNickname: string;
  createdAt: string; // ISO string
  likes: string[]; // 유저 UID 리스트
  comments: Comment[];
}

export interface Comment {
  id: string;
  postId: string;
  authorId: string;
  authorNickname: string;
  content: string;
  createdAt: string;
}

declare global {
  interface Window {
    kakao: any;
  }
}


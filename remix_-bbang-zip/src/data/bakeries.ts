import { Bakery, Course } from "../types";

export const CATEGORIES_LIST = [
  "소금빵",
  "크루아상",
  "식빵",
  "베이글",
  "타르트",
  "단팥빵",
  "케이크",
  "스콘",
  "마카롱",
  "샌드위치",
  "휘낭시에"
];

export const INITIAL_BAKERIES: Bakery[] = [
  {
    id: "bakery-financier-1",
    name: "밀로밀 (millomil)",
    description: "구글 지도 평점 4.8에 달하는 망원동 대표 구움과자 맛집입니다. 겉은 빠작하고 속은 쫀득한 인생 휘낭시에와 버터 풍미 가득한 소금빵이 일품입니다.",
    latitude: 37.5539,
    longitude: 126.9054,
    address: "서울 마포구 포은로 90",
    phone: "02-332-2234",
    rating: 4.8,
    bookmarkCount: 1540,
    categories: ["휘낭시에", "소금빵"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-fin-1-1",
        name: "클래식 고메 휘낭시에",
        price: 2800,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80",
        reason: "프랑스 엘르앤비르 고메 버터를 태워 만들어 짙은 헤이즐넛 풍미가 끝없이 감돌고, 겉면이 아주 바삭하게 태워진 정통 휘낭시에입니다.",
        reasonLabel: "구글 추천 원픽"
      },
      {
        id: "menu-fin-1-2",
        name: "솔티 카라멜 휘낭시에",
        price: 3000,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
        reason: "직접 끓인 쌉싸름한 카라멜 소스를 입히고 말돈 소금을 올려 첫 맛은 달콤짭조름하며 끝은 짙은 버터향으로 채워집니다.",
        reasonLabel: "최다 판매 메뉴"
      }
    ],
    fullMenu: [
      {
        id: "menu-fin-1-ext-1",
        name: "소금빵",
        price: 3200,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-fin-1-ext-2",
        name: "말차 화이트 휘낭시에",
        price: 3000,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-fin-1-ext-3",
        name: "에그타르트",
        price: 3500,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-fin-1-ext-4",
        name: "아메리카노",
        price: 4000,
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "정기휴무",
        "화": "정기휴무",
        "수": "12:00 - 20:00",
        "목": "12:00 - 20:00",
        "금": "12:00 - 20:00",
        "토": "12:00 - 20:00",
        "일": "12:00 - 20:00"
      },
      hasDineIn: false,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: false
    }
  },
  {
    id: "bakery-financier-2",
    name: "꼼다비뛰드 (Comme d'habitude)",
    description: "구글 지도에서 디저트 및 구움과자 마니아들의 성지로 꼽히는 실제 명소입니다. 독보적인 식감의 피낭시에와 프랑스식 샌드위치를 함께 선보입니다.",
    latitude: 37.5147,
    longitude: 127.0361,
    address: "서울 강남구 언주로124길 40",
    phone: "02-515-5555",
    rating: 4.6,
    bookmarkCount: 2210,
    categories: ["휘낭시에", "샌드위치"],
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-fin-2-1",
        name: "프랑스 정통 플레인 피낭시에",
        price: 3000,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80",
        reason: "스위스식 구움과자의 진수로 겉은 단단한 크러스트가 형성되어 씹는 맛이 있고, 속은 아몬드 가루의 고소함 and 묵직한 수분감이 가득합니다.",
        reasonLabel: "디저트 명장 추천"
      }
    ],
    fullMenu: [
      {
        id: "menu-fin-2-ext-1",
        name: "그릴 샌드위치",
        price: 9500,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-fin-2-ext-2",
        name: "마들렌 바니유",
        price: 3300,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-fin-2-ext-3",
        name: "바닐라 타르트",
        price: 8000,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "정기휴무",
        "화": "정기휴무",
        "수": "정기휴무",
        "목": "11:00 - 17:00",
        "금": "11:00 - 17:00",
        "토": "11:00 - 17:00",
        "일": "정기휴무"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-1",
    name: "망원 솔트 브레드",
    description: "겉바속촉의 정석, 프랑스산 게랑드 소금으로 구워내 깊은 풍미의 소금빵을 선보이는 곳입니다.",
    latitude: 37.5568,
    longitude: 126.9015,
    address: "서울 마포구 망원로 45",
    phone: "02-1234-5678",
    rating: 4.8,
    bookmarkCount: 1420,
    categories: ["소금빵", "스콘"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-1-1",
        name: "게랑드 버터 소금빵",
        price: 3500,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
        reason: "국산 무염버터와 게랑드 토판염의 황금 비율로 구워내어, 한 입 베물면 터지는 고소한 버터동굴이 예술입니다.",
        reasonLabel: "시그니처 원픽"
      },
      {
        id: "menu-1-2",
        name: "명란 감태 소금빵",
        price: 4200,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
        reason: "짭조름한 저염 명란 마요와 향긋한 감태가 소금빵과 어우러져 중독성 강한 단짠의 극치입니다.",
        reasonLabel: "언급 최다 메뉴"
      }
    ],
    fullMenu: [
      {
        id: "menu-1-ext-1",
        name: "바질 소금빵",
        price: 3800,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-1-ext-2",
        name: "올리브 소금빵",
        price: 3800,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-1-ext-3",
        name: "앙버터 소금빵",
        price: 4500,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-1-ext-4",
        name: "에그 마요 소금빵",
        price: 5500,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "10:00 - 20:00",
        "화": "10:00 - 20:00",
        "수": "정기휴무",
        "목": "10:00 - 20:00",
        "금": "10:00 - 21:00",
        "토": "10:00 - 21:00",
        "일": "10:00 - 20:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: false
    }
  },
  {
    id: "bakery-2",
    name: "크루아상 아틀리에 망원",
    description: "프랑스 AOP 버터만을 고집하여 72겹의 완벽한 결을 살린 페이스트리 전문 베이커리입니다.",
    latitude: 37.5542,
    longitude: 126.9038,
    address: "서울 마포구 포은로 67",
    phone: "02-2345-6789",
    rating: 4.7,
    bookmarkCount: 980,
    categories: ["크루아상", "샌드위치"],
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-2-1",
        name: "AOP 버터 더블 크루아상",
        price: 4500,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80",
        reason: "바삭하게 부서지는 가벼운 식감 속에 묵직하게 스며있는 프리미엄 고메 버터향이 독보적입니다.",
        reasonLabel: "인기 폭발 메뉴"
      },
      {
        id: "menu-2-2",
        name: "크루아상 바질 샌드위치",
        price: 8500,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80",
        reason: "갓 구운 크루아상에 수제 바질페스토, 신선한 루콜라와 생모차렐라를 듬뿍 넣어 브런치 대용으로 사랑받습니다.",
        reasonLabel: "점주 강력 추천"
      }
    ],
    fullMenu: [
      {
        id: "menu-2-ext-1",
        name: "뺑 오 쇼콜라",
        price: 4800,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-2-ext-2",
        name: "아몬드 크루아상",
        price: 5200,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-2-ext-3",
        name: "빨미까레",
        price: 4500,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-2-ext-4",
        name: "바닐라 퀸아망",
        price: 4900,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "09:00 - 19:30",
        "화": "09:00 - 19:30",
        "수": "09:00 - 19:30",
        "목": "09:00 - 19:30",
        "금": "09:00 - 20:00",
        "토": "09:00 - 20:00",
        "일": "정기휴무"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-3",
    name: "베이글 벙커",
    description: "참나무 화덕에서 매일 아침 전통 방식으로 정성스럽게 구워내 쫄깃함이 남다른 고소한 화덕 베이글을 제공합니다.",
    latitude: 37.5582,
    longitude: 126.9071,
    address: "서울 마포구 월드컵로13길 12",
    phone: "02-3456-7890",
    rating: 4.9,
    bookmarkCount: 2150,
    categories: ["베이글", "샌드위치"],
    image: "https://images.unsplash.com/photo-1518047601542-79f18c655718?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-3-1",
        name: "허니 갈릭 크림치즈 베이글",
        price: 5800,
        image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=80",
        reason: "달콤한 국내산 꿀과 구운 마늘로 숙성한 부드러운 수제 크림치즈가 아낌없이 샌딩되어 풍성한 맛을 전합니다.",
        reasonLabel: "AI 추천 원픽"
      },
      {
        id: "menu-3-2",
        name: "잠봉뵈르 화덕 베이글",
        price: 7900,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80",
        reason: "무염 고메버터와 담백하고 고급스러운 잠봉 햄의 하모니가 일품이며, 화덕 향이 가미되어 맛이 한층 고급스럽습니다.",
        reasonLabel: "저장 최다"
      }
    ],
    fullMenu: [
      {
        id: "menu-3-ext-1",
        name: "플레인 화덕 베이글",
        price: 3200,
        image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-3-ext-2",
        name: "시나몬 레이즌 베이글",
        price: 3800,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-3-ext-3",
        name: "블루베리 베이글",
        price: 3800,
        image: "https://images.unsplash.com/photo-1518047601542-79f18c655718?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-3-ext-4",
        name: "쪽파 베이컨 크림치즈",
        price: 2800,
        image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:30 - 18:00",
        "화": "08:30 - 18:00",
        "수": "08:30 - 18:00",
        "목": "08:30 - 18:00",
        "금": "08:30 - 18:00",
        "토": "08:30 - 18:00",
        "일": "08:30 - 18:00"
      },
      hasDineIn: false,
      hasTakeout: true,
      hasCoolPack: false,
      hasParking: false
    }
  },
  {
    id: "bakery-4",
    name: "타르트 포레 망원점",
    description: "제철 생과일을 산지 직송으로 공수해 화려하고 다채로운 과일 오븐 타르트와 달콤한 수제 케이크를 선보입니다.",
    latitude: 37.5521,
    longitude: 126.9001,
    address: "서울 마포구 희우정로 52",
    phone: "02-4567-8901",
    rating: 4.6,
    bookmarkCount: 740,
    categories: ["타르트", "케이크"],
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-4-1",
        name: "망원 샤인머스캣 타르트",
        price: 7500,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80",
        reason: "바삭한 타르트지 위에 프랑스산 끼리 크림치즈와 당도 높은 고품질 생 샤인머스캣알이 영롱하게 솟아있습니다.",
        reasonLabel: "비주얼 원픽"
      },
      {
        id: "menu-4-2",
        name: "생딸기 요거트 쉬폰",
        price: 6800,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80",
        reason: "인공 향료 없이 천연 요거트 크림과 지리산 산지 딸기가 입에서 녹아내려, 누구나 가볍게 부담 없이 즐기기 좋습니다.",
        reasonLabel: "언급 폭발"
      }
    ],
    fullMenu: [
      {
        id: "menu-4-ext-1",
        name: "자몽 타르트",
        price: 7200,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-4-ext-2",
        name: "블루베리 치즈 타르트",
        price: 7500,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-4-ext-3",
        name: "더블 초코 가나슈 타르트",
        price: 7000,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-4-ext-4",
        name: "얼그레이 타르트",
        price: 6800,
        image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "11:00 - 22:00",
        "화": "11:00 - 22:00",
        "수": "11:00 - 22:00",
        "목": "11:00 - 22:00",
        "금": "11:00 - 22:00",
        "토": "11:00 - 23:00",
        "일": "11:00 - 22:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-5",
    name: "망원동 식빵연구소",
    description: "유기농 천연 발효종을 사용하여 72시간 저온 숙성해 속이 속쓰림 없이 편안한 천연 탕종 식빵 전문점입니다.",
    latitude: 37.5595,
    longitude: 126.9031,
    address: "서울 마포구 동교로 34",
    phone: "02-5678-9012",
    rating: 4.5,
    bookmarkCount: 620,
    categories: ["식빵", "단팥빵"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-5-1",
        name: "시그니처 밤 식빵",
        price: 5200,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
        reason: "국산 알밤이 통째로 가득 들어있어 무겁게 손으로 뜯을 때마다 쏟아질 듯 쾌감을 주는 명물 식빵입니다.",
        reasonLabel: "로컬 부동의 1위"
      },
      {
        id: "menu-5-2",
        name: "단팥 가득 탕종빵",
        price: 2400,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80",
        reason: "인공 단맛을 줄이고 국산 팥앙금을 알알이 살려내 가마솥에서 직접 졸여 가득 채워, 고소함과 깊은 풍미를 자랑합니다.",
        reasonLabel: "부모님 선물 1순위"
      }
    ],
    fullMenu: [
      {
        id: "menu-5-ext-1",
        name: "우유 식빵",
        price: 3800,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-5-ext-2",
        name: "통밀 식빵",
        price: 4500,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-5-ext-3",
        name: "초코 마블 식빵",
        price: 4800,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-5-ext-4",
        name: "크림 소보로빵",
        price: 2600,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "09:00 - 21:00",
        "화": "정기휴무",
        "수": "09:00 - 21:00",
        "목": "09:00 - 21:00",
        "금": "09:00 - 21:00",
        "토": "09:00 - 21:00",
        "일": "09:00 - 21:00"
      },
      hasDineIn: false,
      hasTakeout: true,
      hasCoolPack: false,
      hasParking: false
    }
  },
  {
    id: "bakery-6",
    name: "스콘 파라다이스 망원",
    description: "영국 전통 방식으로 겉은 파스스 바스러지고 속은 촉촉한 애프터눈 티에 최적화된 유기농 스콘 맛집입니다.",
    latitude: 37.5552,
    longitude: 126.8975,
    address: "서울 마포구 망원로8길 19",
    phone: "02-6789-0123",
    rating: 4.7,
    bookmarkCount: 810,
    categories: ["스콘", "마카롱"],
    image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-6-1",
        name: "클래식 버터 밀크 스콘",
        price: 3800,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80",
        reason: "수제 딸기잼과 영국 정통 클로티드 크림의 궁합을 최고로 누릴 수 있도록 담백하고 진한 밀크 스콘입니다.",
        reasonLabel: "클래식 정석"
      },
      {
        id: "menu-6-2",
        name: "얼그레이 무화과 무스 스콘",
        price: 4500,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
        reason: "향긋한 트와이닝 얼그레이 찻잎을 우린 크림에 와인에 졸인 쫀득한 무화과를 매치하여 홍차 마니아들을 사로잡았습니다.",
        reasonLabel: "매니아 취향저격"
      }
    ],
    fullMenu: [
      {
        id: "menu-6-ext-1",
        name: "말차 화이트초코 스콘",
        price: 4200,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-6-ext-2",
        name: "무화과 잼 버터 스콘",
        price: 4500,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-6-ext-3",
        name: "로투스 크럼블 스콘",
        price: 4300,
        image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-6-ext-4",
        name: "얼그레이 밀크티",
        price: 6000,
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "12:00 - 20:00",
        "화": "12:00 - 20:00",
        "수": "정기휴무",
        "목": "정기휴무",
        "금": "12:00 - 20:00",
        "토": "12:00 - 21:00",
        "일": "12:00 - 20:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: false
    }
  },
  {
    id: "bakery-7",
    name: "마카롱 천국 망원",
    description: "한 입 베어물면 쫀득한 식감과 과하지 않은 수제 필링이 어우러지는 수제 마카롱과 디저트 구움과자 맛집입니다.",
    latitude: 37.5535,
    longitude: 126.9022,
    address: "서울 마포구 망원로4길 28",
    phone: "02-7890-1234",
    rating: 4.8,
    bookmarkCount: 1100,
    categories: ["마카롱", "케이크"],
    image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-7-1",
        name: "뚱카롱 소금 바닐라",
        price: 3200,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80",
        reason: "바닐라 빈을 아낌없이 콕콕 박아 넣고 게랑드 토판 소금을 솔솔 뿌려 감칠맛이 폭발하는 단짠 뚱카롱입니다.",
        reasonLabel: "부동의 1위 마카롱"
      }
    ],
    fullMenu: [
      {
        id: "menu-7-ext-1",
        name: "더블 치즈 마카롱",
        price: 3000,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-7-ext-2",
        name: "크림브륄레 마카롱",
        price: 3200,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-7-ext-3",
        name: "오레오 초코 마카롱",
        price: 3000,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "12:00 - 20:00",
        "화": "12:00 - 20:00",
        "수": "12:00 - 20:00",
        "목": "정기휴무",
        "금": "12:00 - 21:00",
        "토": "12:00 - 21:00",
        "일": "12:00 - 20:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-8",
    name: "샌드위치 클럽 망원",
    description: "매일 아침 직접 수급하는 신선한 채소와 수제 소스를 듬뿍 넣은 샌드위치와 따뜻한 수프 전문 베이커리 카페입니다.",
    latitude: 37.5572,
    longitude: 126.8998,
    address: "서울 마포구 포은로 102",
    phone: "02-8901-2345",
    rating: 4.7,
    bookmarkCount: 950,
    categories: ["샌드위치", "식빵"],
    image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-8-1",
        name: "생바질 루콜라 햄 샌드위치",
        price: 8800,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80",
        reason: "유기농 통밀 식빵에 신선한 생 바질 페스토와 와일드 루콜라, 수제 햄을 아낌없이 샌딩하여 웰빙 식사로 인기 만점입니다.",
        reasonLabel: "바질 러버 필수"
      }
    ],
    fullMenu: [
      {
        id: "menu-8-ext-1",
        name: "잠봉뵈르 샌드위치",
        price: 8500,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-8-ext-2",
        name: "치킨 아보카도 샌드위치",
        price: 9200,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-8-ext-3",
        name: "양송이 크림 수프",
        price: 5500,
        image: "https://images.unsplash.com/photo-1547592165-e1d17fed6005?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:30 - 19:00",
        "화": "08:30 - 19:00",
        "수": "08:30 - 19:00",
        "목": "08:30 - 19:00",
        "금": "08:30 - 20:00",
        "토": "08:30 - 20:00",
        "일": "정기휴무"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: false,
      hasParking: false
    }
  },
  {
    id: "bakery-9",
    name: "성심당 본점",
    description: "대한민국 대표 빵집이자 대전의 문화입니다. 시그니처 '튀김소보로'와 '부추빵'을 비롯해 수백 가지의 맛있는 빵을 맛볼 수 있는 곳입니다.",
    latitude: 36.3277,
    longitude: 127.4273,
    address: "대전 중구 대종로480번길 15",
    phone: "1588-8069",
    rating: 4.9,
    bookmarkCount: 8900,
    categories: ["단팥빵", "식빵", "소금빵"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-9-1",
        name: "튀김소보로",
        price: 1700,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
        reason: "바삭한 소보로빵 속에 달콤한 팥앙금이 가득 찬, 성심당 부동의 시그니처 1위 메뉴입니다.",
        reasonLabel: "전설의 시그니처"
      },
      {
        id: "menu-9-2",
        name: "판타롱 부추빵",
        price: 2000,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
        reason: "향긋한 부추와 계란, 고소한 햄이 잘 어우러진 담백하고 든든한 영양 만점 부추빵입니다.",
        reasonLabel: "인기 폭발 메뉴"
      }
    ],
    fullMenu: [
      {
        id: "menu-9-ext-1",
        name: "보문산 메아리",
        price: 6000,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-9-ext-2",
        name: "명란바게트",
        price: 3800,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-9-ext-3",
        name: "토요빵",
        price: 3800,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-9-ext-4",
        name: "소보로빵",
        price: 1300,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:00 - 22:00",
        "화": "08:00 - 22:00",
        "수": "08:00 - 22:00",
        "목": "08:00 - 22:00",
        "금": "08:00 - 22:00",
        "토": "08:00 - 22:00",
        "일": "08:00 - 22:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-10",
    name: "이성당",
    description: "대한민국에서 가장 오래된 역사를 자랑하는 베이커리입니다. 오랜 전통을 이어온 단팥빵과 야채빵을 구입하기 위해 전국에서 사람들이 찾아옵니다.",
    latitude: 35.9877,
    longitude: 126.7121,
    address: "전북 군산시 중앙로 177",
    phone: "063-445-2772",
    rating: 4.7,
    bookmarkCount: 4500,
    categories: ["단팥빵", "케이크", "식빵"],
    image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-10-1",
        name: "이성당 단팥빵",
        price: 2000,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80",
        reason: "얇고 쫄깃한 반죽피 속에 달지 않고 정갈한 통팥 앙금이 꽉 채워진 군산의 자랑이자 헤리티지 단팥빵입니다.",
        reasonLabel: "부모님 선물 원픽"
      }
    ],
    fullMenu: [
      {
        id: "menu-10-ext-1",
        name: "이성당 야채빵",
        price: 2500,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-10-ext-2",
        name: "생크림앙금빵",
        price: 2800,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-10-ext-3",
        name: "밀크쉐이크",
        price: 3000,
        image: "https://images.unsplash.com/photo-1509042239860-f550ce710b93?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:00 - 21:30",
        "화": "08:00 - 21:30",
        "수": "08:00 - 21:30",
        "목": "08:00 - 21:30",
        "금": "08:00 - 22:00",
        "토": "08:00 - 22:00",
        "일": "08:00 - 21:30"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: false,
      hasParking: true
    }
  },
  {
    id: "bakery-11",
    name: "옵스 해운대점",
    description: "부산을 대표하는 정통 유럽식 홈메이드 베이커리입니다. 신선한 원료만을 사용하여 정성껏 구워내는 명품 디저트와 빵을 선사합니다.",
    latitude: 35.1616,
    longitude: 129.1633,
    address: "부산 해운대구 중동1로 31",
    phone: "051-747-6886",
    rating: 4.6,
    bookmarkCount: 3800,
    categories: ["크루아상", "케이크", "타르트"],
    image: "https://images.unsplash.com/photo-1519869325930-281384150729?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-11-1",
        name: "왕슈크림",
        price: 3000,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80",
        reason: "바삭한 슈 페이스트리 속에 신선하고 달콤한 커스터드 크림이 가득 차 흘러넘치는 최고 인기 메뉴입니다.",
        reasonLabel: "비주얼 & 맛 보장"
      }
    ],
    fullMenu: [
      {
        id: "menu-11-ext-1",
        name: "학원전",
        price: 2000,
        image: "https://images.unsplash.com/photo-1555507036-ab1f4038808a?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-11-ext-2",
        name: "명란 바게트",
        price: 3500,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-11-ext-3",
        name: "치즈만주",
        price: 1800,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:00 - 22:00",
        "화": "08:00 - 22:00",
        "수": "08:00 - 22:00",
        "목": "08:00 - 22:00",
        "금": "08:00 - 22:00",
        "토": "08:00 - 22:00",
        "일": "08:00 - 22:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: false
    }
  },
  {
    id: "bakery-12",
    name: "삼송빵집 대구본점",
    description: "대구에서 탄생한 유명 빵집으로, 전국을 흔든 일명 '마약옥수수빵(통옥수수빵)'의 원조 매장입니다.",
    latitude: 35.8690,
    longitude: 128.5942,
    address: "대구 중구 중앙대로 397",
    phone: "053-254-4064",
    rating: 4.5,
    bookmarkCount: 2900,
    categories: ["단팥빵", "스콘"],
    image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-12-1",
        name: "통옥수수빵",
        price: 2200,
        image: "https://images.unsplash.com/photo-1541532713592-79a0317b6b77?w=400&auto=format&fit=crop&q=80",
        reason: "톡톡 씹히는 달콤한 통옥수수 알갱이와 마법의 특제 크림치즈 크럼블 소스가 극상의 중독성을 자랑합니다.",
        reasonLabel: "중독성 끝판왕"
      }
    ],
    fullMenu: [
      {
        id: "menu-12-ext-1",
        name: "소보로팥빵",
        price: 2200,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-12-ext-2",
        name: "구운고로케(야채)",
        price: 2200,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-12-ext-3",
        name: "크림치즈찰떡빵",
        price: 2500,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:30 - 21:00",
        "화": "08:30 - 21:00",
        "수": "08:30 - 21:00",
        "목": "08:30 - 21:00",
        "금": "08:30 - 21:00",
        "토": "08:30 - 21:00",
        "일": "08:30 - 21:00"
      },
      hasDineIn: false,
      hasTakeout: true,
      hasCoolPack: false,
      hasParking: false
    }
  },
  {
    id: "bakery-13",
    name: "맘모스베이커리",
    description: "경북 안동의 전통 명물 빵집으로, 미쉐린 가이드에 소개되어 세계적인 명성을 얻은 크림치즈빵 전문점입니다.",
    latitude: 36.5654,
    longitude: 128.7297,
    address: "경북 안동시 문화광장길 34",
    phone: "054-857-6000",
    rating: 4.7,
    bookmarkCount: 3100,
    categories: ["식빵", "케이크", "크루아상"],
    image: "https://images.unsplash.com/photo-1518047601542-79f18c655718?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-13-1",
        name: "크림치즈빵",
        price: 3000,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80",
        reason: "하얗고 쫄깃한 전분성 반죽 속에 고소하고 깊은 풍미의 요구르트 크림치즈가 아낌없이 넘쳐납니다.",
        reasonLabel: "전국구 시그니처"
      }
    ],
    fullMenu: [
      {
        id: "menu-13-ext-1",
        name: "홍차 파운드케이크",
        price: 18000,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-13-ext-2",
        name: "유자 파운드케이크",
        price: 18000,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-13-ext-3",
        name: "단팥빵",
        price: 2000,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:30 - 19:00",
        "화": "08:30 - 19:00",
        "수": "08:30 - 19:00",
        "목": "08:30 - 19:00",
        "금": "08:30 - 19:00",
        "토": "08:30 - 19:00",
        "일": "08:30 - 19:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "bakery-14",
    name: "아베베 베이커리 제주",
    description: "제주 동문시장에 위치하여 제주의 특산물인 우도 땅콩, 오메기떡, 감귤 등을 로컬 감성 크림빵과 도너츠로 탄생시킨 맛집입니다.",
    latitude: 33.5126,
    longitude: 126.5273,
    address: "제주 제주시 동문로6길 4",
    phone: "0507-1414-1887",
    rating: 4.8,
    bookmarkCount: 5200,
    categories: ["케이크", "단팥빵", "베이글"],
    image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-14-1",
        name: "우도 땅콩 크림 도너츠",
        price: 2900,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80",
        reason: "고소한 우도 땅콩을 졸여 만든 고메 크림과 도톰하고 부드러운 도너츠 피가 엮어낸 제주 최고의 크림 도너츠입니다.",
        reasonLabel: "추천 최다 메뉴"
      }
    ],
    fullMenu: [
      {
        id: "menu-14-ext-1",
        name: "금능 사과 크림빵",
        price: 2900,
        image: "https://images.unsplash.com/photo-1549931319-a545dcf3bc73?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-14-ext-2",
        name: "한라산 녹음 녹차 크림빵",
        price: 2900,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-14-ext-3",
        name: "제주 오메기 단팥 크림빵",
        price: 2900,
        image: "https://images.unsplash.com/photo-1585478259715-876acc5be8eb?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "10:00 - 21:00",
        "화": "10:00 - 21:00",
        "수": "10:00 - 21:00",
        "목": "10:00 - 21:00",
        "금": "10:00 - 21:00",
        "토": "10:00 - 21:00",
        "일": "10:00 - 21:00"
      },
      hasDineIn: false,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: false
    }
  },
  {
    id: "bakery-15",
    name: "태극당 본점",
    description: "서울 장충동에 위치한 가장 유서 깊은 베이커리 중 하나로, 수십 년의 노하우가 깃든 전통 모나카 아이스크림과 사라다빵을 계승하고 있습니다.",
    latitude: 37.5592,
    longitude: 127.0051,
    address: "서울 중구 동호로 24길 7",
    phone: "02-2279-1141",
    rating: 4.7,
    bookmarkCount: 6100,
    categories: ["단팥빵", "식빵", "케이크"],
    image: "https://images.unsplash.com/photo-1587314168485-3236d6710814?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-15-1",
        name: "태극당 모나카",
        price: 3300,
        image: "https://images.unsplash.com/photo-1563729784474-d77dbb933a9e?w=400&auto=format&fit=crop&q=80",
        reason: "담백하고 바삭한 외피 속에 진하고 부드러운 우유 아이스크림을 구워낸 태극당의 70년 역사 모나카 아이스크림입니다.",
        reasonLabel: "역사적인 시그니처"
      }
    ],
    fullMenu: [
      {
        id: "menu-15-ext-1",
        name: "태극당 야채사라다",
        price: 7000,
        image: "https://images.unsplash.com/photo-1509722747041-616f39b57569?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-15-ext-2",
        name: "고본빵",
        price: 2500,
        image: "https://images.unsplash.com/photo-1509440159596-0249088772ff?w=400&auto=format&fit=crop&q=80"
      },
      {
        id: "menu-15-ext-3",
        name: "버터케익",
        price: 28000,
        image: "https://images.unsplash.com/photo-1578985545062-69928b1d9587?w=400&auto=format&fit=crop&q=80"
      }
    ],
    visitInfo: {
      openTime: {
        "월": "08:00 - 21:00",
        "화": "08:00 - 21:00",
        "수": "08:00 - 21:00",
        "목": "08:00 - 21:00",
        "금": "08:00 - 21:00",
        "토": "08:00 - 21:00",
        "일": "08:00 - 21:00"
      },
      hasDineIn: true,
      hasTakeout: true,
      hasCoolPack: true,
      hasParking: true
    }
  },
  {
    id: "transit-mangwon-station",
    name: "망원역 (6호선 2번 출구)",
    description: "망원동 빵지순례 뚜벅이 코스가 시작되는 지하철 6호선 망원역 출발점입니다.",
    latitude: 37.5560,
    longitude: 126.9100,
    address: "서울 마포구 월드컵로 77 (망원동)",
    phone: "1544-7788",
    rating: 5.0,
    bookmarkCount: 9999,
    categories: ["지하철역", "출발점"],
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-transit-1",
        name: "망원역 2번 출구 출발선",
        price: 0,
        image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&auto=format&fit=crop&q=80",
        reason: "망원동 베이커리 뚜벅이 순례의 쾌적한 시작점입니다.",
        reasonLabel: "순례 출발 정류장"
      }
    ],
    visitInfo: {
      openTime: { "월": "05:30 - 24:00", "화": "05:30 - 24:00", "수": "05:30 - 24:00", "목": "05:30 - 24:00", "금": "05:30 - 24:00", "토": "05:30 - 24:00", "일": "05:30 - 24:00" },
      hasDineIn: false,
      hasTakeout: false,
      hasCoolPack: false,
      hasParking: true
    }
  },
  {
    id: "transit-hapjeong-station",
    name: "합정역 (2/6호선 8번 출구)",
    description: "마포/망원 힐링 빵지순례 뚜벅이 코스가 시작되는 합정역 출발점입니다.",
    latitude: 37.5495,
    longitude: 126.9138,
    address: "서울 마포구 양화로 55 (합정동)",
    phone: "1544-7788",
    rating: 5.0,
    bookmarkCount: 9999,
    categories: ["지하철역", "출발점"],
    image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=600&auto=format&fit=crop&q=80",
    representativeMenu: [
      {
        id: "menu-transit-2",
        name: "합정역 8번 출구 출발선",
        price: 0,
        image: "https://images.unsplash.com/photo-1544620347-c4fd4a3d5957?w=400&auto=format&fit=crop&q=80",
        reason: "디저트 뚜벅이 순례의 시원한 시작점입니다.",
        reasonLabel: "순례 출발 정류장"
      }
    ],
    visitInfo: {
      openTime: { "월": "05:30 - 24:00", "화": "05:30 - 24:00", "수": "05:30 - 24:00", "목": "05:30 - 24:00", "금": "05:30 - 24:00", "토": "05:30 - 24:00", "일": "05:30 - 24:00" },
      hasDineIn: false,
      hasTakeout: false,
      hasCoolPack: false,
      hasParking: true
    }
  }
];

export const INITIAL_COURSES: Course[] = [
  {
    id: "course-1",
    title: "망원동 소금빵 & 베이글 뚜벅이 정복 코스",
    description: "망원역 2번 출구에서 출발하여 소금빵과 전통 화덕 베이글 맛집을 최단 동선(도보 12분)으로 가볍게 돌아보는 뚜벅이 시그니처 코스입니다.",
    theme: "뚜벅이 추천 코스",
    totalDuration: 12,
    totalDistance: 0.8,
    bakeryIds: ["transit-mangwon-station", "bakery-3", "bakery-1", "bakery-financier-1"]
  },
  {
    id: "course-2",
    title: "주말 힐링 달콤 감성 디저트 뚜벅이 코스",
    description: "합정역 8번 출구에서 출발해 향긋한 고메 버터 크루아상, 신선한 과일 타르트와 달콤쫀득 마카롱으로 당 충전을 완성하는 완벽한 뚜벅이 힐링 코스입니다.",
    theme: "뚜벅이 추천 코스",
    totalDuration: 15,
    totalDistance: 0.9,
    bakeryIds: ["transit-hapjeong-station", "bakery-2", "bakery-4", "bakery-7"]
  },
  {
    id: "course-3",
    title: "서울 한강 남북 연계 명물 드라이브 코스",
    description: "강남에서 최고의 구움과자 휘낭시에를 구입한 후, 아름다운 한강 대교를 건너 장충동 태극당의 역사 깊은 빵들까지 드라이브하며 섭렵하는 코스입니다.",
    theme: "드라이브 추천 코스",
    totalDuration: 30,
    totalDistance: 11.5,
    bakeryIds: ["bakery-financier-2", "bakery-15"]
  },
  {
    id: "course-4",
    title: "마포 한강변 빵크닉 드라이브 코스",
    description: "포은로 샌드위치 클럽에서 든든하게 샌드위치를 픽업해 속 편안한 탕종 식빵을 들고 망원 한강공원으로 빵크닉을 떠나기 완벽한 연계형 드라이브 코스입니다.",
    theme: "드라이브 추천 코스",
    totalDuration: 10,
    totalDistance: 2.2,
    bakeryIds: ["bakery-8", "bakery-5"]
  }
];

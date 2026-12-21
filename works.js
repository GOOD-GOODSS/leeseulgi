/*
  ★ 작업물은 이 파일만 수정하면 됩니다. ★

  각 작업물은 { ... } 하나입니다. 복사해서 추가하고, 필요 없으면 지우세요.
  지금 들어 있는 이미지(images/ 폴더)는 모양을 보여주는 샘플입니다. 내 작업물로 바꿔 넣으세요.

  category : 분류 이름 (같은 이름끼리 자동으로 필터 버튼이 만들어집니다)
  title    : 작업물 제목
  desc     : 설명 (줄바꿈 가능)
  thumb    : 대표 이미지 경로  예) "images/banner1.jpg"  (가로 16:10 비율 추천)
  images   : 클릭했을 때 보일 이미지들  예) ["images/a.jpg", "images/b.jpg"]
             (상세페이지처럼 긴 이미지도 그대로 세로로 쭉 보입니다)
  video    : 유튜브 링크 또는 .mp4 파일 경로 (영상 작업물일 때)
  hue      : thumb 가 없을 때 나오는 임시 칸 색상 (0~360, 선택)
*/

const WORKS = [
  { category: "영상",        title: "브랜드 영상 샘플",     desc: "브랜드 소개 영상. 기획 의도, 사용한 도구, 담당한 부분을 적어주세요.", thumb: "images/v1.jpg", images: ["images/v1.jpg"], video: "" },
  { category: "상세페이지",  title: "스프레이 상세페이지",  desc: "제품 상세페이지 작업. 스토리와 구성의 의도를 적어주세요.",           thumb: "images/d1.jpg", images: ["images/d1.jpg"] },
  { category: "배너",        title: "겨울 세일 배너",       desc: "프로모션 배너 작업.",                                                  thumb: "images/b1.jpg", images: ["images/b1.jpg"] },
  { category: "3D 모델링",   title: "블록 모델링",          desc: "모델링부터 출력, 후가공까지의 과정을 사진으로 보여주면 좋아요.",       thumb: "images/m1.jpg", images: ["images/m1.jpg"] },
  { category: "포스터",      title: "전시 포스터",          desc: "만들고 싶어서 만든 포스터.",                                           thumb: "images/s1.jpg", images: ["images/s1.jpg"] },
  { category: "제품 디자인", title: "주문제작 키링",        desc: "모델링 후 출력해서 완성한 제품 디자인.",                               thumb: "images/p1.jpg", images: ["images/p1.jpg"] },
  { category: "영상",        title: "제품 소개 릴스",       desc: "짧은 세로형 제품 소개 영상.",                                          thumb: "images/v2.jpg", images: ["images/v2.jpg"], video: "" },
  { category: "배너",        title: "신상품 배너",          desc: "시즌 신상품 안내 배너.",                                               thumb: "images/b2.jpg", images: ["images/b2.jpg"] },
  { category: "상세페이지",  title: "풋밤 상세페이지",      desc: "제품 상세페이지 작업.",                                                thumb: "images/d2.jpg", images: ["images/d2.jpg"] },
  { category: "포스터",      title: "공연 포스터",          desc: "공연 안내 포스터.",                                                    thumb: "images/s2.jpg", images: ["images/s2.jpg"] }
];

/* ------------------------------------------------------------------
   사이트 설정
------------------------------------------------------------------ */

/* 상단 시계 옆에 표시되는 도시 이름 */
const SITE = { city: "SEOUL, KR" };

/* 컬러 카드 띠 : text = 카드에 적히는 문장, label = 아래 작은 글씨(분류 이름과 같으면 그 분류의 대표 이미지도 함께 나옵니다) */
const TILES = [
  { label: "영상",        text: "움직이는 장면으로 이야기를 풀어요." },
  { label: "상세페이지",  text: "제품이 한눈에 읽히는 긴 화면을 만들어요." },
  { label: "배너",        text: "작은 칸 안에서도 눈에 띄게." },
  { label: "3D 모델링",   text: "머릿속 모양을 3D로 그려요." },
  { label: "제품 디자인", text: "출력해서 손에 쥘 수 있는 물건으로." },
  { label: "포스터",      text: "만들고 싶어서 만든 한 장." }
];

/* 문구 영역에서 마우스를 움직이면 따라 나오는 단어들 */
const WORDS = ["영상", "상세페이지", "배너", "3D 모델링", "출력", "제품 디자인", "포스터", "직접 만든", "나만의", "작업물"];

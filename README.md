# 내 포트폴리오

영상, 상세페이지, 배너, 3D 모델링, 제품 디자인, 포스터 작업물을 모아둔 정적 웹사이트입니다.
서버나 설치 없이 GitHub Pages로 무료 배포할 수 있습니다.

## 파일 구성

| 파일 | 역할 |
|---|---|
| `index.html` | 페이지 뼈대 (이름·소개·연락처 문구는 여기서 수정) |
| `style.css` | 디자인 (색·글자 크기 등) |
| `main.js` | 스크롤·마우스 효과 (보통 수정 불필요) |
| `lenis.min.js` | 부드러운 스크롤 라이브러리 (Lenis, MIT 라이선스). 지우지 마세요 |
| `works.js` | **작업물 목록, 컬러 카드 문구, 마우스 단어 — 가장 자주 수정하는 파일** |
| `images/` | 작업물 이미지를 넣는 폴더 (직접 만들어주세요) |

## GitHub Pages로 올리는 방법

1. GitHub에서 새 저장소(Repository)를 만듭니다.
   - 이름을 `아이디.github.io` 로 하면 주소가 `https://아이디.github.io` 가 됩니다.
   - 다른 이름(예: `portfolio`)이면 `https://아이디.github.io/portfolio` 가 됩니다.
2. 저장소에서 **Add file → Upload files** 를 눌러 이 폴더의 파일들(`index.html`, `style.css`, `main.js`, `lenis.min.js`, `works.js`, `README.md`)과 `images` 폴더를 올리고 **Commit** 합니다.
3. **Settings → Pages** 로 이동합니다.
4. **Source** 를 `Deploy from a branch`, 브랜치를 `main`, 폴더를 `/ (root)` 로 선택하고 **Save** 합니다.
5. 1~2분 뒤 위 주소로 접속하면 사이트가 열립니다.

## 작업물 추가하는 방법

1. 이미지를 `images/` 폴더에 넣습니다. (예: `images/banner1.jpg`)
2. `works.js` 를 열어 샘플 항목을 복사해 내용을 바꿉니다.

```js
{
  category: "배너",
  title: "겨울 프로모션 배너",
  desc: "설명을 적어주세요.",
  thumb: "images/banner1.jpg",
  images: ["images/banner1.jpg"]
}
```

3. 영상은 유튜브 링크를 `video` 에 넣으면 클릭 시 바로 재생됩니다. (`.mp4` 파일도 가능하지만 용량이 커서 유튜브를 추천합니다.)
4. `category` 에 새 이름을 쓰면 필터 버튼이 자동으로 생깁니다.
5. 컬러 카드 띠 문구는 `works.js` 아래쪽 `TILES`, 마우스를 따라 나오는 단어는 `WORDS` 에서 바꿉니다.

## 이름·소개 바꾸기

`index.html` 에서 `YOUR NAME`, 소개 문장, `your@email.com`, SNS 링크를 검색해서 바꾸면 됩니다.

## 이미지 팁

- 썸네일은 가로:세로 4:3 비율이 가장 깔끔하게 보입니다.
- 이미지는 한 장당 1MB 안팎으로 줄여서 올리면 로딩이 빠릅니다.
- GitHub 파일 한 개는 100MB를 넘길 수 없습니다.

## 스크롤 느낌 조절 (강약)

`main.js` 의 `PACE` 에서 바꿉니다. 내용이 화면 가운데 있을 때는 천천히, 내용 사이를 지날 때는 빠르게 자동으로 조절돼요.
- `fast` : 빠른 구간 (`wheel` 휠 한 칸 이동량, `lerp` 작을수록 길게 미끄러짐)
- `slow` : 느린 구간
- `HOLDS` : 천천히 보여줄 구간 목록 (두 번째 숫자가 클수록 더 느림)

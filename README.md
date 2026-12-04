# 최씨네 게임장

여섯 살부터 열두 살까지 즐기는 동네 오락실 웹앱이에요. 휴대폰·태블릿·PC 브라우저에서 바로 하고, 홈 화면에 추가하면 앱처럼 쓸 수 있어요.

| 게임 | 상태 |
| --- | --- |
| 테트리스 (터치용 큰 블록) | 완성 |
| 틀린그림찾기 (10 스테이지) | 제작 중 |
| 폭탄을 막아라 (엉클붐, 10단계) | 제작 중 |
| 조각맞추기 | 보류 |
| 리듬앤브루스 | 제작 중 |
| 1:1 대전 | 2차 계획 |

## 구조

- `public/` — 그대로 배포되는 사이트 파일 (빌드 단계 없음)
  - `index.html` — 게임장 첫 화면, 회원증(사용자 등록), 내 기록, 게임 실행 틀
  - `games/*.js` — 게임 하나당 파일 하나. `window.ChoiGames[id] = { mount(el, api) }` 형태
  - `manifest.webmanifest`, `sw.js`, `icons/` — 웹앱(PWA) 설치와 오프라인용
- 기록은 브라우저 `localStorage`에 저장돼요 (회원별 최근 점수·최고점·놀이 시간·진행).

## 배포 (Cloudflare Workers, 정적 사이트)

`main` 브랜치에 올리면 GitHub Actions가 `cf deploy ./public`으로 Cloudflare에 배포해요.
저장소 **Settings → Secrets and variables → Actions**에 두 값을 넣어 두어야 해요.

- `CLOUDFLARE_API_TOKEN` — Cloudflare 대시보드 → My Profile → API Tokens → "Edit Cloudflare Workers" 템플릿으로 만든 토큰
- `CLOUDFLARE_ACCOUNT_ID` — (토큰이 계정 하나만 쓸 수 있으면 없어도 돼요) Cloudflare 대시보드 Workers & Pages 화면 오른쪽의 Account ID

로컬에서 직접 배포하려면 `npm ci` 후 `npx cf auth login`, `npm run deploy`.

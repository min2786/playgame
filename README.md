# 최씨네 게임장

## 씨스타즈 캐릭터·전장 모델 고도화 · V121

- 여우 귀·고글, 판다 얼굴 장식, 토끼 귀·헤일로를 GLB의 실제 Head 본에 연결해 리깅 애니메이션에 맞춰 움직이도록 변경.
- 전장 타워에 금속 트림·리벳·장식 링을 추가하고, 크리스털 군집에 베이스 링과 발광 비드 디테일을 추가.
- 기존 3종 전문 GLB 리그와 전투 애니메이션은 유지.


## 씨스타즈 1차 최종본 · V120

- V116: 전투 파티클 재질·기하·임팩트 텍스처 재사용, 효과 자원 정리로 반복 할당 감소.
- V117: 기존 전문 리깅 캐릭터 3종과 스파크(여우·고글), 볼트(판다·방패), 루미(토끼·지팡이) 역할별 3D 장비 및 애니메이션 유지·정리.
- V118: 선택된 전장만 장식 애니메이션을 갱신하도록 처리해 비활성 맵의 불필요한 연산 제거.
- V119: 캐릭터 장비 발광의 미세한 호흡 애니메이션과 전투 중 로비 전용 애니메이션 중지.
- V120: WebGL 컨텍스트 재사용, 메모리 수명주기와 빌드 회귀 검사 통합.

※ 저장소 검사와 Cloudflare 배포 결과는 실제 PC·모바일 기기의 FPS 및 플레이 테스트를 대신하지 않습니다.


여섯 살부터 열두 살까지 즐기는 동네 오락실 웹앱이에요. 휴대폰·태블릿·PC 브라우저에서 바로 하고, 홈 화면에 추가하면 앱처럼 쓸 수 있어요.

| 게임 | 상태 |
| --- | --- |
| 테트리스: 클래식(터치용 큰 블록) / 어드벤처(8×8 케이크 블록 맞추기) | 완성 |
| 틀린그림찾기 (10 스테이지) | 완성 |
| 폭탄을 막아라 (엉클붐, 10단계) | 완성 |
| 조각맞추기 | 보류 |
| 리듬앤브루스 (클래식 명곡 4곡) | 완성 |
| 캡틴인우출동 (30 스테이지, 난이도 4단계) | 완성 |
| 두더지잡기 (10단계) | 완성 |
| 캐치 아인핑 (가로 횡스크롤, 아인핑 4종, 3월드 15스테이지, 스테이지마다 보스) | 완성 |
| 같이 하기: 대기실과 방 (최대 5명, 방 난이도) | 경쟁: 두더지잡기, 리듬앤브루스, 틀린그림찾기 · 협동: 캡틴인우출동, 폭탄을 막아라 |
| 빠른 1:1 대결 (자동 매칭) | 위 게임과 테트리스 |

## 구조

- `public/` — 그대로 배포되는 사이트 파일 (빌드 단계 없음)
  - `index.html` — 게임장 첫 화면, 회원증(사용자 등록), 내 기록, 게임 실행 틀
  - `games/*.js` — 게임 하나당 파일 하나. `window.ChoiGames[id] = { mount(el, api) }` 형태
  - `manifest.webmanifest`, `sw.js`, `icons/` — 웹앱(PWA) 설치와 오프라인용
- `src/worker.js` — `/api/*`만 처리하는 Worker. 가족 계정(가족 코드 + 숫자 비밀번호)과 회원 기록을 Cloudflare D1에 저장
  - `/api/vs` — 빠른 1:1 대결. 게임마다 `Arena` Durable Object가 두 명씩 짝을 지어요
  - `/api/hall` — 같이 하기. `Hall` Durable Object 하나가 방 목록, 방(최대 5명, 잠금 비밀번호, 준비·시작·내보내기), 게임 중 점수 중계를 맡아요. 채팅은 없고 닉네임과 캐릭터만 보여요
- `db/schema.sql` — D1 테이블 (`choi-arcade-db`)
- `cloudflare.config.ts`, `wrangler.config.ts` — Worker, 정적 파일(`public/`), D1 연결 설정
- 기록은 먼저 브라우저에 저장되고, 가족 계정에 들어가 있으면 서버(D1)와 맞춰져요. 인터넷이 끊겨도 게임은 계속돼요.

## 배포 (Cloudflare Workers, 정적 사이트)

`main` 브랜치에 올리면 GitHub Actions가 `cf build` → `cf deploy`로 Cloudflare에 배포해요.
저장소 **Settings → Secrets and variables → Actions**에 두 값을 넣어 두어야 해요.

- `CLOUDFLARE_API_TOKEN` — Cloudflare 대시보드 → My Profile → API Tokens → "Edit Cloudflare Workers" 템플릿으로 만든 토큰
- `CLOUDFLARE_ACCOUNT_ID` — (토큰이 계정 하나만 쓸 수 있으면 없어도 돼요) Cloudflare 대시보드 Workers & Pages 화면 오른쪽의 Account ID

로컬에서 직접 배포하려면 `npm ci` 후 `npx cf auth login`, `npx cf build --mode production`, `npm run deploy -- --prebuilt`.

토큰에는 Workers 편집 권한과 D1 권한(Edit Cloudflare Workers 템플릿에 D1 포함)이 있어야 해요.

# 카톡 영상별 미리보기 설정 (한 번만)

1. cloudflare.com 에서 무료 계정을 만들어요.
2. 왼쪽 메뉴 **Workers & Pages → Create → Create Worker** 를 눌러요. 이름은 `jwadong-preview` 로 해요. **Deploy** 를 누르고, **Edit code** 에서 기본 코드를 모두 지운 뒤 `preview.js` 내용을 붙여넣고 다시 **Deploy** 해요.
3. 만들어진 주소(`https://jwadong-preview.계정이름.workers.dev`)를 Claude에게 알려주세요.
4. Firebase 콘솔 → Firestore → 규칙 에 아래를 `match /databases/{database}/documents {` 안에 추가하고 게시해요.

```
match /lesson_og/{id} {
  allow read: if true;
  allow write: if request.auth != null;
}
```

---
# 인스타 릴스 자동 수집 설정 (Apify)

## 1. Apify 가입 · 토큰 발급 (무료)
1. https://apify.com 접속 → **Sign up** (구글/이메일). 카드 등록 없이 무료 플랜 시작, 월 $5 크레딧 제공.
2. 로그인 후 왼쪽 아래 **Settings → API & Integrations**.
3. **Personal API tokens**에서 토큰을 복사 (대화창에 붙여넣지 마세요).

## 2. Cloudflare에 비밀값으로 저장
1. Cloudflare 대시보드 → **Workers & Pages → jwadong-preview → Settings → Variables and Secrets**.
2. **Add** → Type: **Secret**, Name: `APIFY_TOKEN`, Value: 복사한 토큰 → **Deploy**.
3. **Edit code**에서 `preview.js` 전체를 이 폴더의 최신 코드로 교체 → **Deploy**.

## 3. 안전장치
- 관리자 로그인 토큰이 있어야만 호출됨 (관리자만 쓸 수 있는 DB 문서에 쓰기 성공해야 통과).
- 허용 주소는 zelong2-star.github.io 만. 릴스 링크 형식만 통과.
- 한 달 40회 제한 (`MONTH_LIMIT`). 넘으면 자동 수집 중단, 직접 등록은 계속 가능.
- 최초 등록 때만 호출. 회원 조회·목록·검색 등은 Apify를 부르지 않음.
- 예상 비용: 건당 약 $0.0026(무료 플랜 기준 공식 페이지 표기) → 월 30건 약 $0.08.

## 4. 문제 해결
- "영상 정보를 가져올 수 없습니다": Cloudflare 로그(Logs)에서 `apify` 응답 코드 확인. 401이면 토큰 재등록, 402/403이면 크레딧 확인.
- "관리자 로그인이 확인되지 않았어요": 앱에서 로그아웃 후 다시 로그인.

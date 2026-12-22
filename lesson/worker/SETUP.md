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

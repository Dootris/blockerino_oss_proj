# blockerino: 8x8 grid, break lines!
Web and mobile Block Blast-style puzzle game. Place blocks and break lines for score.

#### In-game screenshot
<img src="./chaos-screenshot.png" width="220" title="hover text"></img>
<img src="./menu-screenshot.png" width="220" title="hover text"></img>

### Installation
1. Clone the repo
```bash
git clone https://github.com/tokaa1/blockerino.git
```
2. Install dependencies
```bash
npm install
```
3. Run the dev server
```bash
npm start
```
blockerino uses Expo - you can use Expo Go, emulators, or the web to run.

### 투두 AI 카테고리 분류 (선택)
투두를 추가하면 공부 / 과제 / 운동 / 일상 / AI / 미분류 중 하나로 자동 분류합니다.
Google Gemini API 무료 티어를 사용하고, 키가 없거나 호출이 실패하면 키워드 기반 분류로 대체합니다.
분류가 틀리면 할 일 아래 카테고리 태그를 눌러 직접 바꿀 수 있습니다.

1. [Google AI Studio](https://aistudio.google.com/apikey)에서 API 키 발급
2. `.env.example`을 `.env`로 복사하고 키 입력
```bash
cp .env.example .env
# EXPO_PUBLIC_GEMINI_API_KEY=발급받은_키
```
3. 개발 서버 재시작 (`npm start`)

> `EXPO_PUBLIC_` 값은 앱 번들에 그대로 포함되어, 배포된 웹에서는 누구나 볼 수 있습니다.
> 공개 배포에는 사용량 제한을 건 전용 키만 쓰고, `.env`는 커밋하지 마세요.

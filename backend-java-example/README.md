# Java 백엔드 예시

이 폴더는 현재 사주/타로 웹앱을 Java Spring Boot 백엔드로 연결할 때의 컨트롤러 예시입니다.

현재 파일:

- `src/main/java/com/example/sajutarot/SajuTarotController.java`

예시 API:

- `POST /api/saju-reading`
- `POST /api/tarot-reading`

지금 코드는 실제 OpenAI API를 호출하지 않고 mock 응답을 반환합니다.

나중에 실제 API를 붙일 때는 컨트롤러 안에서 직접 처리하기보다 다음처럼 분리하는 것이 좋습니다.

- `SajuTarotController`: 요청과 응답 담당
- `AiReadingService`: OpenAI API 호출 담당
- `PromptBuilder`: 사주/타로 프롬프트 생성 담당
- `ReadingHistoryRepository`: 상담 기록 DB 저장 담당


package com.example.sajutarot;

import java.time.LocalDateTime;
import java.util.List;
import java.util.UUID;
import org.springframework.http.ResponseEntity;
import org.springframework.web.bind.annotation.CrossOrigin;
import org.springframework.web.bind.annotation.PostMapping;
import org.springframework.web.bind.annotation.RequestBody;
import org.springframework.web.bind.annotation.RequestMapping;
import org.springframework.web.bind.annotation.RestController;

@RestController
@RequestMapping("/api")
@CrossOrigin(origins = "http://localhost:8000")
public class SajuTarotController {

    @PostMapping("/saju-reading")
    public ResponseEntity<ReadingResponse> createSajuReading(@RequestBody SajuReadingRequest request) {
        String prompt = """
            아래 정보를 바탕으로 사주 상담 리포트를 작성해줘.
            단정적으로 미래를 예언하지 말고, 실행 가능한 조언을 중심으로 말해줘.

            이름: %s
            성별/호칭: %s
            생년월일: %s
            태어난 시간: %s
            양력/음력: %s
            윤달 여부: %s
            현재 하는 일: %s
            관심 있는 일: %s
            가장 궁금한 질문: %s
            상담 주제: %s

            특히 돈을 벌기 좋은 방향, 적성에 맞는 업무 방식,
            당장 실행해볼 리스트, 공부하면 좋은 것을 포함해줘.
            """.formatted(
                request.name(),
                request.gender(),
                request.birthDate(),
                request.birthTime(),
                request.calendarType(),
                request.leapMonth(),
                request.currentWork(),
                request.interestWork(),
                request.mainQuestion(),
                request.topic()
            );

        String mockAnswer = """
            현재는 mock 응답입니다.

            실제 OpenAI API를 연결하면 이 prompt를 AI 모델에 보내고,
            모델이 생성한 사주 상담 리포트를 response.content에 담아 반환하면 됩니다.

            추천 실행:
            1. 관심 있는 일을 3개로 좁히기
            2. 이번 주 안에 작은 결과물 하나 만들기
            3. 사용자 반응을 기록하기

            공부 추천:
            - 문제 정의
            - 웹앱 제작
            - AI API 활용
            - 수익화 실험
            """;

        return ResponseEntity.ok(new ReadingResponse(
            UUID.randomUUID().toString(),
            "사주",
            request.topic(),
            prompt,
            mockAnswer,
            LocalDateTime.now().toString()
        ));
    }

    @PostMapping("/tarot-reading")
    public ResponseEntity<ReadingResponse> createTarotReading(@RequestBody TarotReadingRequest request) {
        String prompt = """
            사용자의 질문과 뽑힌 타로 카드를 바탕으로 상담 리포트를 작성해줘.
            단정적으로 미래를 예언하지 말고, 현재 상황을 돌아보고 실행할 수 있는 조언을 중심으로 말해줘.

            질문: %s
            주제: %s
            스프레드: %s
            뽑힌 카드: %s

            특히 다음을 포함해줘.
            - 현재 상황 해석
            - 돈/일/적성 관점에서의 의미
            - 조심할 점
            - 당장 실행해볼 행동 3가지
            - 공부하거나 준비하면 좋은 것
            """.formatted(
                request.question(),
                request.topic(),
                request.spread(),
                String.join(", ", request.cards())
            );

        String mockAnswer = """
            현재는 mock 타로 응답입니다.

            실제 API 연결 후에는 뽑힌 카드와 질문을 AI에게 보내고,
            결과를 실행 중심 리포트로 받아오면 됩니다.

            당장 실행해볼 행동:
            1. 질문을 한 문장으로 다시 정리하기
            2. 이번 주에 할 수 있는 작은 실험 하나 정하기
            3. 결과를 기록하고 다음 선택을 좁히기
            """;

        return ResponseEntity.ok(new ReadingResponse(
            UUID.randomUUID().toString(),
            "타로",
            request.topic(),
            prompt,
            mockAnswer,
            LocalDateTime.now().toString()
        ));
    }

    public record SajuReadingRequest(
        String name,
        String gender,
        String birthDate,
        String birthTime,
        String calendarType,
        boolean leapMonth,
        String currentWork,
        String interestWork,
        String mainQuestion,
        String topic
    ) {
    }

    public record TarotReadingRequest(
        String question,
        String topic,
        String spread,
        List<String> cards
    ) {
    }

    public record ReadingResponse(
        String id,
        String type,
        String topic,
        String prompt,
        String content,
        String createdAt
    ) {
    }
}

const storageKey = "ai-saju-tarot-reading-history";
const sajuForm = document.querySelector("#sajuForm");
const tarotForm = document.querySelector("#tarotForm");
const resultCard = document.querySelector("#resultCard");
const emptyState = document.querySelector("#emptyState");
const resultTopic = document.querySelector("#resultTopic");
const resultTitle = document.querySelector("#resultTitle");
const resultContent = document.querySelector("#resultContent");
const historyDrawer = document.querySelector("#historyDrawer");
const historyList = document.querySelector("#historyList");
const formHelp = document.querySelector("#formHelp");

const tarotCards = [
  ["마법사", "아이디어를 실제 결과물로 바꾸는 힘"],
  ["여사제", "아직 말로 정리되지 않은 직감과 관찰"],
  ["황제", "구조, 규칙, 책임감을 세우는 시기"],
  ["연인", "선택과 협업, 가치관의 확인"],
  ["전차", "방향을 정하고 밀고 나가는 추진력"],
  ["은둔자", "혼자 깊게 공부하고 기준을 세우는 시간"],
  ["운명의 수레바퀴", "흐름이 바뀌는 타이밍과 기회"],
  ["정의", "현실적인 판단, 계약, 균형"],
  ["절제", "속도 조절과 꾸준한 루틴"],
  ["별", "장기 비전, 브랜딩, 희망"],
  ["태양", "성과 공개, 자신감, 사람들의 반응"],
  ["세계", "완성, 출시, 다음 단계로 이동"],
  ["펜타클 에이스", "돈이 될 씨앗과 첫 수익 실험"],
  ["펜타클 8", "기술 연마와 반복 훈련"],
  ["완드 2", "계획, 시장 조사, 다음 선택지"],
  ["완드 8", "빠른 실행과 반응 확인"],
  ["컵 6", "익숙한 재능, 과거 경험의 재활용"],
  ["소드 2", "결정을 미루고 있는 상태"],
];

let currentReading = "";
let history = loadHistory();

function loadHistory() {
  try {
    return JSON.parse(localStorage.getItem(storageKey)) || [];
  } catch {
    return [];
  }
}

function saveHistory() {
  localStorage.setItem(storageKey, JSON.stringify(history));
}

function getSajuData() {
  const data = new FormData(sajuForm);
  return {
    id: createId(),
    type: "사주",
    createdAt: new Date().toISOString(),
    name: data.get("name").trim(),
    gender: data.get("gender"),
    birthDate: data.get("birthDate"),
    birthTime: data.get("birthTime"),
    calendarType: data.get("calendarType"),
    leapMonth: Boolean(data.get("leapMonth")),
    currentWork: data.get("currentWork").trim(),
    interestWork: data.get("interestWork").trim(),
    topic: data.get("topic"),
    mainQuestion: data.get("mainQuestion").trim(),
  };
}

function getTarotData() {
  const data = new FormData(tarotForm);
  return {
    id: createId(),
    type: "타로",
    createdAt: new Date().toISOString(),
    name: "타로 상담",
    topic: data.get("topic"),
    spread: data.get("spread"),
    mainQuestion: data.get("question").trim(),
  };
}

function createId() {
  return `${Date.now()}-${Math.random().toString(16).slice(2)}`;
}

function buildSajuReading(data) {
  const work = data.currentWork || "현재 하고 있는 일";
  const interest = data.interestWork || "관심 있는 분야";
  const timeNote = data.birthTime === "모름" ? "태어난 시간이 없어 큰 흐름 중심으로 봅니다." : `${data.birthTime} 출생 기준으로 봅니다.`;
  const calendarNote = `${data.calendarType}${data.leapMonth ? " 윤달" : ""}`;

  return {
    title: `${data.name}님의 ${data.topic} 더미 리포트`,
    chips: [data.birthDate, data.birthTime, calendarNote, data.gender],
    sections: [
      ["기본 성향 요약", `${data.name}님은 한 번 감이 오는 분야를 파고들 때 집중력이 살아나는 타입으로 설정했습니다. ${timeNote} 실제 사주 계산은 아직 연결 전이며, 지금 화면은 상담 흐름을 확인하기 위한 더미 응답입니다.`],
      ["돈을 벌기 좋은 방향", `${work}에서 쌓은 경험을 ${interest}와 연결해 작은 상품, 서비스, 콘텐츠로 테스트해보는 흐름이 좋다고 가정했습니다. 문제를 정리하고 사람에게 설명해주는 일, 도구를 만들어 효율을 높이는 일이 수익화와 잘 맞는 쪽으로 구성했습니다.`],
      ["적성에 맞는 업무 방식", "혼자 몰입하는 시간과 사람의 반응을 받는 시간이 둘 다 필요합니다. 직접 만든 결과물을 보여주고 피드백을 받아 개선하는 방식이 잘 맞는 것으로 안내합니다."],
      ["당장 실행해볼 리스트", `오늘은 ${interest}에서 떠오르는 아이디어를 10개 적고, 그중 돈을 받을 수 있는 문제 하나만 고르세요. 이번 주에는 1페이지 소개 화면이나 간단한 입력 폼을 만들고, 지인 3명에게 실제로 써볼지 물어보는 실험을 추천합니다.`],
      ["공부하면 좋을 것", "먼저 공부하면 좋은 것은 문제 정의, 간단한 웹앱 제작, AI API 활용, 결제나 예약 같은 수익화 흐름입니다. 공부만 오래 하기보다 2주마다 작은 결과물을 하나씩 만들고, 그 결과물을 포트폴리오나 판매 테스트로 연결하는 방식이 좋습니다."],
      ["2026년 실행 조언", "2026년에는 큰 결정을 한 번에 내리기보다 4주 단위 실험을 반복하는 전략이 좋습니다. 관심 분야를 하나 고르고, 작게 만들고, 실제 사용자 반응을 보고, 기록으로 남기는 흐름을 추천합니다."],
    ],
  };
}

function buildTarotReading(data) {
  const cards = drawCards(data.spread.startsWith("1장") ? 1 : data.spread.startsWith("5장") ? 5 : 3);
  const cardNames = cards.map((card) => card[0]);
  const cardMeanings = cards.map((card) => `${card[0]}: ${card[1]}`).join(" / ");

  return {
    title: `${data.topic} 타로 더미 리포트`,
    chips: [data.spread, ...cardNames],
    sections: [
      ["뽑힌 카드", cardMeanings],
      ["현재 상황 해석", `질문 "${data.mainQuestion}"에 대해, 지금은 막연히 고민을 더 늘리기보다 작은 선택지를 실제 행동으로 확인해야 하는 흐름으로 읽습니다. 이 리딩은 확정적 예언이 아니라 현재 상태를 돌아보는 더미 상담입니다.`],
      ["돈/일/적성 관점", "돈과 일의 관점에서는 큰 목표보다 바로 팔거나 보여줄 수 있는 작은 결과물이 중요합니다. 적성은 머릿속으로만 판단하지 말고, 짧은 실험을 통해 지루함과 몰입감을 비교해보는 쪽이 좋습니다."],
      ["조심할 점", "카드가 좋게 나와도 준비 없이 크게 베팅하는 선택은 피하는 편이 좋습니다. 특히 투자, 계약, 건강, 법률 문제는 타로 해석보다 현실 자료와 전문가 판단을 우선해야 합니다."],
      ["당장 실행해볼 행동 3가지", "1. 오늘 질문을 한 문장으로 다시 쓰기. 2. 이번 주 안에 2시간짜리 작은 실험 하나 만들기. 3. 결과를 지인이나 잠재 사용자 3명에게 보여주고 반응을 기록하기."],
      ["공부하거나 준비하면 좋은 것", "문제 정의, 사용자 인터뷰, 간단한 랜딩 페이지 제작, AI 도구 활용, 가격 제안 연습을 먼저 공부하면 좋습니다. 공부의 기준은 노트가 아니라 결과물과 피드백으로 잡는 편이 좋습니다."],
    ],
  };
}

function drawCards(count) {
  const shuffled = [...tarotCards].sort(() => Math.random() - 0.5);
  return shuffled.slice(0, count);
}

function renderReading(data, reading) {
  resultTopic.textContent = `${data.type} · ${data.topic}`;
  resultTitle.textContent = reading.title;
  resultContent.innerHTML = `
    <div class="chips">
      ${reading.chips.map((chip) => `<span class="chip">${escapeHtml(chip)}</span>`).join("")}
    </div>
    ${reading.sections
      .map(
        ([title, body]) => `
          <section class="reading-section">
            <h3>${escapeHtml(title)}</h3>
            <p>${escapeHtml(body)}</p>
          </section>
        `,
      )
      .join("")}
  `;
  currentReading = readingToText(data, reading);
  emptyState.classList.add("hidden");
  resultCard.classList.remove("hidden");
}

function readingToText(data, reading) {
  return [
    reading.title,
    `상담 종류: ${data.type}`,
    `상담 주제: ${data.topic}`,
    `질문: ${data.mainQuestion}`,
    "",
    ...reading.sections.map(([title, body]) => `${title}\n${body}`),
  ].join("\n\n");
}

function renderHistory() {
  historyList.innerHTML = history.length
    ? history
        .map(
          (item) => `
            <article class="history-item">
              <strong>${escapeHtml(item.type)} · ${escapeHtml(item.topic)}</strong>
              <div class="history-meta">${formatDate(item.createdAt)} · ${escapeHtml(item.mainQuestion)}</div>
              <div class="history-actions">
                <button type="button" data-view="${item.id}">다시 보기</button>
                <button type="button" data-delete="${item.id}">삭제</button>
              </div>
            </article>
          `,
        )
        .join("")
    : `<div class="empty-state"><strong>기록 없음</strong><span>상담 리포트를 만들면 여기에 저장됩니다.</span></div>`;
}

function escapeHtml(value) {
  return String(value ?? "")
    .replaceAll("&", "&amp;")
    .replaceAll("<", "&lt;")
    .replaceAll(">", "&gt;")
    .replaceAll('"', "&quot;")
    .replaceAll("'", "&#039;");
}

function formatDate(value) {
  return new Intl.DateTimeFormat("ko-KR", {
    year: "numeric",
    month: "2-digit",
    day: "2-digit",
    hour: "2-digit",
    minute: "2-digit",
  }).format(new Date(value));
}

function saveAndRender(data, reading) {
  const saved = { ...data, reading };
  history = [saved, ...history].slice(0, 30);
  saveHistory();
  renderReading(data, reading);
  renderHistory();
}

sajuForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getSajuData();
  saveAndRender(data, buildSajuReading(data));
});

tarotForm.addEventListener("submit", (event) => {
  event.preventDefault();
  const data = getTarotData();
  saveAndRender(data, buildTarotReading(data));
});

document.querySelectorAll(".mode-tab").forEach((button) => {
  button.addEventListener("click", () => {
    document.querySelectorAll(".mode-tab, .consultation-form").forEach((item) => item.classList.remove("is-active"));
    button.classList.add("is-active");
    document.querySelector(`[data-form="${button.dataset.mode}"]`).classList.add("is-active");
    formHelp.textContent =
      button.dataset.mode === "saju"
        ? "생년월시와 고민을 입력하면 더미 리포트를 만들어줍니다."
        : "질문을 입력하면 더미 카드와 실행 중심 리포트를 만들어줍니다.";
  });
});

document.querySelector("#copyResult").addEventListener("click", async () => {
  if (!currentReading) return;
  await navigator.clipboard.writeText(currentReading);
  document.querySelector("#copyResult").textContent = "복사됨";
  setTimeout(() => {
    document.querySelector("#copyResult").textContent = "복사";
  }, 1200);
});

document.querySelector("#showHistory").addEventListener("click", () => {
  historyDrawer.classList.add("is-open");
  historyDrawer.setAttribute("aria-hidden", "false");
});

document.querySelector("#closeHistory").addEventListener("click", () => {
  historyDrawer.classList.remove("is-open");
  historyDrawer.setAttribute("aria-hidden", "true");
});

historyList.addEventListener("click", (event) => {
  const viewId = event.target.dataset.view;
  const deleteId = event.target.dataset.delete;

  if (viewId) {
    const item = history.find((entry) => entry.id === viewId);
    if (item) {
      renderReading(item, item.reading);
      historyDrawer.classList.remove("is-open");
      historyDrawer.setAttribute("aria-hidden", "true");
    }
  }

  if (deleteId && confirm("이 상담 기록을 삭제할까요?")) {
    history = history.filter((entry) => entry.id !== deleteId);
    saveHistory();
    renderHistory();
  }
});

renderHistory();

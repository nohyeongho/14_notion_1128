// [설계 의도]
// REA로 실제 Notion 페이지('작업 | Notion' 및 'New page | Notion')를 분석해 확인한
// 워크스페이스 구조, 프로젝트 그룹, 작업 데이터, 팀스페이스·개인 페이지 목록을 중앙에서 관리한다.

export const DEFAULT_PROJECTS = [
  "🍏 샘플 프로젝트: 사용자 교육",
  "📈 샘플 프로젝트: 성능 개선",
  "➔ 프로젝트와 작업 시작하기"
];

export const DEFAULT_TASKS = [
  {
    id: "t1",
    project: "🍏 샘플 프로젝트: 사용자 교육",
    title: "데이터 대시보드 구축",
    status: "시작 전",
    assignee: "영호 노",
    dueDate: "2025-08-26",
    priority: "",
    summary:
      "이 작업에서는 데이터 대시보드를 구축하여 대조군 대비 활성도와 유지율을 측정하고, 협업 파트너가 다른 사용자들에게 툴팁 효과에 대한 정보를 제공할 수 있는 기능을 추가하려고 합니다. 다음 단계로는 Jonny에게 Hex 액세스 권한을 요청할 예정입니다."
  },
  {
    id: "t2",
    project: "🍏 샘플 프로젝트: 사용자 교육",
    title: "연구 결과 검토",
    status: "시작 전",
    assignee: "영호 노",
    dueDate: "2025-09-06",
    priority: "",
    summary:
      "이 문서에서는 연구의 목표와 목표가 아닌 분야를 나누어 설명합니다. 어떤 프로덕트 라인에 대해 더 많은 교육이 필요한지 이해하고, 다음 단계는 10개의 인터뷰를 보고 Slack에서 인사이트를 공유하는 것입니다."
  },
  {
    id: "t3",
    project: "📈 샘플 프로젝트: 성능 개선",
    title: "킥오프 회의 일정 잡기",
    status: "진행 중",
    assignee: "영호 노",
    dueDate: "2025-08-23",
    priority: "중간",
    summary:
      "이 작업은 현재 진행 중으로, 성능 개선 프로젝트의 킥오프 회의 일정을 잡고 사전에 회의 자료를 준비하며 모든 이해관계자를 회의에 초대하는 작업이 포함됩니다."
  },
  {
    id: "t4",
    project: "📈 샘플 프로젝트: 성능 개선",
    title: "프로젝트 제안서 작성",
    status: "완료",
    assignee: "영호 노",
    dueDate: "2025-08-25",
    priority: "",
    summary:
      "이 프로젝트 제안서에서는 3분기 모바일 성능에 대한 투자에 대한 상호 협업 조정을 논의하고자 합니다. 다음 단계에는 모바일 팀의 피드백을 수집하는 작업이 포함됩니다."
  },
  {
    id: "t5",
    project: "➔ 프로젝트와 작업 시작하기",
    title: "팀 멤버 초대",
    status: "시작 전",
    assignee: "영호 노",
    dueDate: "2025-09-20",
    priority: "",
    summary:
      "이 문서에서는 팀 멤버를 초대해 협동 작업을 하는 방법을 안내드려요. 공유 메뉴를 사용하여 팀 멤버를 초대하고 ‘담당자’ 필드를 사용하여 작업을 할당하세요."
  },
  {
    id: "t6",
    project: "➔ 프로젝트와 작업 시작하기",
    title: "새 작업 추가",
    status: "시작 전",
    assignee: "영호 노",
    dueDate: "2025-08-28",
    priority: "",
    summary:
      "이 문서에서는 작업 트래킹 시스템에 작업을 추가하는 방식에 대해 설명합니다. 작업 ID, 담당자, 상태, 기한, 우선순위, 태그를 작업별로 사용자 지정할 수 있습니다."
  }
];

export const COVER_PRESETS = [
  { id: "none", label: "없음", css: "" },
  { id: "sky", label: "미니멀 블루", css: "linear-gradient(120deg, #e0f2fe 0%, #dbeafe 100%)" },
  { id: "warm", label: "웜 샌드", css: "linear-gradient(120deg, #fef3c7 0%, #fde68a 100%)" },
  { id: "mint", label: "세이지 민트", css: "linear-gradient(120deg, #dcfce7 0%, #d1fae5 100%)" },
  { id: "slate", label: "딥 슬레이트", css: "linear-gradient(120deg, #334155 0%, #0f172a 100%)" }
];

export const ICON_PRESETS = ["📄", "📝", "✨", "🚀", "🎯", "📖", "🗒️", "🖥", "💡", "📌"];

export const PAGE_TEMPLATES = [
  {
    id: "tpl-meeting",
    name: "🗒️ 주간 회의록 템플릿",
    icon: "🗒️",
    title: "주간 팀 싱크 회의록",
    blocks: [
      { id: "b1", type: "h2", text: "1. 회의 안건" },
      { id: "b2", type: "todo", text: "이번 주 핵심 진행 상황 공유", checked: false },
      { id: "b3", type: "todo", text: "블로커 및 지원 필요 사항 확인", checked: false },
      { id: "b4", type: "h2", text: "2. 결정 사항 및 액션 아이템" },
      { id: "b5", type: "text", text: "담당자별 마감일을 지정하고 작업 DB와 연결하세요." }
    ]
  },
  {
    id: "tpl-prd",
    name: "📨 제품 스펙 (PRD)",
    icon: "📨",
    title: "새 기능 제품 스펙",
    blocks: [
      { id: "b1", type: "h2", text: "배경 및 문제 정의" },
      { id: "b2", type: "text", text: "사용자가 겪는 핵심 불편함과 해결 목표를 정리합니다." },
      { id: "b3", type: "h2", text: "핵심 요구사항" },
      { id: "b4", type: "todo", text: "모바일 우선 반응형 UI 적용", checked: true },
      { id: "b5", type: "todo", text: "예외 상황 및 에러 메시지 정의", checked: false }
    ]
  },
  {
    id: "tpl-brief",
    name: "🚀 프로젝트 브리프",
    icon: "🚀",
    title: "프로젝트 론칭 브리프",
    blocks: [
      { id: "b1", type: "h2", text: "목표 지표" },
      { id: "b2", type: "text", text: "출시 후 2주 내 활성 사용자 유지율 +15% 달성" },
      { id: "b3", type: "h2", text: "체크리스트" },
      { id: "b4", type: "todo", text: "QA 및 접근성 점검 완료", checked: false }
    ]
  }
];

export const DEFAULT_PAGES = [
  {
    id: "pg-projects",
    space: "L HQ",
    icon: "🎯",
    title: "프로젝트",
    cover: "",
    favorite: false,
    updatedAt: "1년 전 편집",
    comments: [],
    blocks: [
      { id: "p1", type: "h2", text: "진행 중인 핵심 프로젝트" },
      { id: "p2", type: "text", text: "L HQ 팀스페이스의 프로젝트 목표와 작업 진행률을 관리합니다." }
    ]
  },
  {
    id: "pg-wiki",
    space: "L HQ",
    icon: "📖",
    title: "위키",
    cover: "",
    favorite: false,
    updatedAt: "1년 전 편집",
    comments: [],
    blocks: [
      { id: "w1", type: "h2", text: "팀 온보딩 가이드" },
      { id: "w2", type: "text", text: "신규 팀원이 빠르게 적응할 수 있도록 기본 도구와 협업 규칙을 정리했습니다." }
    ]
  },
  {
    id: "pg-meetings",
    space: "L HQ",
    icon: "🗒️",
    title: "회의",
    cover: "",
    favorite: false,
    updatedAt: "1년 전 편집",
    comments: [],
    blocks: [
      { id: "m1", type: "text", text: "정기 회의록과 음성 전사 노트를 기록하는 공간입니다." }
    ]
  },
  {
    id: "pg-docs",
    space: "L HQ",
    icon: "📄",
    title: "문서",
    cover: "",
    favorite: false,
    updatedAt: "1년 전 편집",
    comments: [],
    blocks: [
      { id: "d1", type: "text", text: "팀 공용 문서와 참고 자료 허브입니다." }
    ]
  },
  {
    id: "pg-pm-1on1",
    space: "Product Management",
    icon: "👥",
    title: "1:1 회의록",
    cover: "",
    favorite: false,
    updatedAt: "6개월 전 편집",
    comments: [],
    blocks: [
      { id: "pm1", type: "text", text: "Product Management 팀 1:1 면담 체크인 기록입니다." }
    ]
  },
  {
    id: "pg-pm-wiki",
    space: "Product Management",
    icon: "🏗",
    title: "프로덕트 위키",
    cover: "",
    favorite: false,
    updatedAt: "6개월 전 편집",
    comments: [],
    blocks: [
      { id: "pm2", type: "text", text: "제품 원칙, 릴리즈 프로세스, 지표 정의서 모음입니다." }
    ]
  },
  {
    id: "pg-pm-spec",
    space: "Product Management",
    icon: "📨",
    title: "제품 스펙",
    cover: "",
    favorite: false,
    updatedAt: "3개월 전 편집",
    comments: [],
    blocks: [
      { id: "pm3", type: "text", text: "기능별 요구사항 및 설계 스펙 문서입니다." }
    ]
  },
  {
    id: "pg-pm-vision",
    space: "Product Management",
    icon: "⛰️",
    title: "비전과 전략",
    cover: "",
    favorite: false,
    updatedAt: "4개월 전 편집",
    comments: [],
    blocks: [
      { id: "pm4", type: "text", text: "연간 제품 비전과 분기별 전략 방향성을 정리했습니다." }
    ]
  },
  {
    id: "pg-ai-note",
    space: "Private",
    icon: "✨",
    title: "AI 노트 체험하기",
    cover: "",
    favorite: true,
    updatedAt: "2026년 1월 13일",
    comments: [],
    blocks: [
      { id: "pr1", type: "text", text: "회의 내용을 전사하거나 AI에게 요약을 요청해 보세요." }
    ]
  },
  {
    id: "pg-agenda",
    space: "Private",
    icon: "📝",
    title: "회의 안건",
    cover: "",
    favorite: false,
    updatedAt: "2025년 12월 30일",
    comments: [],
    blocks: [
      { id: "pr2", type: "todo", text: "성능 개선 킥오프 일정 확정", checked: false },
      { id: "pr3", type: "todo", text: "사용자 교육 대시보드 리뷰", checked: true }
    ]
  },
  {
    id: "pg-tv-log",
    space: "Private",
    icon: "🖥",
    title: "TV Power On/Off Status 로그 분석 프롬프트",
    cover: "",
    favorite: false,
    updatedAt: "2025년 12월 20일",
    comments: [],
    blocks: [
      { id: "pr4", type: "text", text: "전원 상태 로그에서 비정상 재부팅 패턴을 추출하기 위한 프롬프트 초안입니다." }
    ]
  }
];

export const DEFAULT_NOTIFICATIONS = [
  {
    id: "n1",
    title: "영호 노님이 '킥오프 회의 일정 잡기' 상태를 진행 중으로 변경했습니다.",
    time: "방금 전",
    unread: true
  },
  {
    id: "n2",
    title: "L HQ 팀스페이스에 새 작업 데이터베이스가 공유되었습니다.",
    time: "3분 전",
    unread: true
  },
  {
    id: "n3",
    title: "'프로젝트 제안서 작성' 작업이 완료 처리되었습니다.",
    time: "1일 전",
    unread: false
  }
];

export const DEFAULT_EVENTS = [
  {
    id: "ev1",
    title: "성능 개선 프로젝트 킥오프 회의",
    date: "오늘 오후 3:00",
    participants: "영호 노, 모바일 팀"
  },
  {
    id: "ev2",
    title: "사용자 교육 연구 결과 리뷰",
    date: "내일 오전 10:30",
    participants: "영호 노, 프로덕트 팀"
  }
];

// [설계 의도]
// 외부 유료 AI API 키 없이도 사용자가 '새 채팅'과 '플로팅 AI' 기능을 즉시 체험할 수 있도록
// 현재 워크스페이스의 작업·문서 데이터를 실시간으로 분석해 한국어 응답을 생성한다.
export function generateLocalAiReply(prompt, tasks, pages) {
  const q = (prompt || "").trim().toLowerCase();
  const total = tasks.length;
  const done = tasks.filter((t) => t.status === "완료");
  const doing = tasks.filter((t) => t.status === "진행 중");
  const todo = tasks.filter((t) => t.status === "시작 전");

  if (!q) {
    return "질문이나 요청 내용을 입력해 주세요. 예: '작업 현황 요약해줘', '진행 중인 작업 알려줘', '회의록 초안 써줘'";
  }

  if (q.includes("요약") || q.includes("현황") || q.includes("상태") || q.includes("몇")) {
    return [
      `현재 워크스페이스에는 총 ${total}개의 작업과 ${pages.length}개의 문서가 있습니다.`,
      `• 진행 중 (${doing.length}건): ${doing.map((t) => t.title).join(", ") || "없음"}`,
      `• 완료 (${done.length}건): ${done.map((t) => t.title).join(", ") || "없음"}`,
      `• 시작 전 (${todo.length}건): ${todo.map((t) => t.title).join(", ") || "없음"}`
    ].join("\n");
  }

  if (q.includes("마감") || q.includes("일정") || q.includes("우선")) {
    const sorted = [...tasks].sort((a, b) => (a.dueDate || "9999").localeCompare(b.dueDate || "9999"));
    const top3 = sorted.slice(0, 3).map((t) => `• ${t.title} (${t.dueDate || "미정"}, ${t.status})`);
    return `마감일이 가장 빠른 주요 작업입니다:\n${top3.join("\n")}`;
  }

  if (q.includes("회의") || q.includes("초안") || q.includes("작성")) {
    return [
      "회의록 초안을 생성했습니다:",
      "1. 주요 안건: 성능 개선 킥오프 및 대시보드 구축 일정 점검",
      "2. 논의 필요: Hex 액세스 권한 요청 및 모바일 팀 피드백 수렴",
      "3. 다음 단계: 새 페이지에서 '템플릿' 버튼을 눌러 바로 문서화할 수 있습니다."
    ].join("\n");
  }

  const matchedTasks = tasks.filter(
    (t) => t.title.toLowerCase().includes(q) || (t.summary || "").toLowerCase().includes(q)
  );
  const matchedPages = pages.filter((p) => p.title.toLowerCase().includes(q));

  if (matchedTasks.length > 0 || matchedPages.length > 0) {
    const lines = [`'${prompt}'와 관련된 워크스페이스 항목을 찾았습니다:`];
    matchedTasks.forEach((t) => lines.push(`• [작업] ${t.title} (${t.status})`));
    matchedPages.forEach((p) => lines.push(`• [문서] ${p.icon} ${p.title} (${p.space})`));
    return lines.join("\n");
  }

  return `'${prompt}'에 대해 현재 워크스페이스(${total}개 작업, ${pages.length}개 문서)를 기준으로 살펴보았습니다. 더 구체적인 작업 요약이나 일정 확인이 필요하면 "작업 현황 요약해줘"라고 물어보세요.`;
}

export function formatDateTime(date = new Date()) {
  const y = date.getFullYear();
  const m = String(date.getMonth() + 1).padStart(2, "0");
  const d = String(date.getDate()).padStart(2, "0");
  const hh = String(date.getHours()).padStart(2, "0");
  const mm = String(date.getMinutes()).padStart(2, "0");
  return `${y}-${m}-${d} ${hh}:${mm}`;
}

// 기존 페이지에 createdAt이 없거나 덮어써진 경우 pg_<타임스탬프> ID에서 최초 생성 시각을 복구한다.
export function deriveCreatedAt(page) {
  if (!page) return "";
  if (typeof page.id === "string" && /^pg_\d{12,15}$/.test(page.id)) {
    const ms = Number(page.id.slice(3));
    if (!Number.isNaN(ms) && ms > 1500000000000) {
      return formatDateTime(new Date(ms));
    }
  }
  return page.createdAt || page.updatedAt || "기록 없음";
}

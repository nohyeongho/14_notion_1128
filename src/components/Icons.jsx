import React from "react";

// [설계 의도]
// 컬러 이모지 대신 Apple SF Symbols 스타일의 균일한 선 굵기(1.75) 단색 SVG 아이콘을 사용해
// UI 전체의 시각적 잡음을 줄이고 가독성과 완성도를 극대화한다.
const baseProps = {
  width: 17,
  height: 17,
  viewBox: "0 0 24 24",
  fill: "none",
  stroke: "currentColor",
  strokeWidth: 1.75,
  strokeLinecap: "round",
  strokeLinejoin: "round",
  "aria-hidden": true
};

export const IconSearch = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="11" cy="11" r="7" />
    <path d="m20 20-3.5-3.5" />
  </svg>
);

export const IconHome = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M3 10.5 12 3l9 7.5" />
    <path d="M5 9.5V20a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1V9.5" />
  </svg>
);

export const IconChat = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M21 12a8.5 8.5 0 0 1-12.3 7.6L3 21l1.4-4.7A8.5 8.5 0 1 1 21 12Z" />
  </svg>
);

export const IconCalendar = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="4" width="18" height="17" rx="2.5" />
    <path d="M8 2v4M16 2v4M3 10h18" />
  </svg>
);

export const IconPlus = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M12 5v14M5 12h14" />
  </svg>
);

export const IconEdit = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M12 20h9" />
    <path d="M16.5 3.5a2.1 2.1 0 0 1 3 3L7 19l-4 1 1-4Z" />
  </svg>
);

export const IconLibrary = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M4 19.5v-15A2.5 2.5 0 0 1 6.5 2H20v20H6.5a2.5 2.5 0 0 1 0-5H20" />
  </svg>
);

export const IconInbox = (p) => (
  <svg {...baseProps} {...p}>
    <polyline points="22 12 16 12 14 15 10 15 8 12 2 12" />
    <path d="M5.45 5.11 2 12v6a2 2 0 0 0 2 2h16a2 2 0 0 0 2-2v-6l-3.45-6.89A2 2 0 0 0 16.76 4H7.24a2 2 0 0 0-1.79 1.11z" />
  </svg>
);

export const IconCheckSquare = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="4" />
    <path d="m8.5 12.5 2.5 2.5 4.5-5" />
  </svg>
);

export const IconBoard = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="4" width="5" height="16" rx="1.5" />
    <rect x="10" y="4" width="5" height="11" rx="1.5" />
    <rect x="17" y="4" width="4" height="14" rx="1.5" />
  </svg>
);

export const IconTable = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M3 10h18M9 10v10M15 10v10" />
  </svg>
);

export const IconList = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M8 6h13M8 12h13M8 18h13M3 6h.01M3 12h.01M3 18h.01" />
  </svg>
);

export const IconMenu = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M4 6h16M4 12h16M4 18h16" />
  </svg>
);

export const IconClose = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M18 6 6 18M6 6l12 12" />
  </svg>
);

export const IconShare = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M10 13a5 5 0 0 0 7.54.54l3-3a5 5 0 0 0-7.07-7.07l-1.72 1.71" />
    <path d="M14 11a5 5 0 0 0-7.54-.54l-3 3a5 5 0 0 0 7.07 7.07l1.71-1.71" />
  </svg>
);

export const IconStar = ({ filled = false, ...p }) => (
  <svg {...baseProps} fill={filled ? "currentColor" : "none"} {...p}>
    <polygon points="12 2 15.09 8.26 22 9.27 17 14.14 18.18 21.02 12 17.77 5.82 21.02 7 14.14 2 9.27 8.91 8.26 12 2" />
  </svg>
);

export const IconSun = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="12" r="4" />
    <path d="M12 2v2M12 20v2M4.93 4.93l1.41 1.41M17.66 17.66l1.41 1.41M2 12h2M20 12h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41" />
  </svg>
);

export const IconMoon = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z" />
  </svg>
);

// 핀(고정) 아이콘: 편집 도구 상단 고정/해제 토글용
export const IconPin = ({ filled = false, ...p }) => (
  <svg {...baseProps} fill={filled ? "currentColor" : "none"} {...p}>
    <path d="M12 17v5" />
    <path d="M9 10.76a2 2 0 0 1-1.11 1.79l-1.78.9A2 2 0 0 0 5 15.24V16a1 1 0 0 0 1 1h12a1 1 0 0 0 1-1v-.76a2 2 0 0 0-1.11-1.79l-1.78-.9A2 2 0 0 1 15 10.76V7a1 1 0 0 1 1-1 2 2 0 0 0 0-4H8a2 2 0 0 0 0 4 1 1 0 0 1 1 1z" />
  </svg>
);

export const IconSparkles = (p) => (
  <svg {...baseProps} {...p}>
    <path d="m12 3-1.9 5.8a2 2 0 0 1-1.3 1.3L3 12l5.8 1.9a2 2 0 0 1 1.3 1.3L12 21l1.9-5.8a2 2 0 0 1 1.3-1.3L21 12l-5.8-1.9a2 2 0 0 1-1.3-1.3Z" />
  </svg>
);

export const IconMic = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="9" y="2" width="6" height="12" rx="3" />
    <path d="M5 10a7 7 0 0 0 14 0M12 17v5M8 22h8" />
  </svg>
);

export const IconTrash = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M3 6h18M8 6V4h8v2M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6" />
  </svg>
);

export const IconImage = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2.5" />
    <circle cx="8.5" cy="8.5" r="1.5" />
    <path d="m21 15-5-5L5 21" />
  </svg>
);

export const IconSmile = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M8 14s1.5 2 4 2 4-2 4-2M9 9h.01M15 9h.01" />
  </svg>
);

export const IconLock = (p) => (
  <svg {...baseProps} width={13} height={13} {...p}>
    <rect x="5" y="11" width="14" height="10" rx="2" />
    <path d="M8 11V7a4 4 0 0 1 8 0v4" />
  </svg>
);

export const IconRotateCcw = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M3 12a9 9 0 1 0 3-6.7L3 8" />
    <path d="M3 3v5h5" />
  </svg>
);

// 앞으로 되돌리기(Redo) 아이콘
export const IconRotateCw = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M21 12a9 9 0 1 1-3-6.7L21 8" />
    <path d="M21 3v5h-5" />
  </svg>
);

export const IconChevronDown = (p) => (
  <svg {...baseProps} width={14} height={14} {...p}>
    <path d="m6 9 6 6 6-6" />
  </svg>
);

export const IconChevronLeft = (p) => (
  <svg {...baseProps} width={16} height={16} {...p}>
    <path d="m15 18-6-6 6-6" />
  </svg>
);

export const IconChevronRight = (p) => (
  <svg {...baseProps} width={16} height={16} {...p}>
    <path d="m9 18 6-6-6-6" />
  </svg>
);

export const IconDownload = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="7 10 12 15 17 10" />
    <line x1="12" y1="15" x2="12" y2="3" />
  </svg>
);

export const IconUpload = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M21 15v4a2 2 0 0 1-2 2H5a2 2 0 0 1-2-2v-4" />
    <polyline points="17 8 12 3 7 8" />
    <line x1="12" y1="3" x2="12" y2="15" />
  </svg>
);

export const IconSliders = (p) => (
  <svg {...baseProps} {...p}>
    <line x1="4" y1="7" x2="20" y2="7" />
    <line x1="4" y1="17" x2="20" y2="17" />
    <circle cx="9" cy="7" r="2" fill="currentColor" stroke="none" />
    <circle cx="15" cy="17" r="2" fill="currentColor" stroke="none" />
  </svg>
);

export const IconGallery = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="3" width="8" height="8" rx="1.5" />
    <rect x="13" y="3" width="8" height="8" rx="1.5" />
    <rect x="3" y="13" width="8" height="8" rx="1.5" />
    <rect x="13" y="13" width="8" height="8" rx="1.5" />
  </svg>
);

export const IconTimeline = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="4" width="18" height="16" rx="2" />
    <path d="M7 9h6M10 14h7" />
  </svg>
);

export const IconMoreHorizontal = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="5" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="12" cy="12" r="1.5" fill="currentColor" stroke="none" />
    <circle cx="19" cy="12" r="1.5" fill="currentColor" stroke="none" />
  </svg>
);

export const IconEye = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M2 12s3.5-6 10-6 10 6 10 6-3.5 6-10 6-10-6-10-6Z" />
    <circle cx="12" cy="12" r="2.5" />
  </svg>
);

// 차트 아이콘 (시계 모양 — Notion 스타일)
export const IconChart = (p) => (
  <svg {...baseProps} {...p}>
    <circle cx="12" cy="12" r="9" />
    <path d="M12 7v5l3.5 3.5" />
  </svg>
);

// 피드 아이콘 (카드 스택 형태)
export const IconFeed = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="4" y="3" width="16" height="6" rx="1.5" />
    <rect x="4" y="12" width="16" height="3" rx="1" />
    <rect x="4" y="18" width="16" height="3" rx="1" />
  </svg>
);

// 지도 아이콘
export const IconMap = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M1 6v16l7-4 8 4 7-4V2l-7 4-8-4-7 4Z" />
    <path d="M8 2v16M16 6v16" />
  </svg>
);

// 필터 아이콘
export const IconFilter = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M22 3H2l8 9.46V19l4 2v-8.54Z" />
  </svg>
);

// 정렬 아이콘
export const IconSort = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M11 5h10M11 9h7M11 13h4" />
    <path d="m3 17 4 4 4-4M7 21V3" />
  </svg>
);

// 번개 아이콘 (자동화)
export const IconZap = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M13 2 3 14h9l-1 8 10-12h-9l1-8Z" />
  </svg>
);

// 링크 해제 아이콘
export const IconUnlink = (p) => (
  <svg {...baseProps} {...p}>
    <path d="M15 7h2a5 5 0 0 1 0 10h-2M9 17H7a5 5 0 0 1 0-10h2" />
  </svg>
);

// 레이아웃 아이콘 (그리드)
export const IconLayout = (p) => (
  <svg {...baseProps} {...p}>
    <rect x="3" y="3" width="18" height="18" rx="2" />
    <path d="M3 9h18M9 21V9" />
  </svg>
);

// 전체화면 아이콘 (활성 상태에 따라 확대/축소 전환)
export const IconMaximize = ({ active = false, ...p }) => (
  <svg {...baseProps} {...p}>
    {active ? (
      <path d="M8 3v3a2 2 0 0 1-2 2H3m18 0h-3a2 2 0 0 1-2-2V3m0 18v-3a2 2 0 0 1 2-2h3M3 16h3a2 2 0 0 1 2 2v3" />
    ) : (
      <path d="M8 3H5a2 2 0 0 0-2 2v3m18 0V5a2 2 0 0 0-2-2h-3m0 18h3a2 2 0 0 0 2-2v-3M3 16v3a2 2 0 0 0 2 2h3" />
    )}
  </svg>
);

// 펜(필기 메모장) 아이콘
export const IconPenTool = (p) => (
  <svg {...baseProps} {...p}>
    <path d="m12 19 7-7 3 3-7 7-3-3z" />
    <path d="m18 13-1.5-7.5L2 2l3.5 14.5L13 18l5-5z" />
    <path d="m2 2 7.586 7.586" />
    <circle cx="11" cy="11" r="2" />
  </svg>
);

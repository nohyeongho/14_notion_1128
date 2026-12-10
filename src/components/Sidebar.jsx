import React from "react";
import {
  IconCalendar,
  IconChat,
  IconCheckSquare,
  IconClose,
  IconEdit,
  IconHome,
  IconInbox,
  IconLibrary,
  IconMoon,
  IconPenTool,
  IconPlus,
  IconRotateCcw,
  IconSearch,
  IconSun
} from "./Icons";

function getPageDisplayTitle(page) {
  if (page.title && page.title.trim()) return page.title.trim();
  if (page.plainText && page.plainText.trim()) {
    return page.plainText.trim().split("\n")[0].slice(0, 24);
  }
  const firstText = (page.blocks || []).find((b) => b.text && b.text.trim())?.text?.trim();
  if (firstText) return firstText.slice(0, 24);
  return "새 페이지";
}

export default function Sidebar({
  isOpen,
  isCollapsed,
  activeRoute,
  pages,
  unreadCount,
  isDark,
  onCloseMobile,
  onNavigate,
  onCreateNewPage,
  onCreateNewChat,
  onOpenSearch,
  onOpenInbox,
  onToggleTheme,
  onResetAll
}) {
  const favorites = pages.filter((p) => p.favorite);
  const lhqPages = pages.filter((p) => p.space === "L HQ");
  const pmPages = pages.filter((p) => p.space === "Product Management");
  const privatePages = pages.filter((p) => p.space === "Private");

  const isRouteActive = (type, id = null) =>
    activeRoute.type === type && (id === null || activeRoute.id === id);

  return (
    <>
      <div
        className={`sidebar-backdrop ${isOpen ? "open" : ""}`}
        aria-hidden="true"
        onClick={onCloseMobile}
      />
      <aside
        className={`sidebar ${isOpen ? "open" : ""} ${isCollapsed ? "collapsed" : ""}`}
        aria-label="워크스페이스 사이드바"
      >
        <div className="sidebar-header">
          <button
            type="button"
            className="workspace-badge"
            onClick={() => onNavigate({ type: "home" })}
            title="L 워크스페이스 홈으로 이동"
          >
            <span className="ws-avatar" aria-hidden="true">L</span>
            <span>L</span>
          </button>
          <div style={{ display: "flex", alignItems: "center" }}>
            <button
              type="button"
              className="icon-btn"
              onClick={onOpenInbox}
              aria-label="수신함 열기"
              title="수신함"
            >
              <IconInbox />
              {unreadCount > 0 && <span className="badge-dot" aria-label={`읽지 않은 알림 ${unreadCount}개`} />}
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onCreateNewPage}
              aria-label="새 페이지 만들기"
              title="새 페이지"
            >
              <IconEdit />
            </button>
            <button
              type="button"
              className="icon-btn"
              onClick={onCloseMobile}
              aria-label="사이드바 닫기"
              title="사이드바 닫기"
            >
              <IconClose />
            </button>
          </div>
        </div>

        <div className="sidebar-search-wrap">
          <button type="button" className="sidebar-search-btn" onClick={onOpenSearch}>
            <span style={{ display: "inline-flex", alignItems: "center", gap: "7px" }}>
              <IconSearch width={15} height={15} />
              <span>검색 또는 질문</span>
            </span>
            <span className="kbd-hint">Ctrl+K</span>
          </button>
        </div>

        <div className="sidebar-quick-tabs" role="tablist" aria-label="사이드바 탐색">
          <button
            type="button"
            role="tab"
            aria-selected={isRouteActive("home")}
            className={`quick-tab-btn ${isRouteActive("home") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "home" })}
          >
            <IconHome width={15} height={15} />
            <span>홈</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRouteActive("chat")}
            className={`quick-tab-btn ${isRouteActive("chat") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "chat" })}
          >
            <IconChat width={15} height={15} />
            <span>채팅</span>
          </button>
          <button
            type="button"
            role="tab"
            aria-selected={isRouteActive("meetings")}
            className={`quick-tab-btn ${isRouteActive("meetings") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "meetings" })}
          >
            <IconCalendar width={15} height={15} />
            <span>회의</span>
          </button>
        </div>

        <nav className="sidebar-nav" aria-label="사이드바 메뉴">
          <button type="button" className="nav-item" onClick={onCreateNewPage}>
            <IconEdit width={16} height={16} />
            <span className="nav-item-label">새 페이지</span>
          </button>
          <button type="button" className="nav-item" onClick={onCreateNewChat}>
            <IconChat width={16} height={16} />
            <span className="nav-item-label">새 채팅</span>
          </button>
          <button
            type="button"
            className={`nav-item ${isRouteActive("library") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "library" })}
          >
            <IconLibrary width={16} height={16} />
            <span className="nav-item-label">라이브러리</span>
          </button>
          <button
            type="button"
            className={`nav-item ${isRouteActive("notepad") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "notepad" })}
          >
            <IconPenTool width={16} height={16} />
            <span className="nav-item-label">필기 메모장</span>
          </button>
          <button
            type="button"
            className={`nav-item ${isRouteActive("calendar") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "calendar" })}
          >
            <IconCalendar width={16} height={16} />
            <span className="nav-item-label">달력</span>
          </button>

          {favorites.length > 0 && (
            <>
              <div className="nav-section-title">즐겨찾기</div>
              {favorites.map((p) => (
                <button
                  key={`fav-${p.id}`}
                  type="button"
                  className={`nav-item ${isRouteActive("page", p.id) ? "active" : ""}`}
                  onClick={() => onNavigate({ type: "page", id: p.id })}
                >
                  <span aria-hidden="true">{p.icon || "📄"}</span>
                  <span className="nav-item-label">{getPageDisplayTitle(p)}</span>
                </button>
              ))}
            </>
          )}

          <div className="nav-section-title">팀스페이스</div>
          <div className="nav-group-header">L HQ</div>
          <button
            type="button"
            className={`nav-item indented ${isRouteActive("tasks") ? "active" : ""}`}
            onClick={() => onNavigate({ type: "tasks" })}
          >
            <IconCheckSquare width={16} height={16} />
            <span className="nav-item-label">작업</span>
          </button>
          {lhqPages.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`nav-item indented ${isRouteActive("page", p.id) ? "active" : ""}`}
              onClick={() => onNavigate({ type: "page", id: p.id })}
            >
              <span aria-hidden="true">{p.icon || "📄"}</span>
              <span className="nav-item-label">{getPageDisplayTitle(p)}</span>
            </button>
          ))}

          <div className="nav-group-header" style={{ marginTop: "8px" }}>Product Management</div>
          {pmPages.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`nav-item indented ${isRouteActive("page", p.id) ? "active" : ""}`}
              onClick={() => onNavigate({ type: "page", id: p.id })}
            >
              <span aria-hidden="true">{p.icon || "📄"}</span>
              <span className="nav-item-label">{getPageDisplayTitle(p)}</span>
            </button>
          ))}

          <div className="nav-section-title">
            <span>개인 페이지</span>
            <button
              type="button"
              className="icon-btn"
              style={{ minWidth: "28px", minHeight: "28px" }}
              onClick={onCreateNewPage}
              aria-label="개인 페이지 추가"
            >
              <IconPlus width={14} height={14} />
            </button>
          </div>
          {privatePages.map((p) => (
            <button
              key={p.id}
              type="button"
              className={`nav-item ${isRouteActive("page", p.id) ? "active" : ""}`}
              onClick={() => onNavigate({ type: "page", id: p.id })}
            >
              <span aria-hidden="true">{p.icon || "📄"}</span>
              <span className="nav-item-label">{getPageDisplayTitle(p)}</span>
            </button>
          ))}
        </nav>

        <div className="sidebar-footer">
          <button
            type="button"
            className="theme-pill-btn"
            onClick={onToggleTheme}
            aria-label="라이트/다크 테마 전환"
          >
            {isDark ? <IconSun width={15} height={15} /> : <IconMoon width={15} height={15} />}
            <span>{isDark ? "라이트 모드" : "다크 모드"}</span>
          </button>
          <button
            type="button"
            className="theme-pill-btn"
            onClick={onResetAll}
            title="초기 샘플 데이터로 복원"
          >
            <IconRotateCcw width={14} height={14} />
            <span>초기화</span>
          </button>
        </div>
      </aside>
    </>
  );
}

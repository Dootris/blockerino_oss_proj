// src/features/todo/assets.js
// Todo 화면 그래픽 에셋 (TODO_ASSETS): 경로는 여기서만 require하고, 컴포넌트는 키로만 참조한다
// - 원본: assets/images/todo/ (픽셀아트 png, 크기는 주석)
// - 공통 에셋(로고·상태 칸·아이콘 버튼 프레임·티켓·달력 아이콘 등)은 LOBBY_ASSETS를 쓴다
// - React Native에는 9-slice가 없어서 폭이 바뀌는 패널·할 일 줄·날짜 칸·막대는 View로 그린다
//   (task_row, panel_main, panel_section은 쓰지 않음)
export const TODO_ASSETS = {
	tabActive: require("../../../assets/images/todo/tab_active.png"), // 160×48 (선택된 탭, 캘린더 선택 칸과 같은 그림)
	tabNormal: require("../../../assets/images/todo/tab_normal.png"), // 160×48
	addButton: require("../../../assets/images/todo/btn_add.png"), // 460×100 보라
	card: require("../../../assets/images/todo/panel_card.png"), // 320×180 (왼쪽 카드·통계 카드 공통)
	checkboxEmpty: require("../../../assets/images/todo/checkbox_empty.png"), // 48×48
	checkboxChecked: require("../../../assets/images/todo/checkbox_checked.png"), // 48×48
	progressFrame: require("../../../assets/images/todo/progress_frame.png"), // 300×32
	progressBg: require("../../../assets/images/todo/progress_bg.png"), // 280×24
	progressFill: require("../../../assets/images/todo/progress_fill.png"), // 280×24 초록
	// 64×48 작업 규모 태그 (글자 포함)
	sizeTags: {
		S: require("../../../assets/images/todo/tag_s.png"),
		M: require("../../../assets/images/todo/tag_m.png"),
		L: require("../../../assets/images/todo/tag_l.png"),
	},
	// 48×48 아이콘
	icons: {
		block: require("../../../assets/images/todo/icon_block.png"),
		more: require("../../../assets/images/todo/icon_more.png"),
		star: require("../../../assets/images/todo/icon_star.png"),
		chevronLeft: require("../../../assets/images/todo/icon_chevron_left.png"),
		chevronRight: require("../../../assets/images/todo/icon_chevron_right.png"),
		chart: require("../../../assets/images/todo/icon_chart.png"),
		growth: require("../../../assets/images/todo/icon_growth.png"),
		reward: require("../../../assets/images/todo/icon_reward.png"),
		target: require("../../../assets/images/todo/icon_target.png"),
		close: require("../../../assets/images/todo/icon_close.png"), // X (헤더 닫기 버튼)
	},
};

// src/features/lobby/assets.js
// 로비 그래픽 에셋 (LOBBY_ASSETS): 경로는 여기서만 require하고, 컴포넌트는 키로만 참조한다
// - 원본: assets/images/lobby/ (픽셀아트 png, 크기는 주석)
// - 버튼·패널 프레임에는 글자·아이콘이 없다. 글자·아이콘은 컴포넌트가 위에 얹는다
// - 눌림 상태 이미지는 없다 (PixelImageButton이 코드로 표현)
export const LOBBY_ASSETS = {
	roomBg: require("../../../assets/images/lobby/room_bg.png"), // 1672×941 방 배경 (책장·트로피·광물 포함)
	// 1672×941 날씨별 방 배경 (room_bg와 같은 구도, 창밖·조명만 다름). 키는 features/weather/domain/weather.js의 WeatherType
	weatherBg: {
		sunny: require("../../../assets/images/lobby/weather/sunny.webp"),
		rainy: require("../../../assets/images/lobby/weather/rainy.webp"),
		windy: require("../../../assets/images/lobby/weather/windy.webp"),
		cloudy: require("../../../assets/images/lobby/weather/cloudy.webp"),
	},
	logo: require("../../../assets/images/lobby/logo.png"), // 525×131 로고 (글자 포함)
	statusPanel: require("../../../assets/images/lobby/status_panel.png"), // 280×64 상태 칸
	iconButton: require("../../../assets/images/lobby/btn_icon.png"), // 72×72 정사각 버튼
	sidebarButton: require("../../../assets/images/lobby/sidebar_btn.png"), // 240×80
	sidebarButtonActive: require("../../../assets/images/lobby/sidebar_btn_active.png"), // 240×80 (밝은 색)
	badge: require("../../../assets/images/lobby/badge.png"), // 32×32 빨간 배지 (빈 원)
	playButton: require("../../../assets/images/lobby/btn_play.png"), // 460×100 보라
	todoButton: require("../../../assets/images/lobby/btn_todo.png"), // 340×120 초록
	modeButton: require("../../../assets/images/lobby/btn_mode.png"), // 240×80 모달 안 버튼
	modalFrame: require("../../../assets/images/lobby/modal_frame.png"), // 640×420 (위 가운데 제목 판)
	speechBubble: require("../../../assets/images/lobby/speech_bubble.png"), // 64×64 곡괭이 말풍선
	cats: {
		explorer: require("../../../assets/images/lobby/cat_explorer.png"), // 512×512
		gray: require("../../../assets/images/lobby/cat_gray.png"),
		black: require("../../../assets/images/lobby/cat_black.png"),
	},
	// 48×48 아이콘
	icons: {
		home: require("../../../assets/images/lobby/icon_home.png"),
		check: require("../../../assets/images/lobby/icon_check.png"),
		trophy: require("../../../assets/images/lobby/icon_trophy.png"),
		slider: require("../../../assets/images/lobby/icon_slider.png"), // 설정 (톱니 아이콘이 없어서 대신 사용)
		mountain: require("../../../assets/images/lobby/icon_mountain.png"),
		calendar: require("../../../assets/images/lobby/icon_calendar.png"),
		pickaxe: require("../../../assets/images/lobby/icon_pickaxe.png"),
		infinity: require("../../../assets/images/lobby/icon_infinity.png"),
		ticket: require("../../../assets/images/lobby/icon_ticket.png"),
	},
};

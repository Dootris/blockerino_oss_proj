// src/features/lobby/assets.js
// 로비 그래픽 에셋 매핑 (LOBBY_ASSETS)
// - 지금은 실제 픽셀아트 png가 없어서 전부 null → 각 컴포넌트가 View 블록/픽셀 격자로 임시 표현을 그린다
// - png가 생기면 해당 키에 require만 넣으면 그 레이어/아이콘이 이미지로 바뀐다. 예:
//     wall: require("../../../assets/images/lobby/wall.png"),
// - 권장 크기는 1920x1080 기준 화면에서 차지하는 크기 (픽셀아트는 정수배로 키우므로 1/2, 1/4로 그려도 됨)
export const LOBBY_ASSETS = {
	// 방 배경 레이어 (LobbyBackground). 각 레이어는 화면 비율(%) 박스에 늘려서 그린다
	background: {
		wall: null, // 벽 + 천장 들보 (1920x700)
		floor: null, // 나무 바닥 (1920x390)
		window: null, // 아치 창문 + 창밖 노을 (340x450)
		lightBeam: null, // 창문 빛줄기 (반투명 png, 300x430)
		rug: null, // 러그 (960x130)
		lantern: null, // 매달린 랜턴 (64x96)
		desk: null, // 책상 + 소품 (350x170)
		chair: null, // 의자 (100x180)
		bed: null, // 침대 (380x260)
		banner: null, // 고양이 깃발 (120x260)
		wallMap: null, // 벽에 붙은 곡괭이 지도 (170x170)
		bookcaseRight: null, // 오른쪽 책장 (150x260)
		crystal: null, // 매달린 수정 (40x80)
		plant: null, // 화분·덩굴 (120x120)
		rocks: null, // 바위 + 광석 더미 (260x200)
		crate: null, // 나무 상자 (170x150)
	},
	// 상태바·사이드바·버튼 아이콘 (LobbyIcon). 없으면 domain/pixelArt.js 격자로 그림
	icons: {
		logo: null, // 곡괭이 로고 (48x48)
		depth: null, // 산 (32x32)
		date: null, // 달력 (32x32)
		todo: null, // 체크 클립보드 (32x32)
		home: null, // 집 (32x32)
		collectibles: null, // 트로피 (32x32)
		settings: null, // 톱니 (32x32)
		list: null, // To-do 목록 (32x32)
		unlimitMode: null, // 무한 (32x32)
		stageMode: null, // 티켓 (32x32)
		gem: null, // 보석 (32x32)
		orb: null, // 수정구 (32x32)
	},
	// 수집품 진열장 선반 (CollectibleShelf, 240x360)
	shelf: null,
	// 캐릭터 말풍선 (CharacterDisplay, 64x64)
	speechBubble: null,
};

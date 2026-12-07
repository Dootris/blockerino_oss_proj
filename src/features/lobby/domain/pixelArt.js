// src/features/lobby/domain/pixelArt.js
// 임시 픽셀 아이콘 (순수 데이터)
// - pixels: 같은 길이의 문자열 배열. 한 글자 = 한 칸, "."은 투명
// - palette: 글자 → 색
// - 실제 아이콘 png가 생기면 LOBBY_ASSETS.icons의 같은 키에 넣으면 이 격자 대신 이미지가 쓰인다
import { lobbyColors as L, pixelColors as C } from "../../../shared/utils/Color";

// 한 줄을 같은 글자끼리 묶음 → [{ char, length }] (그릴 View 수를 줄이려고)
export function toRuns(row) {
	const runs = [];
	for (const char of row) {
		const last = runs[runs.length - 1];
		if (last && last.char === char) last.length += 1;
		else runs.push({ char, length: 1 });
	}
	return runs;
}

// 격자가 올바른지 (모든 줄 길이가 같고, 쓰인 글자가 전부 palette에 있음)
export function isValidPixelArt({ pixels, palette }) {
	if (!Array.isArray(pixels) || pixels.length === 0) return false;
	const width = pixels[0].length;
	return pixels.every((row) => row.length === width && [...row].every((ch) => ch === "." || palette[ch] != null));
}

export const PIXEL_ICONS = {
	// 곡괭이 (로고)
	logo: {
		pixels: [
			"..hhhhh..",
			".hh.w.hh.",
			"hh..w..hh",
			"h...w...h",
			"....w....",
			"....w....",
			"....w....",
			"....w....",
			"....w....",
		],
		palette: { h: L.metal, w: L.handle },
	},
	// 산 (누적 깊이)
	depth: {
		pixels: [
			"....w....",
			"...wwh...",
			"..hhhhh..",
			".hhhhhhh.",
			"hhhhhhhhh",
		],
		palette: { w: C.white, h: L.metal },
	},
	// 달력 (날짜)
	date: {
		pixels: [
			".r....r.",
			"rrrrrrrr",
			"wwwwwwww",
			"wdwdwdww",
			"wwwwwwww",
			"wdwdwdww",
			"wwwwwwww",
		],
		palette: { r: L.crystalRed, w: L.paper, d: L.beamDark },
	},
	// 체크 클립보드 (남은 할 일)
	todo: {
		pixels: [
			"..kkkk..",
			"wwwwwwww",
			"wwwwwwgw",
			"wwwwwgww",
			"wgwwgwww",
			"wwggwwww",
			"wwwwwwww",
		],
		palette: { k: L.handle, w: L.paper, g: C.greenDark },
	},
	// 집 (로비)
	home: {
		pixels: [
			"...rr...",
			"..rrrr..",
			".rrrrrr.",
			"rrrrrrrr",
			".wwwwww.",
			".wwddww.",
			".wwddww.",
			".wwddww.",
		],
		palette: { r: L.crystalRed, w: L.paper, d: L.beam },
	},
	// 목록 클립보드 (To-do 메뉴)
	list: {
		pixels: [
			"..kkkk..",
			"wwwwwwww",
			"wdwddddw",
			"wwwwwwww",
			"wdwddddw",
			"wwwwwwww",
			"wdwddddw",
			"wwwwwwww",
		],
		palette: { k: L.handle, w: L.paper, d: L.beamDark },
	},
	// 트로피 (수집품)
	collectibles: {
		pixels: [
			".yyyyyy.",
			"yyyyyyyy",
			"y.yyyy.y",
			".yyyyyy.",
			"..yyyy..",
			"...yy...",
			"..yyyy..",
			".dddddd.",
		],
		palette: { y: C.gold, d: L.beam },
	},
	// 톱니 (설정)
	settings: {
		pixels: [
			"...hh...",
			".hhhhhh.",
			".hh..hh.",
			"hh....hh",
			"hh....hh",
			".hh..hh.",
			".hhhhhh.",
			"...hh...",
		],
		palette: { h: L.metal },
	},
	// 무한 (무한 모드)
	unlimitMode: {
		pixels: [
			".hh...hh.",
			"h..h.h..h",
			"h...h...h",
			"h..h.h..h",
			".hh...hh.",
		],
		palette: { h: C.white },
	},
	// 티켓 (스테이지 모드)
	stageMode: {
		pixels: [
			"yyyyyyyyy",
			"yyydyyyyy",
			".yyyyyyy.",
			".yydyyyy.",
			"yyyyyyyyy",
			"yyydyyyyy",
		],
		palette: { y: C.gold, d: L.beam },
	},
	// 보석 (진열장)
	gem: {
		pixels: [
			".bbbbb.",
			"bwbbbbb",
			"bbbbbbb",
			".bbbbb.",
			"..bbb..",
			"...b...",
		],
		palette: { b: L.crystalBlue, w: C.white },
	},
	// 수정구 (진열장)
	orb: {
		pixels: [
			"..ppp..",
			".pwppp.",
			"ppppppp",
			"ppppppp",
			".ppppp.",
			"..ddd..",
			".ddddd.",
		],
		palette: { p: L.crystalPurple, w: C.white, d: L.beam },
	},
};

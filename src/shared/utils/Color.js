export const cssColors = {
    brightNiceRed: "#FF3333",
    pink: "#FF00FF",
    green: "#00FF00",
    pitchBlack: "#000000",
    spaceGray: "rgb(90, 90, 90)"
}

// 픽셀 광산 톤 공용 팔레트 (투두 화면·메뉴 공통)
export const pixelColors = {
    bg: "#1F1726",
    panel: "#2A2030",
    inset: "#1A1420",
    wood: "#7A4A26",
    woodMid: "#5A3A22",
    woodDark: "#1A0F08",
    headerBg: "#2A1C14",
    buttonDark: "#3A2A1E",
    stud: "#E8BE73",
    line: "#4A3654",
    text: "#F2E6C8",
    textDark: "#2A1C14",
    sub: "#B8A9BF",
    gold: "#F2B93B",
    green: "#5BB83A",
    greenDark: "#2E5E1C",
    orange: "#F59E5B",
    white: "#FFFFFF",
}

// 투두 카테고리 색 (태그·비율 바)
export const categoryColors = {
    "공부": "#6FA8DC",
    "과제": "#F59E5B",
    "운동": "#5BB83A",
    "일상": "#C79BE0",
    "AI": "#4FD1C5",
    "미분류": "#7A6B85",
}

// 메인 로비 전용 색 (아늑한 나무 방 + 노을 창문 + 고양이)
export const lobbyColors = {
    // 방
    wall: "#3E2418",
    wallLight: "#4A2C1C",
    wallLine: "#2A170E",
    beam: "#5A3520",
    beamDark: "#26150C",
    floor: "#8A5530",
    floorAlt: "#7A4A28",
    floorLine: "#4A2A16",
    // 창밖 노을
    skyTop: "#5E4A8A",
    skyMid: "#B9658E",
    skyLow: "#F08A5D",
    skySun: "#F9C86A",
    mountain: "#4B3A6E",
    mountainNear: "#3A2C56",
    lightBeam: "rgba(255, 214, 140, 0.10)",
    // 러그·조명
    rug: "#8E2E36",
    rugBorder: "#C8584A",
    rugInner: "#6E1E28",
    lanternMetal: "#2A1C14",
    lanternGlow: "#FFD27A",
    lanternHalo: "rgba(255, 200, 110, 0.16)",
    // 가구·소품
    bookRed: "#A63A3A",
    bookBlue: "#3E6E9E",
    bookGreen: "#4E8A4A",
    bookYellow: "#D9A441",
    bedSheet: "#E8E0D0",
    bedBlanket: "#A8323A",
    bedBlanketLine: "#7A1E26",
    banner: "#9E2A34",
    bannerTrim: "#D9A441",
    paper: "#D8C29A",
    paperDark: "#A88A5E",
    leaf: "#4E8A3A",
    leafDark: "#2E5E22",
    crystalBlue: "#6FC8F2",
    crystalPurple: "#B58AF2",
    crystalRed: "#F26A5A",
    crystalCyan: "#7AF2E0",
    rock: "#6A6478",
    rockDark: "#45405A",
    metal: "#B8B8C8",
    metalDark: "#6E6E80",
    handle: "#9A6A3A",
    // UI
    purple: "#7A4FB0",
    purpleDark: "#3E2466",
    purpleLight: "#A57AD8",
    badgeRed: "#D83A3A",
    statusBg: "rgba(42, 28, 20, 0.92)",
    backdrop: "rgba(0, 0, 0, 0.6)",
    shadow: "rgba(0, 0, 0, 0.35)",
    disabled: "#5A5060",
    letterbox: "#1A0F0A", // 로비 캔버스 바깥 (배경과 어울리는 어두운 갈색)
    // 고양이 (임시 픽셀 캐릭터)
    catOutline: "#2A1C14",
    catOrange: "#E8873A",
    catCream: "#FFF1DC",
    catPink: "#F4A3B4",
    catEye: "#1A0F08",
    catGray: "#9A98A8",
    catGrayLight: "#E4E2EA",
    catBlack: "#34303E",
    catBlackLight: "#D8D2E0",
    catBlackOutline: "#0E0B12",
    goggleFrame: "#8A5A2B",
    goggleLens: "#9AD8F0",
    goggleStrap: "#4A2E1E",
    scarf: "#C8323C",
}

export function hslToRgb({ h, s, l }) {
    'worklet';
    const f = (n) => {
        const k = (n + h / 30) % 12;
        const a = s * Math.min(l, 1 - l);
        return Math.round(255 * (l - a * Math.max(-1, Math.min(k - 3, 9 - k, 1))));
    };
    return { r: f(0), g: f(8), b: f(4) };
}

export function rgbToHsl({ r, g, b }) {
    'worklet';
    r /= 255, g /= 255, b /= 255;
    const max = Math.max(r, g, b), min = Math.min(r, g, b);
    let h = 0, s, l = (max + min) / 2;

    if (max !== min) {
        const d = max - min;
        s = l > 0.5 ? d / (2 - max - min) : d / (max + min);
        switch (max) {
            case r: h = (g - b) / d + (g < b ? 6 : 0); break;
            case g: h = (b - r) / d + 2; break;
            case b: h = (r - g) / d + 4; break;
        }
        h *= 60;
    } else {
        s = 0;
    }

    return { h, s, l };
}

export function colorToHex(color) {
    'worklet';
    if (color == null) {
        return '#000000';
    }

    const toHex = (value) => {
        const clamped = Math.max(0, Math.min(255, value));
        return clamped.toString(16).padStart(2, '0');
    };

    return `#${toHex(color.r)}${toHex(color.g)}${toHex(color.b)}`;
}

export function colorLerp(a, b, t) {
    const lerp = (a, b, t) => {
      return a + (b - a) * t;
    };
    return {
      r: lerp(a.r, b.r, t),
      g: lerp(a.g, b.g, t),
      b: lerp(a.b, b.b, t),
    };
  }
  
  
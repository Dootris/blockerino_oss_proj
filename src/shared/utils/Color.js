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

// 메인 로비 전용 색 (그림은 에셋 png, 여기는 코드로 그리는 부분만)
export const lobbyColors = {
    letterbox: "#1A0F0A", // 로비 캔버스 바깥 (배경과 어울리는 어두운 갈색)
    backdrop: "rgba(0, 0, 0, 0.6)", // 모달 뒤 딤
    toastBg: "rgba(42, 28, 20, 0.92)", // 준비 중 안내
    selectedGlow: "rgba(255, 220, 140, 0.35)", // 캐릭터 선택 카드 강조
}

// Todo 화면 전용 색 (양피지 패널 위 글자·테두리. 패널·줄·막대는 View로 그린다)
export const todoColors = {
    frame: "#3A2414", // 패널·줄 바깥 테두리 (진한 갈색)
    wood: "#7A4A26", // 패널 나무 테두리
    woodLight: "#9A6236",
    parchment: "#F3D7A6", // 패널 안쪽
    parchmentDark: "#E6C38B", // 칸·입력창 배경
    row: "#FBE8C6", // 할 일 줄
    rowDone: "#E8D6B4", // 완료한 줄
    shadow: "rgba(58, 36, 20, 0.45)", // 오프셋 그림자
    ink: "#3B2414", // 본문 글자
    inkSub: "#7A5A3E", // 보조 글자
    inkFaint: "#A88A6A", // 흐린 글자 (완료·비활성)
    accent: "#7B4F9E", // 보라 (선택·강조)
    accentLight: "#E3D0F0",
    today: "#D9822B", // 오늘 표시
    danger: "#B8432F", // 마감 지남·삭제
    good: "#3F8F2A", // 완료
    dim: "rgba(26, 15, 10, 0.55)", // 모달 뒤 딤 (캔버스 안)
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
  
  
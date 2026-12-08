// src/features/todo/components/TodoUi.jsx
// Todo 화면 공통 작은 부품 (View로 그리는 픽셀 테두리 + 고정 크기 에셋)
// - 폭이 바뀌는 것(패널·버튼·칸)은 View: 3px 진한 갈색 테두리 + 아래·오른쪽 오프셋 그림자
// - 고정 비율 에셋(카드·아이콘·태그)은 PixelImage로 원본 비율대로
// - 크기 배율: TodoScale 안(패널 내용)은 PANEL_SCALE배, 밖(모달)은 1배. 부품은 useTodoStyles()로 맞는 스타일을 쓴다
import { createContext, useContext } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { TODO_ASSETS } from "../assets";
import { FONT, PANEL_FONT, PANEL_SCALE } from "../domain/layout";

const ScaleContext = createContext(1);

// 이 안의 Todo 부품을 scale배 크기로 그린다
export function TodoScale({ scale, children }) {
  return <ScaleContext.Provider value={scale}>{children}</ScaleContext.Provider>;
}

function useTodoStyles() {
  return stylesFor(useContext(ScaleContext));
}

// 나무 테두리 큰 패널 (absolute box로 놓는다)
export function Panel({ box, children }) {
  const { s } = useTodoStyles();
  return (
    <View style={[s.panelOuter, { left: box.x, top: box.y, width: box.width, height: box.height }]}>
      <View style={s.panelInner}>{children}</View>
    </View>
  );
}

// panel_card(320×180) 배경 카드. width/height는 원본 비율에 가깝게 넘길 것
export function Card({ width, height, style, children }) {
  const { s } = useTodoStyles();
  return (
    <View style={[{ width, height }, style]}>
      <PixelImage source={TODO_ASSETS.card} width={width} height={height} style={StyleSheet.absoluteFill} />
      <View style={s.cardInner}>{children}</View>
    </View>
  );
}

// View 테두리 칸 (섹션·목록 영역)
export function Section({ style, children }) {
  const { s } = useTodoStyles();
  return <View style={[s.section, style]}>{children}</View>;
}

// 글자 버튼. tone: "plain" | "primary" | "danger", active: 선택됨
export function Btn({ label, onPress, tone = "plain", active = false, disabled = false, style, textStyle, accessibilityLabel }) {
  const { s } = useTodoStyles();
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      accessibilityRole="button"
      accessibilityLabel={accessibilityLabel ?? label}
      accessibilityState={{ disabled, selected: active }}
      style={({ pressed }) => [
        s.btn,
        tone === "primary" && s.btnPrimary,
        tone === "danger" && s.btnDanger,
        active && s.btnActive,
        disabled && s.btnDisabled,
        pressed && s.pressed,
        style,
      ]}
    >
      <Text
        numberOfLines={1}
        style={[s.btnText, (tone !== "plain" || active) && s.btnTextLight, disabled && s.btnTextDisabled, textStyle]}
      >
        {label}
      </Text>
    </Pressable>
  );
}

// 여러 개 중 하나 고르기 (월간/주간, 일간/주간/월간, 우선순위 등)
export function Segment({ options, value, onChange, itemStyle }) {
  const { s } = useTodoStyles();
  return (
    <View style={s.segment}>
      {options.map((o) => (
        <Btn
          key={o.key}
          label={o.label}
          active={o.key === value}
          onPress={() => onChange(o.key)}
          style={[s.segmentItem, itemStyle]}
          accessibilityLabel={o.a11y ?? o.label}
        />
      ))}
    </View>
  );
}

// 48×48 아이콘 버튼
// size: 아이콘 크기 (없으면 40 × 배율)
export function IconButton({ icon, size, onPress, label, disabled = false, style }) {
  const { s, k } = useTodoStyles();
  const iconSize = size ?? Math.round(40 * k);
  return (
    <Pressable
      onPress={onPress}
      disabled={disabled}
      hitSlop={6}
      accessibilityRole="button"
      accessibilityLabel={label}
      accessibilityState={{ disabled }}
      style={({ pressed }) => [s.iconBtn, disabled && s.iconBtnDisabled, pressed && s.pressed, style]}
    >
      <PixelImage source={icon} width={iconSize} height={iconSize} />
    </Pressable>
  );
}

// ‹ 라벨 › 기간 이동
export function PeriodNav({ label, onPrev, onNext, prevDisabled = false, nextDisabled = false, prevLabel = "이전", nextLabel = "다음", width }) {
  const { s } = useTodoStyles();
  return (
    <View style={s.periodNav}>
      <IconButton icon={TODO_ASSETS.icons.chevronLeft} onPress={onPrev} disabled={prevDisabled} label={prevLabel} />
      <Text style={[s.periodLabel, width != null && { width }]} numberOfLines={1}>
        {label}
      </Text>
      <IconButton icon={TODO_ASSETS.icons.chevronRight} onPress={onNext} disabled={nextDisabled} label={nextLabel} />
    </View>
  );
}

// 데이터가 없을 때 문구
export function EmptyText({ children, style }) {
  const { s } = useTodoStyles();
  return <Text style={[s.empty, style]}>{children}</Text>;
}

// k: 배율, f: 그 배율의 글자 크기
const makeUi = (k, f) =>
  StyleSheet.create({
    text: { fontSize: f.body, fontWeight: "800", color: T.ink },
    small: { fontSize: f.small, fontWeight: "700", color: T.inkSub },
    title: { fontSize: f.title, fontWeight: "900", color: T.ink },
    row: { flexDirection: "row", alignItems: "center" },
    input: {
      height: Math.round(54 * k),
      paddingHorizontal: Math.round(14 * k),
      fontSize: f.body,
      fontWeight: "700",
      color: T.ink,
      backgroundColor: T.row,
      borderWidth: 3,
      borderColor: T.frame,
    },
  });

const makeStyles = (k, f) =>
  StyleSheet.create({
    panelOuter: {
      position: "absolute",
      backgroundColor: T.wood,
      borderWidth: 4,
      borderColor: T.frame,
      padding: 10,
      shadowColor: "#000",
      shadowOffset: { width: 6, height: 6 },
      shadowOpacity: 0.45,
      shadowRadius: 0,
    },
    panelInner: { flex: 1, backgroundColor: T.parchment, borderWidth: 3, borderColor: T.frame },
    cardInner: { flex: 1, paddingHorizontal: Math.round(22 * k), paddingVertical: Math.round(16 * k) },
    section: {
      backgroundColor: T.parchmentDark,
      borderWidth: 3,
      borderColor: T.frame,
    },
    btn: {
      minHeight: Math.round(48 * k),
      paddingHorizontal: Math.round(14 * k),
      alignItems: "center",
      justifyContent: "center",
      backgroundColor: T.row,
      borderWidth: 3,
      borderColor: T.frame,
      borderBottomWidth: 6,
    },
    btnPrimary: { backgroundColor: T.accent },
    btnDanger: { backgroundColor: T.danger },
    btnActive: { backgroundColor: T.accent },
    btnDisabled: { opacity: 0.45 },
    btnText: { fontSize: f.small, fontWeight: "900", color: T.ink },
    btnTextLight: { color: "#FFF4DD" },
    btnTextDisabled: { color: T.inkSub },
    pressed: { transform: [{ translateY: 2 }], opacity: 0.85 },
    segment: { flexDirection: "row", gap: Math.round(6 * k) },
    segmentItem: { minWidth: Math.round(90 * k) },
    iconBtn: { alignItems: "center", justifyContent: "center", padding: 2 },
    iconBtnDisabled: { opacity: 0.3 },
    periodNav: { flexDirection: "row", alignItems: "center", gap: Math.round(6 * k) },
    periodLabel: { fontSize: f.title, fontWeight: "900", color: T.ink, textAlign: "center" },
    empty: { fontSize: f.body, fontWeight: "700", color: T.inkSub, textAlign: "center", lineHeight: Math.round(34 * k) },
  });

// 배율은 1(모달)과 PANEL_SCALE(패널 안) 두 가지만 쓴다
const fontsFor = (k) => (k === PANEL_SCALE ? PANEL_FONT : FONT);

// 배율별 스타일은 한 번만 만든다
const cache = new Map();
function stylesFor(k) {
  if (!cache.has(k)) {
    const f = fontsFor(k);
    cache.set(k, { k, ui: makeUi(k, f), s: makeStyles(k, f) });
  }
  return cache.get(k);
}

// ui: 모달 기준(1배), panelUi: 패널 안(PANEL_SCALE배). 둘 다 글자·입력칸 공통 스타일
export const ui = stylesFor(1).ui;
export const panelUi = stylesFor(PANEL_SCALE).ui;

// src/features/todo/components/TodoUi.jsx
// Todo 화면 공통 작은 부품 (View로 그리는 픽셀 테두리 + 고정 크기 에셋)
// - 폭이 바뀌는 것(패널·버튼·칸)은 View: 3px 진한 갈색 테두리 + 아래·오른쪽 오프셋 그림자
// - 고정 비율 에셋(카드·아이콘·태그)은 PixelImage로 원본 비율대로
import { Pressable, StyleSheet, Text, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { TODO_ASSETS } from "../assets";
import { FONT } from "../domain/layout";

// 나무 테두리 큰 패널 (absolute box로 놓는다)
export function Panel({ box, children }) {
  return (
    <View style={[s.panelOuter, { left: box.x, top: box.y, width: box.width, height: box.height }]}>
      <View style={s.panelInner}>{children}</View>
    </View>
  );
}

// panel_card(320×180) 배경 카드. width/height는 원본 비율에 가깝게 넘길 것
export function Card({ width, height, style, children }) {
  return (
    <View style={[{ width, height }, style]}>
      <PixelImage source={TODO_ASSETS.card} width={width} height={height} style={StyleSheet.absoluteFill} />
      <View style={s.cardInner}>{children}</View>
    </View>
  );
}

// View 테두리 칸 (섹션·목록 영역)
export function Section({ style, children }) {
  return <View style={[s.section, style]}>{children}</View>;
}

// 글자 버튼. tone: "plain" | "primary" | "danger", active: 선택됨
export function Btn({ label, onPress, tone = "plain", active = false, disabled = false, style, textStyle, accessibilityLabel }) {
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
export function IconButton({ icon, size = 40, onPress, label, disabled = false, style }) {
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
      <PixelImage source={icon} width={size} height={size} />
    </Pressable>
  );
}

// ‹ 라벨 › 기간 이동
export function PeriodNav({ label, onPrev, onNext, prevDisabled = false, nextDisabled = false, prevLabel = "이전", nextLabel = "다음", width }) {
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
  return <Text style={[s.empty, style]}>{children}</Text>;
}

export const ui = StyleSheet.create({
  text: { fontSize: FONT.body, fontWeight: "800", color: T.ink },
  small: { fontSize: FONT.small, fontWeight: "700", color: T.inkSub },
  title: { fontSize: FONT.title, fontWeight: "900", color: T.ink },
  row: { flexDirection: "row", alignItems: "center" },
  input: {
    height: 54,
    paddingHorizontal: 14,
    fontSize: FONT.body,
    fontWeight: "700",
    color: T.ink,
    backgroundColor: T.row,
    borderWidth: 3,
    borderColor: T.frame,
  },
});

const s = StyleSheet.create({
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
  cardInner: { flex: 1, paddingHorizontal: 22, paddingVertical: 16 },
  section: {
    backgroundColor: T.parchmentDark,
    borderWidth: 3,
    borderColor: T.frame,
  },
  btn: {
    minHeight: 48,
    paddingHorizontal: 14,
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
  btnText: { fontSize: FONT.small, fontWeight: "900", color: T.ink },
  btnTextLight: { color: "#FFF4DD" },
  btnTextDisabled: { color: T.inkSub },
  pressed: { transform: [{ translateY: 2 }], opacity: 0.85 },
  segment: { flexDirection: "row", gap: 6 },
  segmentItem: { minWidth: 90 },
  iconBtn: { alignItems: "center", justifyContent: "center", padding: 2 },
  iconBtnDisabled: { opacity: 0.3 },
  periodNav: { flexDirection: "row", alignItems: "center", gap: 6 },
  periodLabel: { fontSize: FONT.title, fontWeight: "900", color: T.ink, textAlign: "center" },
  empty: { fontSize: FONT.body, fontWeight: "700", color: T.inkSub, textAlign: "center", lineHeight: 34 },
});

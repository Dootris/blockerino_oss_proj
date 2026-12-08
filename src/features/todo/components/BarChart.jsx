// src/features/todo/components/BarChart.jsx
// 막대그래프 (View로 직접 그림, 차트 라이브러리 없음)
// - DailyBars: 날짜별 세로 막대. 7개 이하면 요일·날짜, 많으면(월간) 1일과 5일 간격만 날짜를 쓴다
// - CategoryBars: 카테고리별 가로 막대
import { StyleSheet, Text, View } from "react-native";
import { categoryColors, todoColors as T } from "@/src/shared/utils/Color";
import { weekdayOf } from "@/src/shared/utils/date";
import { PANEL_FONT as FONT, px } from "../domain/layout";

const WEEKDAYS_KO = ["일", "월", "화", "수", "목", "금", "토"];

// data: [{ date, count }], height: 막대 영역 높이, todayKey: 오늘 막대 강조
export function DailyBars({ data, height, todayKey }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  const few = data.length <= 7;
  return (
    <View style={s.daily} accessibilityRole="image" accessibilityLabel={data.map((d) => `${d.date} ${d.count}개`).join(", ")}>
      {data.map((d) => {
        const day = Number(d.date.slice(8));
        const showLabel = few || day === 1 || day % 5 === 0;
        const isToday = d.date === todayKey;
        return (
          <View key={d.date} style={s.dailyCol}>
            <Text style={[s.value, d.count === 0 && s.zero]} numberOfLines={1}>
              {few || d.count > 0 ? d.count : ""}
            </Text>
            <View style={[s.track, { height }]}>
              <View
                style={[
                  s.bar,
                  few ? s.barWide : s.barThin,
                  { height: (height * d.count) / max },
                  isToday && s.barToday,
                ]}
              />
            </View>
            {/* 월간은 칸이 좁아서 글자 칸을 칸보다 넓게 두고 가운데 맞춤 (잘리지 않게)
                웹에서 numberOfLines는 폭을 부모 폭으로 제한해서 "1…"로 잘리므로 쓰지 않는다 */}
            <Text style={[s.axis, !few && s.axisWide, isToday && s.axisToday]}>
              {few ? WEEKDAYS_KO[weekdayOf(d.date)] : showLabel ? day : ""}
            </Text>
            {few && <Text style={s.axisSub}>{`${d.date.slice(5, 7)}.${d.date.slice(8)}`}</Text>}
          </View>
        );
      })}
    </View>
  );
}

// data: [{ category, count }]
export function CategoryBars({ data }) {
  const max = Math.max(1, ...data.map((d) => d.count));
  return (
    <View style={s.cats}>
      {data.map((d) => (
        <View key={d.category} style={s.catRow} accessibilityLabel={`${d.category} ${d.count}개`}>
          <Text style={s.catName} numberOfLines={1}>
            {d.category}
          </Text>
          <View style={s.catTrack}>
            <View style={[s.catBar, { width: `${(d.count / max) * 100}%`, backgroundColor: categoryColors[d.category] }]} />
          </View>
          <Text style={s.catCount}>{d.count}개</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  daily: { flexDirection: "row", alignItems: "flex-end", justifyContent: "space-around" },
  dailyCol: { flex: 1, alignItems: "center", overflow: "visible" },
  value: { fontSize: FONT.small, fontWeight: "900", color: T.ink, height: px(28) },
  zero: { color: T.inkFaint },
  track: { justifyContent: "flex-end", alignItems: "center", alignSelf: "stretch" },
  bar: { backgroundColor: T.wood, borderWidth: 2, borderColor: T.frame, borderBottomWidth: 0 },
  barWide: { width: px(44) },
  barThin: { width: "70%" },
  barToday: { backgroundColor: T.accent },
  axis: { fontSize: FONT.small, fontWeight: "900", color: T.ink, marginTop: px(4), height: px(28) },
  axisWide: { width: px(44), textAlign: "center" },
  axisToday: { color: T.accent },
  axisSub: { fontSize: FONT.small, fontWeight: "700", color: T.inkSub },
  cats: { gap: 12 },
  catRow: { flexDirection: "row", alignItems: "center", gap: px(10) },
  catName: { width: px(76), fontSize: FONT.small, fontWeight: "900", color: T.ink },
  catTrack: { flex: 1, height: px(22), backgroundColor: T.row, borderWidth: 2, borderColor: T.frame },
  catBar: { height: "100%" },
  catCount: { width: px(56), textAlign: "right", fontSize: FONT.small, fontWeight: "900", color: T.ink },
});

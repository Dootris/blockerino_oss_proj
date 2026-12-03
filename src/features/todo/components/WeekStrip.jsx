// 최근 7일 달성 스트립 (달성한 날은 금 블럭, 못 한 날은 흐린 돌 블럭)
import { Image, StyleSheet, Text, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";
import { TILE } from "@/src/shared/components/PixelLayout";

export default function WeekStrip({ days, todayKey }) {
  return (
    <View style={s.weekRow}>
      {days.map((day) => (
        <View key={day.date} style={s.weekDay}>
          <View style={[s.weekCell, day.achieved && s.weekCellDone]}>
            <Image source={day.achieved ? TILE.gold : TILE.stone} style={[s.weekImg, !day.achieved && s.weekImgOff]} />
          </View>
          <Text style={[s.weekLabel, day.date === todayKey && s.weekLabelToday]}>{Number(day.date.slice(8))}</Text>
        </View>
      ))}
    </View>
  );
}

const s = StyleSheet.create({
  weekRow: { flexDirection: "row", gap: 6, marginTop: 10 },
  weekDay: { flex: 1, alignItems: "center", gap: 4 },
  weekCell: {
    width: "100%",
    aspectRatio: 1,
    backgroundColor: C.inset,
    borderWidth: 3,
    borderColor: C.line,
    alignItems: "center",
    justifyContent: "center",
  },
  weekCellDone: { borderColor: C.gold },
  weekImg: { width: "80%", height: "80%" },
  weekImgOff: { opacity: 0.25 },
  weekLabel: { fontSize: 11, color: C.sub },
  weekLabelToday: { color: C.text, fontWeight: "900" },
});

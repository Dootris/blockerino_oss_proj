// src/features/record/components/RecordScreen.jsx
// 기록 탭: 연속 달성일, 최근 7일 달성 스트립, 최고 점수, 완료한 할 일 총 개수
import React, { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import { useAtomValue } from "jotai";
import { completionLogAtom, useGameLink } from "@/src/state/useGameLink";
import { totalCompleted } from "@/src/features/todo/domain/streak";
import { getBestScore } from "@/src/infrastructure/Storage";
import { GameModeType } from "@/src/features/state/useAppState";
import { toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import Frame from "@/src/shared/components/PixelFrame";
import { AppHeader, Stat, SurfaceStrip, TabBar } from "@/src/shared/components/PixelLayout";
import WeekStrip from "@/src/features/todo/components/WeekStrip";

const MODES = [
	{ mode: GameModeType.Classic, label: "클래식" },
	{ mode: GameModeType.Chaos, label: "카오스" },
];

export default function RecordScreen({ onNavigate }) {
	const { currentStreak, bestStreak, isTodayAchieved, themeLevel, last7Days } = useGameLink();
	const completionLog = useAtomValue(completionLogAtom);
	const [bestScores, setBestScores] = useState({});

	useEffect(() => {
		let cancelled = false;
		Promise.all(MODES.map(({ mode }) => getBestScore(mode)))
			.then((scores) => {
				if (cancelled) return;
				const next = {};
				MODES.forEach(({ mode }, i) => (next[mode] = scores[i]));
				setBestScores(next);
			})
			.catch((e) => console.warn("최고 점수 불러오기 실패", e));
		return () => {
			cancelled = true;
		};
	}, []);

	const total = completionLog == null ? "-" : String(totalCompleted(completionLog));
	const scoreText = (mode) => (bestScores[mode] == null ? "-" : String(bestScores[mode]));

	return (
		<View style={s.screen}>
			<AppHeader badgeLabel="지층" badgeValue={`${themeLevel}단계`} />
			<SurfaceStrip />

			<ScrollView contentContainerStyle={s.content}>
				<Frame>
					<Text style={s.title}>기록</Text>
					<View style={s.statsRow}>
						<Stat label="연속 달성" value={String(currentStreak)} unit="일" valueColor={C.orange} />
						<View style={s.statDivider} />
						<Stat label="최고 연속" value={String(bestStreak)} unit="일" />
						<View style={s.statDivider} />
						<Stat label="완료한 할 일" value={total} unit="개" valueColor={C.green} />
					</View>
				</Frame>

				<Frame>
					<View style={s.cardHead}>
						<Text style={s.cardTitle}>최근 7일</Text>
						<Text style={[s.cardSub, isTodayAchieved && s.cardSubDone]}>
							{isTodayAchieved ? "오늘 달성!" : "오늘 아직 미달성"}
						</Text>
					</View>
					<WeekStrip days={last7Days} todayKey={toDateKey(Date.now())} />
				</Frame>

				<Frame>
					<Text style={[s.cardTitle, s.cardTitleGap]}>최고 점수</Text>
					<View style={s.statsRow}>
						{MODES.map(({ mode, label }, i) => (
							<React.Fragment key={mode}>
								{i > 0 && <View style={s.statDivider} />}
								<Stat label={label} value={scoreText(mode)} valueColor={C.gold} />
							</React.Fragment>
						))}
					</View>
				</Frame>
			</ScrollView>

			<TabBar active="record" onNavigate={onNavigate} />
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: C.bg },
	content: { padding: 16, gap: 18, paddingBottom: 24 },
	title: { fontSize: 22, fontWeight: "900", color: C.text, marginBottom: 12 },
	cardHead: { flexDirection: "row", justifyContent: "space-between", alignItems: "center" },
	cardTitle: { fontSize: 16, fontWeight: "900", color: C.text },
	cardTitleGap: { marginBottom: 12 },
	cardSub: { fontSize: 13, fontWeight: "700", color: C.sub },
	cardSubDone: { color: C.green },
	statsRow: { flexDirection: "row", alignItems: "center" },
	statDivider: { width: 2, height: 40, backgroundColor: C.line },
});

// src/features/record/components/RecordScreen.jsx
// 기록 화면: 연속 달성일, 최근 7일 달성 스트립, 최고 점수, 완료한 할 일 총 개수
// - 공통 헤더의 "기록" 버튼으로 페이지 위에 띄우고, 닫기로 닫는다
// - "최고 기록" 버튼으로 기존 HighScoresMenu(모드별 상위 10개)를 연다
import React, { useEffect, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import { useAtomValue } from "jotai";
import { completionLogAtom, useGameLink } from "@/src/state/useGameLink";
import { totalCompleted } from "@/src/features/todo/domain/streak";
import { getBestScore } from "@/src/infrastructure/Storage";
import { GameModeType } from "@/src/features/state/useAppState";
import { toDateKey } from "@/src/shared/utils/date";
import { pixelColors as C } from "@/src/shared/utils/Color";
import Frame from "@/src/shared/components/PixelFrame";
import { Stat } from "@/src/shared/components/PixelLayout";
import WeekStrip from "@/src/features/todo/components/WeekStrip";

const MODES = [
	{ mode: GameModeType.Classic, label: "클래식" },
	{ mode: GameModeType.Chaos, label: "카오스" },
];

export default function RecordScreen({ onClose, onOpenHighScores }) {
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
			<View style={s.topBar}>
				<Text style={s.topTitle}>기록</Text>
				<Text style={s.topSub}>지층 {themeLevel}단계</Text>
				<Pressable style={s.topButton} onPress={onClose} accessibilityRole="button" accessibilityLabel="기록 닫기">
					<Text style={s.topButtonText}>닫기</Text>
				</Pressable>
			</View>

			<ScrollView contentContainerStyle={s.content}>
				<Frame>
					<Text style={s.title}>연속 달성</Text>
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
					<Pressable
						style={s.highScoresButton}
						onPress={onOpenHighScores}
						accessibilityRole="button"
						accessibilityLabel="최고 기록 전체 보기"
					>
						<Text style={s.highScoresText}>최고 기록 (상위 10개) 보기</Text>
					</Pressable>
				</Frame>
			</ScrollView>
		</View>
	);
}

const s = StyleSheet.create({
	screen: { flex: 1, width: "100%", maxWidth: 480, alignSelf: "center", backgroundColor: C.bg },
	topBar: {
		height: 64,
		paddingHorizontal: 16,
		flexDirection: "row",
		alignItems: "center",
		gap: 10,
		backgroundColor: C.headerBg,
		borderBottomWidth: 3,
		borderColor: C.woodDark,
	},
	topTitle: { fontSize: 24, fontWeight: "900", color: C.text },
	topSub: { flex: 1, fontSize: 13, fontWeight: "700", color: C.gold },
	topButton: {
		height: 40,
		paddingHorizontal: 14,
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
		justifyContent: "center",
	},
	topButtonText: { fontSize: 15, fontWeight: "900", color: C.text },
	highScoresButton: {
		marginTop: 14,
		height: 44,
		backgroundColor: C.gold,
		borderWidth: 3,
		borderColor: C.woodDark,
		alignItems: "center",
		justifyContent: "center",
	},
	highScoresText: { fontSize: 15, fontWeight: "900", color: C.textDark },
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

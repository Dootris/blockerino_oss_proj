// src/features/pages/components/MainPages.jsx
// 게임·상점 화면: [게임] [상점] 두 페이지를 가로로 나열하고 좌우 스와이프·하단 탭바로 이동
// - 탭바의 TODO 버튼은 최상위 Todo 화면(RootScreenType.TODO)으로 이동한다
// - 가로 ScrollView + pagingEnabled (웹에서는 CSS scroll-snap으로 동작)
// - 게임 페이지에서는 스와이프를 끈다 (블럭 드래그와 충돌). 나갈 때는 하단 탭바로만
// - 페이지를 벗어나도 Game은 언마운트하지 않는다 (진행 중인 판 유지)
// - 공통 헤더(로고 + 보유 골드 + 기록·설정 버튼) / 지표면 띠 / 하단 탭바는 여기서 한 번만 그린다
//   기록·설정은 AppState 스택에 올려 페이지 위에 띄운다 (app/index.jsx가 그림)
import React, { useEffect, useLayoutEffect, useRef, useState } from "react";
import { Pressable, ScrollView, StyleSheet, Text, View } from "react-native";
import Game from "@/src/features/game/components/Game";
import GameStartPanel from "@/src/features/game/components/GameStartPanel";
import InfiniteGame from "@/src/features/game/components/InfiniteGame";
import ShopScreen from "@/src/features/shop/components/ShopScreen";
import { GameModeType, MenuStateType, PAGES, PageType, useAppState, usePages, useRootScreen } from "@/src/features/state/useAppState";
import { useEquippedSkin, useWallet } from "@/src/state/useWallet";
import { AppHeader, SurfaceStrip, TabBar } from "@/src/shared/components/PixelLayout";
import { pixelColors as C } from "@/src/shared/utils/Color";

// 스크롤이 멈췄다고 보는 시간 (onMomentumScrollEnd가 웹에서 안 와서 onScroll + 타이머로 판정)
const SCROLL_SETTLE_MS = 120;

export default function MainPages() {
	const { page, setPage, gameMode, gameSession, startGame } = usePages();
	const [ appState, , appendAppState ] = useAppState();
	// 이미 떠 있으면 다시 쌓지 않음
	const openOverlay = (type) => {
		if (!appState.containsState(type)) appendAppState(type);
	};
	const { goLobby, goTodo } = useRootScreen();
	const headerRight = (
		<>
			<HeaderButton label="로비" onPress={goLobby} />
			<HeaderButton label="기록" onPress={() => openOverlay(MenuStateType.RECORD)} />
			<HeaderButton label="설정" onPress={() => openOverlay(MenuStateType.OPTIONS)} />
		</>
	);
	const { balance } = useWallet();
	const skin = useEquippedSkin();

	const scrollRef = useRef(null);
	const settleTimer = useRef(null);
	const [size, setSize] = useState({ width: 0, height: 0 });
	const [ready, setReady] = useState(false);
	const index = Math.max(0, PAGES.indexOf(page));
	const isGame = page === PageType.GAME;

	// 페이지가 바뀌면(탭바·게임 시작/종료) 그 위치로 스크롤
	// 처음 한 번은 애니메이션 없이 현재 페이지 위치로 맞춘 다음 보여준다
	// 게임 페이지로 갈 때는 애니메이션 없이 이동: 게임 페이지는 스크롤을 꺼서(웹은 overflow: hidden)
	// 부드러운 스크롤이 중간에 멈춰 두 페이지에 걸쳐 보이는 문제가 있었다
	useLayoutEffect(() => {
		if (size.width === 0) return;
		scrollRef.current?.scrollTo({ x: index * size.width, y: 0, animated: ready && !isGame });
		if (!ready) setReady(true);
		// eslint-disable-next-line react-hooks/exhaustive-deps
	}, [index, size.width]);

	useEffect(() => () => settleTimer.current && clearTimeout(settleTimer.current), []);

	// 스와이프가 멈추면 가장 가까운 페이지를 현재 페이지로
	const handleScroll = (e) => {
		if (size.width === 0) return;
		const x = e.nativeEvent.contentOffset.x;
		if (settleTimer.current) clearTimeout(settleTimer.current);
		settleTimer.current = setTimeout(() => {
			const next = PAGES[Math.min(PAGES.length - 1, Math.max(0, Math.round(x / size.width)))];
			if (next !== page) setPage(next);
		}, SCROLL_SETTLE_MS);
	};

	const handleLayout = (e) => {
		const { width, height } = e.nativeEvent.layout;
		if (width !== size.width || height !== size.height) setSize({ width, height });
	};

	const pageStyle = { width: size.width, height: size.height };

	// 탭바: TODO는 페이지가 아니라 Todo 화면으로 이동
	const handleNavigate = (key) => {
		if (key === PageType.TODO) goTodo();
		else setPage(key);
	};

	return (
		<View style={s.screen}>
			<AppHeader badgeLabel="보유 골드" badgeValue={balance == null ? "-" : `${balance}G`} right={headerRight} />
			{/* 게임 페이지는 판이 세로로 길어서 지표면 띠를 숨긴다 */}
			{!isGame && <SurfaceStrip skin={skin} />}

			<View style={s.pager} onLayout={handleLayout}>
				{size.width > 0 && (
					<ScrollView
						ref={scrollRef}
						horizontal
						pagingEnabled
						scrollEnabled={!isGame}
						showsHorizontalScrollIndicator={false}
						onScroll={handleScroll}
						scrollEventThrottle={32}
						keyboardShouldPersistTaps="handled"
						style={[s.scroll, !ready && s.hidden]}
					>
						<View style={[pageStyle, s.gamePage]}>
							{gameMode ? (
								gameMode === GameModeType.Infinite ? (
									<InfiniteGame key={gameSession} />
								) : (
									<Game key={gameSession} gameMode={gameMode} />
								)
							) : (
								<GameStartPanel onStart={startGame} />
							)}
						</View>
						<View style={pageStyle}>
							<ShopScreen />
						</View>
					</ScrollView>
				)}
			</View>

			<TabBar active={page} onNavigate={handleNavigate} />
		</View>
	);
}

function HeaderButton({ label, onPress }) {
	return (
		<Pressable style={s.headerButton} onPress={onPress} accessibilityRole="button" accessibilityLabel={label}>
			<Text style={s.headerButtonText}>{label}</Text>
		</Pressable>
	);
}

const s = StyleSheet.create({
	headerButton: {
		height: 40,
		paddingHorizontal: 10,
		backgroundColor: C.woodMid,
		borderWidth: 3,
		borderColor: C.woodDark,
		justifyContent: "center",
	},
	headerButtonText: { fontSize: 14, fontWeight: "900", color: C.text },
	screen: { flex: 1, width: "100%", height: "100%", backgroundColor: C.bg },
	pager: { flex: 1, overflow: "hidden" },
	scroll: { flex: 1 },
	hidden: { opacity: 0 },
	gamePage: { backgroundColor: "rgba(0, 0, 0, 0.4)" },
});

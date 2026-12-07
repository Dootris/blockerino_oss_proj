// src/features/lobby/components/LobbyBackground.jsx
// 로비 방 배경: 레퍼런스 이미지를 깔지 않고 레이어별로 단색 블록 + 기존 타일 이미지로 그린다
// - 레이어 순서(뒤 → 앞): 벽 → 창문 → 벽 소품(깃발·지도·수정·랜턴) → 바닥 → 러그 → 가구 → 앞쪽 바위·식물
// - 위치는 화면 비율(%)이라 창 크기가 바뀌어도 배치가 유지된다
// - 각 레이어는 LOBBY_ASSETS.background의 키로 png를 넣으면 이미지로 바뀐다
// - 수집품 선반(CollectibleShelf)과 캐릭터는 눌리는 UI라 여기서 그리지 않는다
import { Image, StyleSheet, View } from "react-native";
import { TILE } from "@/src/shared/components/PixelLayout";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import AssetSlot, { PIXELATED } from "./AssetSlot";

const A = LOBBY_ASSETS.background;
const pct = (n) => `${n}%`;

// 부모 기준 % 위치의 단색 블록
function Block({ x, y, w, h, color, style, children }) {
	return (
		<View
			pointerEvents="none"
			style={[{ position: "absolute", left: pct(x), top: pct(y), width: pct(w), height: pct(h), backgroundColor: color }, style]}
		>
			{children}
		</View>
	);
}

// 부모 기준 % 위치의 에셋 자리 (png 있으면 이미지, 없으면 children)
function Slot({ source, x, y, w, h, children }) {
	return (
		<AssetSlot source={source} style={{ position: "absolute", left: pct(x), top: pct(y), width: pct(w), height: pct(h) }}>
			{children}
		</AssetSlot>
	);
}

export default function LobbyBackground() {
	return (
		<View style={s.root} pointerEvents="none">
			<Wall />
			<Slot source={A.window} x={40.5} y={17} w={19} h={44}>
				<WindowPlaceholder />
			</Slot>
			<Slot source={A.banner} x={85} y={11} w={6} h={25}>
				<BannerPlaceholder />
			</Slot>
			<Slot source={A.wallMap} x={71} y={24} w={10} h={18}>
				<WallMapPlaceholder />
			</Slot>
			<HangingCrystal x={33} len={10} color={L.crystalBlue} />
			<HangingCrystal x={59.5} len={8} color={L.crystalRed} />
			<HangingCrystal x={68.5} len={11} color={L.crystalPurple} />
			<HangingCrystal x={71.5} len={15} color={L.crystalCyan} />
			<Slot source={A.plant} x={61} y={7} w={7} h={14}>
				<LeafCluster />
			</Slot>
			<Lantern x={19} y={7} chain={18} />

			<Floor />
			<Slot source={A.lightBeam} x={43} y={44} w={16} h={34}>
				<View style={s.beam} />
			</Slot>
			<Slot source={A.rug} x={25} y={69} w={51} h={12}>
				<RugPlaceholder />
			</Slot>

			<Slot source={A.bookcaseRight} x={92} y={36} w={8} h={25}>
				<BookcasePlaceholder />
			</Slot>
			<Slot source={A.desk} x={61} y={47} w={18} h={17}>
				<DeskPlaceholder />
			</Slot>
			<Slot source={A.chair} x={78} y={47} w={4.5} h={18}>
				<ChairPlaceholder />
			</Slot>
			<Slot source={A.bed} x={81} y={55} w={20} h={26}>
				<BedPlaceholder />
			</Slot>

			<Slot source={A.crate} x={6} y={76} w={10} h={16}>
				<CratePlaceholder />
			</Slot>
			<Slot source={A.rocks} x={0} y={80} w={6} h={20}>
				<RocksPlaceholder />
			</Slot>
			<Slot source={A.rocks} x={89} y={86} w={11} h={14}>
				<RocksPlaceholder />
			</Slot>
			<Slot source={A.plant} x={20} y={38} w={5} h={22}>
				<LeafCluster tall />
			</Slot>
			<Slot source={A.plant} x={82} y={88} w={6} h={12}>
				<LeafCluster />
			</Slot>
		</View>
	);
}

// ── 벽 / 바닥 ─────────────────────────────────────────────

function Wall() {
	return (
		<AssetSlot source={A.wall} style={s.wall}>
			{/* 세로 판자: 번갈아 밝기를 바꾸고 이음매 줄 */}
			{Array.from({ length: 14 }).map((_, i) => (
				<Block key={i} x={i * 7.2} y={0} w={7.2} h={100} color={i % 2 ? L.wallLight : L.wall}>
					<View style={s.plankSeam} />
				</Block>
			))}
			{/* 천장 들보 */}
			<Block x={0} y={0} w={100} h={9} color={L.beamDark} />
			<Block x={0} y={20} w={100} h={4} color={L.beam} style={s.beamEdge} />
			{/* 기둥 */}
			<Block x={13} y={0} w={3} h={100} color={L.beam} style={s.beamEdge} />
			<Block x={86} y={0} w={3} h={100} color={L.beam} style={s.beamEdge} />
		</AssetSlot>
	);
}

function Floor() {
	return (
		<AssetSlot source={A.floor} style={s.floor}>
			{Array.from({ length: 6 }).map((_, i) => (
				<Block key={i} x={0} y={i * (100 / 6)} w={100} h={100 / 6} color={i % 2 ? L.floorAlt : L.floor} style={s.floorRow}>
					{/* 판자 이음매: 줄마다 위치를 엇갈리게 */}
					{[12, 37, 62, 87].map((x) => (
						<Block key={x} x={(x + i * 9) % 100} y={0} w={0.3} h={100} color={L.floorLine} />
					))}
				</Block>
			))}
		</AssetSlot>
	);
}

// ── 창문 (계단식 아치 + 노을) ───────────────────────────────

function WindowPlaceholder() {
	return (
		<View style={s.fill}>
			<Block x={0} y={6} w={100} h={94} color={L.beam} />
			<Block x={14} y={0} w={72} h={10} color={L.beam} />
			<View style={s.sky}>
				<Block x={0} y={0} w={100} h={30} color={L.skyTop} />
				<Block x={0} y={30} w={100} h={20} color={L.skyMid} />
				<Block x={0} y={50} w={100} h={18} color={L.skyLow} />
				<Block x={38} y={52} w={24} h={14} color={L.skySun} />
				{/* 산 실루엣 (계단식) */}
				<Block x={0} y={66} w={100} h={34} color={L.mountain} />
				<Block x={10} y={60} w={30} h={8} color={L.mountain} />
				<Block x={18} y={55} w={12} h={6} color={L.mountain} />
				<Block x={58} y={62} w={34} h={6} color={L.mountain} />
				<Block x={0} y={80} w={100} h={20} color={L.mountainNear} />
				<Block x={30} y={74} w={40} h={8} color={L.mountainNear} />
				{/* 창살 */}
				<Block x={32} y={0} w={4} h={100} color={L.beam} />
				<Block x={64} y={0} w={4} h={100} color={L.beam} />
				<Block x={0} y={46} w={100} h={3} color={L.beam} />
			</View>
			{/* 아치 모서리 가림 (계단) */}
			<Block x={0} y={0} w={30} h={12} color={L.beam} />
			<Block x={0} y={0} w={16} h={22} color={L.beam} />
			<Block x={70} y={0} w={30} h={12} color={L.beam} />
			<Block x={84} y={0} w={16} h={22} color={L.beam} />
			{/* 창틀 아랫단 */}
			<Block x={-4} y={94} w={108} h={6} color={L.beamDark} />
		</View>
	);
}

// ── 벽 소품 ───────────────────────────────────────────────

function BannerPlaceholder() {
	return (
		<View style={s.fill}>
			<Block x={-12} y={0} w={124} h={6} color={L.handle} />
			<Block x={8} y={6} w={84} h={84} color={L.banner} style={s.bannerTrim} />
			{/* 고양이 얼굴 무늬 */}
			<Block x={30} y={30} w={40} h={22} color={L.bannerTrim} />
			<Block x={30} y={24} w={10} h={8} color={L.bannerTrim} />
			<Block x={60} y={24} w={10} h={8} color={L.bannerTrim} />
			<Block x={38} y={38} w={8} h={6} color={L.banner} />
			<Block x={54} y={38} w={8} h={6} color={L.banner} />
			{/* 아래 갈라진 끝 */}
			<Block x={8} y={88} w={30} h={10} color={L.banner} />
			<Block x={62} y={88} w={30} h={10} color={L.banner} />
		</View>
	);
}

function WallMapPlaceholder() {
	return (
		<View style={[s.fill, s.map]}>
			<View style={[s.mapStick, { transform: [{ rotate: "45deg" }] }]} />
			<View style={[s.mapStick, { transform: [{ rotate: "-45deg" }] }]} />
			<Block x={18} y={18} w={28} h={10} color={L.metalDark} style={{ transform: [{ rotate: "-45deg" }] }} />
			<Block x={54} y={18} w={28} h={10} color={L.metalDark} style={{ transform: [{ rotate: "45deg" }] }} />
		</View>
	);
}

// 천장에서 줄로 매달린 수정 (마름모)
function HangingCrystal({ x, len, color }) {
	return (
		<>
			<Block x={x + 0.9} y={0} w={0.25} h={len} color={L.lanternMetal} />
			<AssetSlot source={A.crystal} style={{ position: "absolute", left: pct(x), top: pct(len), width: pct(2), height: pct(4.5) }}>
				<View style={[s.crystal, { backgroundColor: color }]} />
			</AssetSlot>
		</>
	);
}

function Lantern({ x, y, chain }) {
	return (
		<>
			<Block x={x + 1.6} y={y} w={0.3} h={chain} color={L.lanternMetal} />
			<Block x={x - 2} y={y + chain - 2} w={7.5} h={14} color={L.lanternHalo} />
			<Slot source={A.lantern} x={x} y={y + chain} w={3.5} h={9}>
				<View style={s.lantern}>
					<View style={s.lanternGlow} />
				</View>
			</Slot>
		</>
	);
}

function LeafCluster({ tall }) {
	const leaves = tall
		? [[20, 0], [0, 14], [40, 22], [10, 36], [44, 48], [4, 60], [36, 72], [16, 84]]
		: [[30, 0], [0, 20], [56, 18], [20, 40], [60, 52], [8, 62], [36, 70]];
	return (
		<View style={s.fill}>
			{leaves.map(([lx, ly], i) => (
				<Block key={i} x={lx} y={ly} w={tall ? 46 : 40} h={tall ? 14 : 28} color={i % 2 ? L.leafDark : L.leaf} />
			))}
		</View>
	);
}

// ── 바닥 위 ──────────────────────────────────────────────

function RugPlaceholder() {
	return (
		<View style={[s.fill, { backgroundColor: L.rugBorder }]}>
			<Block x={2} y={12} w={96} h={76} color={L.rug} />
			<Block x={6} y={30} w={88} h={40} color={L.rugInner} />
			{[14, 30, 46, 62, 78].map((x) => (
				<Block key={x} x={x} y={40} w={6} h={20} color={L.rugBorder} />
			))}
		</View>
	);
}

function BookcasePlaceholder() {
	return (
		<View style={[s.fill, { backgroundColor: L.beamDark, borderWidth: 4, borderColor: L.beam }]}>
			{[0, 1, 2].map((row) => (
				<View key={row} style={s.bookRow}>
					{[L.bookRed, L.bookBlue, L.bookGreen, L.bookYellow, L.bookRed].map((c, i) => (
						<View key={i} style={[s.book, { backgroundColor: c, height: `${70 + ((i + row) % 3) * 10}%` }]} />
					))}
				</View>
			))}
		</View>
	);
}

function DeskPlaceholder() {
	return (
		<View style={s.fill}>
			{/* 책상 위 소품: 랜턴, 책 더미, 머그 */}
			<Block x={6} y={0} w={12} h={30} color={L.lanternMetal}>
				<Block x={20} y={20} w={60} h={60} color={L.lanternGlow} />
			</Block>
			<Block x={26} y={14} w={22} h={6} color={L.bookBlue} />
			<Block x={24} y={20} w={26} h={6} color={L.bookGreen} />
			<Block x={28} y={26} w={22} h={6} color={L.bookRed} />
			<Block x={56} y={8} w={6} h={24} color={L.bookRed} />
			<Block x={63} y={10} w={5} h={22} color={L.bookYellow} />
			<Block x={78} y={16} w={10} h={16} color={L.bedSheet} />
			{/* 상판 + 서랍 + 다리 */}
			<Block x={0} y={32} w={100} h={10} color={C.wood} style={s.edge} />
			<Block x={54} y={42} w={30} h={40} color={L.beam} style={s.edge} />
			<Block x={64} y={54} w={10} h={4} color={L.bookYellow} />
			<Block x={4} y={42} w={6} h={58} color={L.beam} />
			<Block x={88} y={42} w={6} h={58} color={L.beam} />
		</View>
	);
}

function ChairPlaceholder() {
	return (
		<View style={s.fill}>
			<Block x={10} y={0} w={80} h={50} color={L.beam} style={s.edge} />
			<Block x={0} y={50} w={100} h={12} color={C.wood} style={s.edge} />
			<Block x={6} y={62} w={16} h={38} color={L.beam} />
			<Block x={78} y={62} w={16} h={38} color={L.beam} />
		</View>
	);
}

function BedPlaceholder() {
	return (
		<View style={s.fill}>
			<Block x={0} y={0} w={8} h={100} color={L.beam} style={s.edge} />
			<Block x={8} y={26} w={92} h={52} color={L.bedSheet} />
			<Block x={10} y={16} w={30} h={16} color={L.bedSheet} style={s.edge} />
			<Block x={34} y={34} w={66} h={50} color={L.bedBlanket} />
			{[44, 60, 76, 92].map((x) => (
				<Block key={`v${x}`} x={x} y={34} w={3} h={50} color={L.bedBlanketLine} />
			))}
			{[46, 62, 78].map((y) => (
				<Block key={`h${y}`} x={34} y={y} w={66} h={4} color={L.bedBlanketLine} />
			))}
			<Block x={8} y={84} w={92} h={8} color={L.beam} />
		</View>
	);
}

// ── 앞쪽 소품 (기존 타일 이미지 재사용) ─────────────────────

function CratePlaceholder() {
	return (
		<View style={s.fill}>
			<Image source={TILE.gold} style={[s.crateOre, PIXELATED]} />
			<View style={s.crate}>
				<View style={s.crateSlat} />
			</View>
		</View>
	);
}

function RocksPlaceholder() {
	return (
		<View style={[s.fill, s.rocks]}>
			{[0, 1, 2, 3, 4, 5].map((i) => (
				<Image key={i} source={i === 4 ? TILE.gold : TILE.stone} style={[s.rockTile, PIXELATED]} />
			))}
		</View>
	);
}

const s = StyleSheet.create({
	root: { ...StyleSheet.absoluteFillObject, backgroundColor: L.wall, overflow: "hidden" },
	fill: { position: "absolute", left: 0, top: 0, right: 0, bottom: 0 },
	wall: { position: "absolute", left: 0, top: 0, width: "100%", height: "64%" },
	floor: { position: "absolute", left: 0, top: "64%", width: "100%", height: "36%", borderTopWidth: 4, borderColor: L.beamDark },
	plankSeam: { position: "absolute", left: 0, top: 0, bottom: 0, width: 2, backgroundColor: L.wallLine },
	beamEdge: { borderBottomWidth: 3, borderColor: L.beamDark },
	floorRow: { borderTopWidth: 2, borderColor: L.floorLine },
	edge: { borderWidth: 2, borderColor: L.beamDark },
	sky: { position: "absolute", left: "9%", right: "9%", top: "6%", bottom: "8%", overflow: "hidden" },
	beam: { ...StyleSheet.absoluteFillObject, backgroundColor: L.lightBeam, transform: [{ skewX: "-18deg" }] },
	bannerTrim: { borderWidth: 3, borderColor: L.bannerTrim },
	map: { backgroundColor: L.paper, borderWidth: 3, borderColor: L.paperDark, alignItems: "center", justifyContent: "center" },
	mapStick: { position: "absolute", width: "8%", height: "80%", backgroundColor: L.handle },
	crystal: {
		width: "80%",
		aspectRatio: 1,
		marginTop: "40%",
		marginLeft: "10%",
		borderWidth: 2,
		borderColor: C.white,
		transform: [{ rotate: "45deg" }],
	},
	lantern: { flex: 1, backgroundColor: L.lanternMetal, padding: "18%", borderWidth: 2, borderColor: L.beamDark },
	lanternGlow: { flex: 1, backgroundColor: L.lanternGlow },
	bookRow: { flex: 1, flexDirection: "row", alignItems: "flex-end", gap: 2, paddingHorizontal: 4, borderBottomWidth: 4, borderColor: L.beam },
	book: { flex: 1 },
	crate: { position: "absolute", left: 0, right: 0, top: "30%", bottom: 0, backgroundColor: C.wood, borderWidth: 4, borderColor: L.beamDark, justifyContent: "center" },
	crateSlat: { height: 6, backgroundColor: L.beamDark },
	crateOre: { position: "absolute", left: "30%", top: 0, width: "40%", height: "34%" },
	rocks: { flexDirection: "row", flexWrap: "wrap-reverse", alignContent: "flex-start", overflow: "hidden" },
	rockTile: { width: 40, height: 40 },
});

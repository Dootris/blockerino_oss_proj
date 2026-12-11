// src/features/lobby/components/CharacterSelectModal.jsx
// 캐릭터 선택: 3마리를 나란히 보여주고 현재 선택은 테두리로 강조. 누르면 바로 적용되고 닫힌다(onSelect)
import { useState } from "react";
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import LobbyModal from "./LobbyModal";
import PixelImage from "./PixelImage";

// 640×420 모달 안 좌표
const CARD = { width: 160, height: 210, gap: 22, top: 96 };
const CAT_SIZE = 140;

export default function CharacterSelectModal({ visible, scale, characters, selectedId, gold, isOwned, onSelect, onBuy, onClose }) {
	const [buyTarget, setBuyTarget] = useState(null);

	const handlePress = (character) => {
		if (isOwned(character.id)) {
			onSelect(character.id);
		} else {
			setBuyTarget(character);
		}
	};

	const handleBuy = () => {
		onBuy(buyTarget);
		setBuyTarget(null);
	};

	const handleClose = () => {
		setBuyTarget(null);
		onClose();
	};
	const rowWidth = characters.length * CARD.width + (characters.length - 1) * CARD.gap;
	const left0 = (640 - rowWidth) / 2;
	return (
		<LobbyModal visible={visible} title="캐릭터 선택" scale={scale} onClose={handleClose}>
			{characters.map((c, i) => {
				const selected = c.id === selectedId;
				const owned = isOwned(c.id);
				return (
					<Pressable
						key={c.id}
						onPress={() => handlePress(c)}
						accessibilityRole="radio"
						accessibilityState={{ checked: selected }}
						accessibilityLabel={c.name}
						style={({ pressed }) => [
							s.card,
							{ left: left0 + i * (CARD.width + CARD.gap) },
							selected && s.cardSelected,
							pressed && s.pressed,
						]}
					>
							<View style={!owned && s.locked}>
							<PixelImage source={LOBBY_ASSETS.cats[c.sprite]} width={CAT_SIZE} height={CAT_SIZE} resizeMode="contain" />
						</View>
						<Text style={[s.name, selected && s.nameSelected]} numberOfLines={1}>
							{c.name}
						</Text>
												{!owned && (
							<View style={s.lock} pointerEvents="none">
								<Text style={s.lockText}>🔒 {c.price}G</Text>
							</View>
						)}
						{selected && (
							<View style={s.check} pointerEvents="none">
								<Text style={s.checkText}>선택됨</Text>
							</View>
						)}
					</Pressable>
				);
						})}
			<View style={s.goldBox} pointerEvents="none">
				<Text style={s.goldText}>보유 {gold ?? 0}G</Text>
			</View>
			{buyTarget != null && (
				<BuyConfirm character={buyTarget} gold={gold ?? 0} onBuy={handleBuy} onCancel={() => setBuyTarget(null)} />
			)}
		</LobbyModal>
	);
}

function BuyConfirm({ character, gold, onBuy, onCancel }) {
	const enough = gold >= character.price;

	return (
		<View style={s.confirm}>
			{enough ? (
				<>
					<Text style={s.confirmTitle}>{character.name}</Text>
					<Text style={s.confirmText}>{character.price}G로 해금할까요?</Text>
					<View style={s.confirmButtons}>
						<Pressable style={[s.confirmButton, s.buyButton]} onPress={onBuy}>
							<Text style={s.confirmButtonText}>구매</Text>
						</Pressable>
						<Pressable style={s.confirmButton} onPress={onCancel}>
							<Text style={s.confirmButtonText}>취소</Text>
						</Pressable>
					</View>
				</>
			) : (
				<>
					<Text style={s.confirmTitle}>골드가 부족해요</Text>
					<Text style={s.confirmText}>보유 {gold}G / 필요 {character.price}G</Text>
					<View style={s.confirmButtons}>
						<Pressable style={s.confirmButton} onPress={onCancel}>
							<Text style={s.confirmButtonText}>확인</Text>
						</Pressable>
					</View>
				</>
			)}
		</View>
	);
}

const s = StyleSheet.create({
	card: {
		position: "absolute",
		top: CARD.top,
		width: CARD.width,
		height: CARD.height,
		alignItems: "center",
		justifyContent: "center",
		gap: 6,
		borderWidth: 4,
		borderColor: "transparent",
		borderRadius: 2,
	},
	cardSelected: { borderColor: C.gold, backgroundColor: L.selectedGlow },
	pressed: { transform: [{ translateY: 2 }] },
	name: { fontSize: 20, fontWeight: "900", color: C.textDark },
	nameSelected: { color: C.woodDark },
	check: {
		position: "absolute",
		top: -12,
		right: -8,
		paddingHorizontal: 8,
		paddingVertical: 2,
		backgroundColor: C.woodDark,
		borderWidth: 2,
		borderColor: C.gold,
	},
	checkText: { fontSize: 13, fontWeight: "900", color: C.gold },
		locked: { opacity: 0.35 },
	lock: {
		position: "absolute",
		top: 60,
		paddingHorizontal: 10,
		paddingVertical: 4,
		backgroundColor: C.woodDark,
		borderWidth: 2,
		borderColor: C.gold,
	},
	lockText: { fontSize: 16, fontWeight: "900", color: C.gold },
	goldBox: {
		position: "absolute",
		top: 34,
		right: 40,
		paddingHorizontal: 10,
		paddingVertical: 4,
		backgroundColor: C.woodDark,
		borderWidth: 2,
		borderColor: C.gold,
	},
	goldText: { fontSize: 16, fontWeight: "900", color: C.gold },
	confirm: {
		position: "absolute",
		left: 120,
		top: 110,
		width: 400,
		height: 180,
		alignItems: "center",
		justifyContent: "center",
		backgroundColor: C.panel,
		borderWidth: 4,
		borderColor: C.gold,
	},
	confirmTitle: { fontSize: 24, fontWeight: "900", color: C.gold },
	confirmText: { fontSize: 18, fontWeight: "800", color: C.text, marginTop: 8 },
	confirmButtons: { flexDirection: "row", gap: 12, marginTop: 20 },
	confirmButton: {
		paddingVertical: 8,
		paddingHorizontal: 22,
		backgroundColor: C.buttonDark,
		borderWidth: 3,
		borderColor: C.woodDark,
	},
	buyButton: { backgroundColor: C.greenDark },
	confirmButtonText: { fontSize: 18, fontWeight: "900", color: C.text },
});

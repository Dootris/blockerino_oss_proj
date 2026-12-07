// src/features/lobby/components/CharacterSelectModal.jsx
// 캐릭터 선택: 3마리를 나란히 보여주고 현재 선택은 테두리로 강조. 누르면 바로 적용되고 닫힌다(onSelect)
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import { LOBBY_ASSETS } from "../assets";
import LobbyModal from "./LobbyModal";
import PixelImage from "./PixelImage";

// 640×420 모달 안 좌표
const CARD = { width: 160, height: 210, gap: 22, top: 96 };
const CAT_SIZE = 140;

export default function CharacterSelectModal({ visible, scale, characters, selectedId, onSelect, onClose }) {
	const rowWidth = characters.length * CARD.width + (characters.length - 1) * CARD.gap;
	const left0 = (640 - rowWidth) / 2;
	return (
		<LobbyModal visible={visible} title="캐릭터 선택" scale={scale} onClose={onClose}>
			{characters.map((c, i) => {
				const selected = c.id === selectedId;
				return (
					<Pressable
						key={c.id}
						onPress={() => onSelect(c.id)}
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
						<PixelImage source={LOBBY_ASSETS.cats[c.sprite]} width={CAT_SIZE} height={CAT_SIZE} resizeMode="contain" />
						<Text style={[s.name, selected && s.nameSelected]} numberOfLines={1}>
							{c.name}
						</Text>
						{selected && (
							<View style={s.check} pointerEvents="none">
								<Text style={s.checkText}>선택됨</Text>
							</View>
						)}
					</Pressable>
				);
			})}
		</LobbyModal>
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
});

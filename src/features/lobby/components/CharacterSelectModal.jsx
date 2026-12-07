// src/features/lobby/components/CharacterSelectModal.jsx
// 캐릭터 선택: 카드를 누르면 바로 적용되고 로비로 돌아간다
import { Pressable, StyleSheet, Text, View } from "react-native";
import { lobbyColors as L, pixelColors as C } from "@/src/shared/utils/Color";
import CharacterSprite from "./CharacterSprite";
import LobbyModal from "./LobbyModal";

export default function CharacterSelectModal({ visible, characters, selectedId, onSelect, onClose }) {
	return (
		<LobbyModal visible={visible} title="캐릭터 선택" onClose={onClose}>
			<View style={s.grid}>
				{characters.map((c) => {
					const selected = c.id === selectedId;
					return (
						<Pressable
							key={c.id}
							onPress={() => onSelect(c.id)}
							accessibilityRole="radio"
							accessibilityState={{ checked: selected }}
							accessibilityLabel={c.name}
							style={({ pressed }) => [s.card, selected && s.cardSelected, pressed && s.pressed]}
						>
							<CharacterSprite character={c} pixel={5} />
							<Text style={[s.name, selected && s.nameSelected]}>{c.name}</Text>
							{selected && (
								<View style={s.check}>
									<Text style={s.checkText}>선택됨</Text>
								</View>
							)}
						</Pressable>
					);
				})}
			</View>
		</LobbyModal>
	);
}

const s = StyleSheet.create({
	grid: { flexDirection: "row", flexWrap: "wrap", justifyContent: "center", gap: 12 },
	card: {
		width: 160,
		alignItems: "center",
		gap: 10,
		paddingVertical: 16,
		backgroundColor: C.inset,
		borderWidth: 4,
		borderColor: C.woodDark,
	},
	cardSelected: { backgroundColor: L.wallLight, borderColor: C.gold },
	pressed: { transform: [{ translateY: 2 }] },
	name: { fontSize: 18, fontWeight: "900", color: C.text },
	nameSelected: { color: C.gold },
	check: {
		position: "absolute",
		top: 6,
		right: 6,
		paddingHorizontal: 6,
		paddingVertical: 2,
		backgroundColor: C.gold,
		borderWidth: 2,
		borderColor: C.woodDark,
	},
	checkText: { fontSize: 11, fontWeight: "900", color: C.textDark },
});

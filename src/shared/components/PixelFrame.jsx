// 나무 테두리 + 모서리 못 패널 (투두 화면·메뉴 공용)
import { StyleSheet, View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";

export default function PixelFrame({ children, style }) {
	return (
		<View style={[styles.frame, style]}>
			<View style={[styles.stud, { top: -5, left: -5 }]} />
			<View style={[styles.stud, { top: -5, right: -5 }]} />
			<View style={[styles.stud, { bottom: -5, left: -5 }]} />
			<View style={[styles.stud, { bottom: -5, right: -5 }]} />
			{children}
		</View>
	);
}

const styles = StyleSheet.create({
	frame: {
		backgroundColor: C.panel,
		borderWidth: 6,
		borderColor: C.wood,
		padding: 14,
	},
	stud: {
		position: "absolute",
		width: 8,
		height: 8,
		backgroundColor: C.stud,
		borderWidth: 2,
		borderColor: C.woodDark,
		zIndex: 1,
	},
});

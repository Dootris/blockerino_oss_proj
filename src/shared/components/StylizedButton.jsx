import { Pressable, StyleSheet, Text } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";

// 픽셀 광산 톤 버튼 (각진 모서리 + 진한 나무 테두리)
export default function StylizedButton({text, onClick, backgroundColor, centered, borderColor, textColor}) {
    if (centered == undefined) {
        centered = true;
    }
    return <Pressable onPress={onClick} accessibilityRole="button" style={[styles.stylizedButton, {
            backgroundColor: backgroundColor ? backgroundColor : C.woodMid,
            alignSelf: centered ? 'center' : 'flex-start',
            borderColor: borderColor ? borderColor : C.woodDark
        }]}>
        <Text style={[styles.stylizedButtonText, { color: textColor ? textColor : C.text }]}>{text}</Text>
    </Pressable>
}

const styles = StyleSheet.create({
	stylizedButton: {
		minWidth: 160,
		height: 44,
		paddingHorizontal: 14,
		borderWidth: 3,
		justifyContent: 'center',
		alignItems: 'center',
		margin: 4
	},
	stylizedButtonText: {
		fontSize: 16,
		fontWeight: '900'
	}
});

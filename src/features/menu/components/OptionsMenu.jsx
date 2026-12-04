import { pixelColors } from "@/src/shared/utils/Color";
import { PageType, usePages, useSetAppState } from "@/src/features/state/useAppState";
import { StyleSheet, Text, View } from "react-native";
import SimplePopupView from "../../../shared/components/SimplePopupView";
import StylizedButton from "../../../shared/components/StylizedButton";

export default function OptionsMenu() {
	const [ , , popAppState ] = useSetAppState();
	const { page, gameMode, quitGame } = usePages();

	return <SimplePopupView>
		<Text style={styles.title}>설정</Text>
		<StylizedButton onClick={popAppState} text="뒤로" backgroundColor={pixelColors.woodMid}></StylizedButton>
		{/* 게임 그만두기: 판을 끝내고 TODO 페이지로 이동 (게임 페이지는 다시 시작 패널) */}
		{ gameMode && page === PageType.GAME &&
			<StylizedButton onClick={quitGame} text="게임 그만두기" backgroundColor={pixelColors.orange} textColor={pixelColors.textDark}></StylizedButton>
		}
	</SimplePopupView>
}

function SettingLabel({title, description, children}) {
	return <View style={styles.settingLabelContainer}>
		<Text style={styles.settingTitle}>{title}</Text>
		{description && <Text style={styles.settingDesc}>{description}</Text>}
		<View style={styles.settingLabelChildren}>
			{children}
		</View>
	</View>
}

const styles = StyleSheet.create({
	title: {
		color: pixelColors.text,
		fontSize: 24,
		fontWeight: '900',
		marginBottom: 16
	},
	settingLabelContainer: {
		width: '80%',
		height: 'auto',
		justifyContent: 'flex-start',
		alignItems: 'flex-start',
		marginTop: 6,
		marginBottom: 6
	},
	settingLabelChildren: {
		width: 'auto',
		height: 'auto',
		position: 'absolute',
		alignSelf: 'flex-end',
		justifyContent: 'flex-end',
	},
	settingTitle: {
		color: pixelColors.text,
		fontSize: 16,
		fontWeight: '900'
	},
	settingDesc: {
		color: pixelColors.sub,
		fontSize: 10
	}
});

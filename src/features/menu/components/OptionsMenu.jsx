import { cssColors } from "@/src/shared/utils/Color";
import { MenuStateType, useAppState } from "@/src/features/state/useAppState";
import { StyleSheet, Text, View } from "react-native";
import SimplePopupView from "../../../shared/components/SimplePopupView";
import StylizedButton from "../../../shared/components/StylizedButton";

export default function OptionsMenu() {
	const [ appState, setAppState, _appendAppState, popAppState ] = useAppState();

	return <SimplePopupView>
		<StylizedButton onClick={popAppState} text="Back" backgroundColor={cssColors.spaceGray}></StylizedButton>
		{ appState.containsGameMode() && 
			<StylizedButton onClick={() => { setAppState(MenuStateType.MENU) }} text="Quit Run" backgroundColor={cssColors.brightNiceRed}></StylizedButton>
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
		color: 'white',
		fontSize: 16,
		fontFamily: 'Silkscreen'
	},
	settingDesc: {
		color: 'rgb(160, 160, 160)',
		fontSize: 8,
		fontFamily: 'Silkscreen'
	}
});
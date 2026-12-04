import { View } from "react-native";
import { pixelColors as C } from "@/src/shared/utils/Color";

// 화면 위에 뜨는 팝업 패널 (나무 테두리)
export default function SimplePopupView({children, style}) {
	if (style == undefined)
		style = [];
    return <View style={[{
		width: '81%',
		maxWidth: 440,
		height: '71%',
		backgroundColor: C.panel,
		borderColor: C.wood,
		borderWidth: 6,
		padding: 14,
		justifyContent: 'center',
		alignItems: 'center',
		position: 'absolute',
		zIndex: 100,
        overflowY: 'auto',
		boxSizing: 'border-box'
	}, ...style]}>{children}</View>
}

// src/features/lobby/components/LobbyBackground.jsx
// 로비 방 배경: room_bg.png 한 장 (캔버스 전체, 1672×941) + 날씨별 배경
// 책장·트로피·광물·침대 같은 장식은 그림에 들어 있다. 눌리는 UI는 다른 컴포넌트가 위에 얹는다
// - weatherType("sunny" | "rainy" | "windy" | "cloudy")이 있으면 그 날씨 배경을 room_bg 위에 덮는다. 없으면 room_bg
// - 날씨가 바뀌면 새 배경은 나타나고 이전 배경은 사라지면서 겹쳐 바뀐다 (0.7초 크로스페이드)
// - 마운트할 때 이미 정해진 날씨는 페이드 없이 바로 그린다 (로비를 다시 열 때마다 깜빡이지 않게)
import { useState } from "react";
import { StyleSheet } from "react-native";
import Animated, { FadeIn, FadeOut } from "react-native-reanimated";
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import PixelImage, { absoluteBox } from "./PixelImage";

const FADE_MS = 700;

export default function LobbyBackground({ weatherType }) {
	const source = weatherType ? LOBBY_ASSETS.weatherBg[weatherType] : null;
	// 마운트 뒤 한 번이라도 날씨가 바뀌었으면 그때부터 페이드
	const [ shownType, setShownType ] = useState(weatherType);
	const [ animate, setAnimate ] = useState(false);
	if (weatherType !== shownType) {
		setShownType(weatherType);
		setAnimate(true);
	}

	return (
		<>
			<PixelImage source={LOBBY_ASSETS.roomBg} box={LOBBY_LAYOUT.background} />
			{source && (
				<Animated.View
					key={weatherType}
					entering={animate ? FadeIn.duration(FADE_MS) : undefined}
					exiting={FadeOut.duration(FADE_MS)}
					style={s.layer}
					pointerEvents="none"
				>
					<PixelImage source={source} box={LOBBY_LAYOUT.background} />
				</Animated.View>
			)}
		</>
	);
}

const s = StyleSheet.create({
	layer: absoluteBox(LOBBY_LAYOUT.background),
});

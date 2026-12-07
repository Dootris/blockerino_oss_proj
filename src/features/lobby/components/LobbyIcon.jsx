// src/features/lobby/components/LobbyIcon.jsx
// 로비 아이콘: 이름에 맞는 png(LOBBY_ASSETS.icons)가 있으면 이미지, 없으면 픽셀 격자
const ICON_FILES = { depth: "mountain", date: "calendar", todo: "check", list: "check", home: "home", collectibles: "trophy", settings: "slider", unlimitMode: "infinity", stageMode: "ticket", logo: "pickaxe" };
import { Image, View } from "react-native";
import { LOBBY_ASSETS } from "../assets";
import { PIXEL_ICONS } from "../domain/pixelArt";
import { PIXELATED } from "./AssetSlot";
import PixelSprite from "./PixelSprite";

export default function LobbyIcon({ name, size = 28 }) {
	const source = LOBBY_ASSETS.icons[ICON_FILES[name]];
	if (source) {
		return <Image source={source} resizeMode="contain" style={[{ width: size, height: size }, PIXELATED]} />;
	}
	const art = PIXEL_ICONS[name];
	if (!art) return <View style={{ width: size, height: size }} />;
	// 격자 한 칸 크기를 정수로 맞춰서 픽셀이 고르게 보이게
	const cells = Math.max(art.pixels.length, art.pixels[0].length);
	const pixel = Math.max(1, Math.floor(size / cells));
	return (
		<View style={{ width: size, height: size, alignItems: "center", justifyContent: "center" }}>
			<PixelSprite art={art} size={pixel} />
		</View>
	);
}

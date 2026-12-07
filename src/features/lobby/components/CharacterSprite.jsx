// src/features/lobby/components/CharacterSprite.jsx
// 캐릭터 한 마리 그리기: sprite(png)가 있으면 이미지, 없으면 임시 픽셀 고양이
import { Image } from "react-native";
import { PIXELATED } from "./AssetSlot";
import PixelSprite from "./PixelSprite";

export default function CharacterSprite({ character, pixel = 6 }) {
	const cells = character.pixelArt.pixels[0].length;
	if (character.sprite) {
		const size = cells * pixel;
		return <Image source={character.sprite} resizeMode="contain" style={[{ width: size, height: size }, PIXELATED]} />;
	}
	return <PixelSprite art={character.pixelArt} size={pixel} />;
}

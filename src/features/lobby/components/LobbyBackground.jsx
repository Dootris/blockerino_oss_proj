// src/features/lobby/components/LobbyBackground.jsx
// 로비 방 배경: room_bg.png 한 장 (캔버스 전체, 1672×941)
// 책장·트로피·광물·침대 같은 장식은 그림에 들어 있다. 눌리는 UI는 다른 컴포넌트가 위에 얹는다
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import PixelImage from "./PixelImage";

export default function LobbyBackground() {
	return <PixelImage source={LOBBY_ASSETS.roomBg} box={LOBBY_LAYOUT.background} />;
}

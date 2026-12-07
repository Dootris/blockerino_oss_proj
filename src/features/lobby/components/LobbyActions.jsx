// src/features/lobby/components/LobbyActions.jsx
// 하단 주요 버튼: 게임 플레이(btn_play, 보라) / To-do(btn_todo, 초록). 캔버스 좌표로 직접 놓는다
// 레퍼런스의 작은 "스테이지 모드 / 무한 모드" 버튼은 모드 선택 모달과 겹쳐서 넣지 않았다
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import PixelImageButton from "./PixelImageButton";

export default function LobbyActions({ onGamePlay, onTodo }) {
	return (
		<>
			<PixelImageButton
				source={LOBBY_ASSETS.playButton}
				box={LOBBY_LAYOUT.playButton}
				icon={LOBBY_ASSETS.icons.pickaxe}
				inner={LOBBY_LAYOUT.playInner}
				label="게임 플레이"
				onPress={onGamePlay}
			/>
			<PixelImageButton
				source={LOBBY_ASSETS.todoButton}
				box={LOBBY_LAYOUT.todoButton}
				icon={LOBBY_ASSETS.icons.check}
				inner={LOBBY_LAYOUT.todoInner}
				label="To-do"
				onPress={onTodo}
			/>
		</>
	);
}

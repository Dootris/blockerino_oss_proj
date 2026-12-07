// src/features/lobby/components/LobbyStatusBar.jsx
// 상단 상태바: 로고 + 누적 채굴 깊이 + 오늘 날짜 + 남은 할 일, 우상단 설정 버튼
// 값은 모두 props로 받는다 (불러오기·계산은 LobbyPage가 state 훅에서 가져옴). 캔버스 좌표로 직접 놓는다
import { LOBBY_ASSETS } from "../assets";
import { LOBBY_LAYOUT } from "../domain/layout";
import { formatCount, formatDepth } from "../domain/lobbyStatus";
import PixelImage from "./PixelImage";
import PixelImageButton from "./PixelImageButton";

export default function LobbyStatusBar({ maxDepth, dateLabel, remainingTodos, onOpenSettings }) {
	const [ depthBox, dateBox, todoBox ] = LOBBY_LAYOUT.status;
	const remaining = formatCount(remainingTodos);
	const depth = formatDepth(maxDepth);
	return (
		<>
			<PixelImage source={LOBBY_ASSETS.logo} box={LOBBY_LAYOUT.logo} />
			<StatusPanel box={depthBox} icon={LOBBY_ASSETS.icons.mountain} label={depth} a11y={`누적 채굴 깊이 ${depth}`} />
			<StatusPanel box={dateBox} icon={LOBBY_ASSETS.icons.calendar} label={dateLabel} a11y={`오늘 ${dateLabel}`} />
			<StatusPanel
				box={todoBox}
				icon={LOBBY_ASSETS.icons.check}
				label={`남은 할 일 ${remaining}`}
				a11y={`남은 할 일 ${remaining}`}
			/>
			<PixelImageButton
				source={LOBBY_ASSETS.iconButton}
				box={LOBBY_LAYOUT.settingsButton}
				icon={LOBBY_ASSETS.icons.slider}
				inner={{ iconSize: LOBBY_LAYOUT.settingsIconSize }}
				onPress={onOpenSettings}
				accessibilityLabel="설정"
			/>
		</>
	);
}

function StatusPanel({ box, icon, label, a11y }) {
	return (
		<PixelImageButton
			source={LOBBY_ASSETS.statusPanel}
			box={box}
			icon={icon}
			inner={LOBBY_LAYOUT.statusInner}
			label={label}
			accessibilityLabel={a11y}
		/>
	);
}

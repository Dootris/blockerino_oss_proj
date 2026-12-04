import { getHighScores } from "@/src/infrastructure/Storage";
import SimplePopupView from "@/src/shared/components/SimplePopupView";
import { useEffect, useState } from "react";
import { ScrollView, StyleSheet, Text, View } from "react-native";
import StylizedButton from "@/src/shared/components/StylizedButton";
import { pixelColors } from "@/src/shared/utils/Color";
import { GameModeType, usePages, useSetAppState } from "@/src/features/state/useAppState";

const MODE_LABEL = {
    [GameModeType.Classic]: "클래식",
    [GameModeType.Chaos]: "카오스",
};

export default function HighScores() {
    const [ , , popAppState ] = useSetAppState();
    // 기록이 없을 때의 "시작" 버튼: 겹친 화면을 닫고 게임 페이지에서 새 판 시작
    const { startGame } = usePages();
    const [ highScores, setHighScores ] = useState([]);
    const [ gameMode, setGameMode ] = useState(GameModeType.Classic);

    useEffect(() => {
        getHighScores(gameMode, true, true, 10).then((value) => {
            setHighScores(value);
        });
    }, [gameMode, setHighScores]);

    return <SimplePopupView style={[{justifyContent: 'flex-start'}]}>
        <Text style={styles.title}>최고 기록</Text>
        <StylizedButton text="뒤로" onClick={popAppState} backgroundColor={pixelColors.woodMid}></StylizedButton>
        <View style={styles.modeRow}>
            <ModeButton mode={GameModeType.Classic} selected={gameMode} onSelect={setGameMode} />
            <ModeButton mode={GameModeType.Chaos} selected={gameMode} onSelect={setGameMode} />
        </View>
        { highScores.length > 0 &&
            <>
                <Text style={styles.header}>
                    {`${MODE_LABEL[gameMode]} 최고 점수 (상위 10개)`}
                </Text>
                <Text style={styles.subHeader}>
                    {"높은 점수 순"}
                </Text>
                <ScrollView style={styles.list} contentContainerStyle={styles.listContent}>
                    {
                        highScores.map((score, idx) => {
                            return <Score key={idx} rank={idx + 1} score={score}/>
                        })
                    }
                </ScrollView>
            </>
        }
        { highScores.length == 0 &&
            <>
                <Text style={styles.noScoresText}>{`아직 ${MODE_LABEL[gameMode]} 기록이 없어요.\n한 판 해볼까요?`}</Text>
                <StylizedButton text="클래식 시작" onClick={() => {
                    startGame(GameModeType.Classic)
                }} backgroundColor={pixelColors.gold} textColor={pixelColors.textDark}></StylizedButton>
                <StylizedButton text="카오스 시작" onClick={() => {
                    startGame(GameModeType.Chaos)
                }} backgroundColor={pixelColors.inset} borderColor={pixelColors.line}></StylizedButton>
            </>
        }
    </SimplePopupView>
}

function ModeButton({ mode, selected, onSelect }) {
    const isSelected = mode == selected;
    return <StylizedButton
        text={MODE_LABEL[mode]}
        onClick={() => { onSelect(mode) }}
        backgroundColor={isSelected ? pixelColors.gold : pixelColors.inset}
        textColor={isSelected ? pixelColors.textDark : pixelColors.text}
        borderColor={isSelected ? pixelColors.woodDark : pixelColors.line}
    />
}

function Score({score, rank}) {
    return <View style={styles.scoreRow}>
        <Text style={styles.scoreRank}>{"#" + String(rank)}</Text>
        <Text style={styles.scoreValueText}>{String(Math.floor(score.score))}</Text>
        <Text style={styles.scoreTimeText}>{createTimeAgoString(score.date)}</Text>
    </View>
}

function createTimeAgoString(date) {
    const now = new Date();
    const seconds = Math.round((now.getTime() - date) / 1000);
    const minutes = Math.round(seconds / 60);
    const hours = Math.round(minutes / 60);
    const days = Math.round(hours / 24);
    const months = Math.round(days / 30);
    const years = Math.round(days / 365);

    if (seconds < 60) {
      return seconds <= 0 ? '방금' : `${seconds}초 전`;
    } else if (minutes < 60) {
      return `${minutes}분 전`;
    } else if (hours < 24) {
      return `${hours}시간 전`;
    } else if (days < 30) {
      return `${days}일 전`;
    } else if (months < 12) {
      return `${months}개월 전`;
    } else {
      return `${years}년 전`;
    }
  }

const styles = StyleSheet.create({
    title: {
        color: pixelColors.text,
        fontSize: 24,
        fontWeight: '900',
        marginBottom: 8
    },
    modeRow: {
        flexDirection: 'row',
        marginTop: 8,
        marginBottom: 8
    },
    noScoresText: {
        color: pixelColors.text,
        fontSize: 18,
        fontWeight: '700',
        textAlign: 'center',
        lineHeight: 26,
        marginTop: 12,
        marginBottom: 16
    },
    list: {
        width: '100%',
        marginTop: 8
    },
    listContent: {
        gap: 6
    },
    scoreRow: {
        flexDirection: 'row',
        alignItems: 'center',
        gap: 12,
        paddingVertical: 8,
        paddingHorizontal: 12,
        backgroundColor: pixelColors.inset,
        borderWidth: 2,
        borderColor: pixelColors.woodMid
    },
    scoreRank: {
        color: pixelColors.gold,
        fontSize: 16,
        fontWeight: '900',
        width: 36
    },
    scoreValueText: {
        flex: 1,
        color: pixelColors.text,
        fontSize: 20,
        fontWeight: '900'
    },
    scoreTimeText: {
        color: pixelColors.sub,
        fontSize: 12
    },
    header: {
        color: pixelColors.text,
        fontSize: 18,
        fontWeight: '900',
        marginTop: 8
    },
    subHeader: {
        color: pixelColors.sub,
        fontSize: 12
    }
});

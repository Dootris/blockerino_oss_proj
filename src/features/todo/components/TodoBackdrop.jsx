// src/features/todo/components/TodoBackdrop.jsx
// Todo 화면 배경: 로비 방 배경(room_bg)을 살짝 흐리게 + 반투명 검정으로 어둡게
// - 패널이 거의 다 덮어서 가장자리에만 보인다
// - 웹은 blurRadius가 CSS blur로 그려진다. 가장자리가 비치지 않게 캔버스보다 조금 크게 깐다
import { Image, StyleSheet, View } from "react-native";
import { LOBBY_ASSETS } from "@/src/features/lobby/assets";
import { PIXELATED } from "@/src/features/lobby/components/PixelImage";
import { CANVAS_HEIGHT, CANVAS_WIDTH } from "@/src/features/lobby/domain/layout";
import { TODO_LAYOUT } from "../domain/layout";

const BLEED = 12;

export default function TodoBackdrop() {
  return (
    <View style={s.root} pointerEvents="none">
      <Image
        source={LOBBY_ASSETS.roomBg}
        resizeMode="stretch"
        blurRadius={TODO_LAYOUT.backdropBlur}
        style={[s.image, PIXELATED]}
        accessibilityIgnoresInvertColors
      />
      <View style={s.dim} />
    </View>
  );
}

const s = StyleSheet.create({
  root: { position: "absolute", left: 0, top: 0, width: CANVAS_WIDTH, height: CANVAS_HEIGHT, overflow: "hidden" },
  image: {
    position: "absolute",
    left: -BLEED,
    top: -BLEED,
    width: CANVAS_WIDTH + BLEED * 2,
    height: CANVAS_HEIGHT + BLEED * 2,
  },
  dim: { ...StyleSheet.absoluteFillObject, backgroundColor: TODO_LAYOUT.backdropDim },
});

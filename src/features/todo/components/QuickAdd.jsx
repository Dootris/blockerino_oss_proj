// src/features/todo/components/QuickAdd.jsx
// 빠른 추가: 제목만 쓰고 Enter(또는 추가 버튼) → 지금 보는 날짜에 추가, 나머지 속성은 기본값
// 카테고리는 기존처럼 AI(또는 키워드) 분류로 채운다 (useTodoActions.add)
import { useState } from "react";
import { StyleSheet, TextInput, View } from "react-native";
import { todoColors as T } from "@/src/shared/utils/Color";
import { formatShortDateLabel } from "@/src/shared/utils/date";
import { px } from "../domain/layout";
import { Btn, panelUi as ui } from "./TodoUi";

// placeholder: 좁은 자리용으로 바꿀 수 있다 (기본은 추가될 날짜까지 보여줌)
export default function QuickAdd({ dateKey, onAdd, disabled = false, placeholder }) {
  const [ draft, setDraft ] = useState("");
  const submit = () => {
    const text = draft.trim();
    if (!text || disabled) return;
    onAdd(text, dateKey);
    setDraft("");
  };
  return (
    <View style={s.row}>
      <TextInput
        style={[ui.input, s.input]}
        value={draft}
        onChangeText={setDraft}
        onSubmitEditing={submit}
        editable={!disabled}
        placeholder={placeholder ?? `할 일 입력 후 Enter · ${formatShortDateLabel(dateKey)}에 추가`}
        placeholderTextColor={T.inkFaint}
        returnKeyType="done"
        blurOnSubmit={false}
        accessibilityLabel="빠른 추가"
      />
      <Btn label="추가" onPress={submit} disabled={disabled || !draft.trim()} style={s.btn} />
    </View>
  );
}

const s = StyleSheet.create({
  row: { flexDirection: "row", alignItems: "center", gap: px(10) },
  input: { flex: 1 },
  btn: { minHeight: px(54), minWidth: px(86) },
});

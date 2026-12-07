// src/features/todo/components/TaskModal.jsx
// 할 일 추가·수정 모달 (캔버스 안, View 테두리)
// - 필드: 제목(필수) · 메모 · 예정일 · 마감일(없음 가능) · 카테고리 · 우선순위 · 규모 S/M/L · 예상 시간(분, 선택)
// - 날짜는 오른쪽 DatePicker 하나로 예정일/마감일을 번갈아 고른다
// - 입력 검사는 domain(validateTodoDraft): 마감일이 예정일보다 앞서면 저장 안 됨
// - 수정 모드에는 삭제 (앱 안 확인). 완료한 할 일도 수정할 수 있다 (완료 상태·시각·이벤트는 그대로)
import { useState } from "react";
import { Pressable, StyleSheet, Text, TextInput, View } from "react-native";
import { categoryColors, todoColors as T } from "@/src/shared/utils/Color";
import { addDays, formatShortDateLabel } from "@/src/shared/utils/date";
import PixelImage from "@/src/features/lobby/components/PixelImage";
import { TODO_ASSETS } from "../assets";
import { CATEGORIES, DEFAULT_CATEGORY } from "../domain/category";
import { DEFAULT_PRIORITY, DEFAULT_SIZE, PRIORITIES, PRIORITY_LABELS, SIZES } from "../domain/fields";
import { FONT } from "../domain/layout";
import { lastSchedulableDate, validateTodoDraft } from "../domain/todo";
import DatePicker from "./DatePicker";
import { CanvasModal } from "./RowMenu";
import { Btn, Segment, ui } from "./TodoUi";

// mode: "add" | "edit" | "date"(수정이지만 날짜부터)
// todo: 수정할 할 일 (add면 null), initialDate: 추가할 때 예정일
export default function TaskModal({ mode, todo, initialDate, todayKey, canRemove = false, onSave, onRemove, onClose }) {
  const isAdd = mode === "add";
  const [ text, setText ] = useState(todo?.text ?? "");
  const [ memo, setMemo ] = useState(todo?.memo ?? "");
  const [ category, setCategory ] = useState(todo?.category ?? DEFAULT_CATEGORY);
  const [ priority, setPriority ] = useState(todo?.priority ?? DEFAULT_PRIORITY);
  const [ size, setSize ] = useState(todo?.size ?? DEFAULT_SIZE);
  const [ minutes, setMinutes ] = useState(todo?.estimatedMinutes != null ? String(todo.estimatedMinutes) : "");
  const [ date, setDate ] = useState(todo?.date ?? initialDate ?? todayKey);
  const [ dueDate, setDueDate ] = useState(todo?.dueDate ?? null);
  const [ target, setTarget ] = useState("date");
  const [ error, setError ] = useState(null);
  const [ confirming, setConfirming ] = useState(false);

  const title = isAdd ? "할 일 추가" : mode === "date" ? "날짜 변경" : "할 일 수정";
  const lastDate = lastSchedulableDate(todayKey);

  const changeDate = (key) => {
    setDate(key);
    // 예정일을 마감일 뒤로 옮기면 마감일도 같이 맞춘다
    if (dueDate != null && dueDate < key) setDueDate(key);
    setError(null);
  };

  const save = () => {
    const draft = { text, date, dueDate };
    const problem = validateTodoDraft(draft, todayKey, isAdd ? null : todo);
    if (problem) {
      setError(problem);
      return;
    }
    const minutesValue = minutes.trim() === "" ? null : Number(minutes);
    if (minutes.trim() !== "" && !(minutesValue >= 1 && minutesValue <= 1440)) {
      setError("예상 시간은 1~1440분으로 적어 주세요");
      return;
    }
    onSave({ text: text.trim(), memo, category, priority, size, estimatedMinutes: minutesValue, date, dueDate });
  };

  return (
    <CanvasModal width={1110} onClose={onClose} label={title}>
      <Text style={[ui.title, s.title]} accessibilityRole="header">
        {title}
      </Text>

      <View style={s.body}>
        <View style={s.form}>
          <Field label="제목">
            <TextInput
              style={ui.input}
              value={text}
              onChangeText={(v) => {
                setText(v);
                setError(null);
              }}
              placeholder="무엇을 할까요?"
              placeholderTextColor={T.inkFaint}
              autoFocus={isAdd}
              accessibilityLabel="제목"
            />
          </Field>
          <Field label="메모">
            <TextInput
              style={[ui.input, s.memo]}
              value={memo}
              onChangeText={setMemo}
              placeholder="자세한 내용 (선택)"
              placeholderTextColor={T.inkFaint}
              multiline
              accessibilityLabel="메모"
            />
          </Field>
          <Field label="카테고리">
            <View style={s.chips}>
              {CATEGORIES.map((c) => (
                <Pressable
                  key={c}
                  onPress={() => setCategory(c)}
                  accessibilityRole="button"
                  accessibilityState={{ selected: c === category }}
                  accessibilityLabel={`카테고리 ${c}`}
                  style={[s.chip, { borderColor: categoryColors[c] }, c === category && { backgroundColor: categoryColors[c] }]}
                >
                  <Text style={s.chipText}>{c}</Text>
                </Pressable>
              ))}
            </View>
          </Field>
          <View style={s.inline}>
            <Field label="우선순위">
              <Segment
                options={PRIORITIES.map((p) => ({ key: p, label: PRIORITY_LABELS[p], a11y: `우선순위 ${PRIORITY_LABELS[p]}` }))}
                value={priority}
                onChange={setPriority}
                itemStyle={s.segItem}
              />
            </Field>
            <Field label="규모">
              <View style={s.sizes}>
                {SIZES.map((k) => (
                  <Pressable
                    key={k}
                    onPress={() => setSize(k)}
                    accessibilityRole="button"
                    accessibilityState={{ selected: k === size }}
                    accessibilityLabel={`규모 ${k}`}
                    style={[s.sizeBtn, k === size && s.sizeBtnOn]}
                  >
                    <PixelImage source={TODO_ASSETS.sizeTags[k]} width={48} height={36} />
                  </Pressable>
                ))}
              </View>
            </Field>
          </View>
          <Field label="예상 시간 (선택)">
            <View style={s.inlineInput}>
              <TextInput
                style={[ui.input, s.minutes]}
                value={minutes}
                onChangeText={(v) => setMinutes(v.replace(/[^0-9]/g, ""))}
                placeholder="예: 30"
                placeholderTextColor={T.inkFaint}
                keyboardType="number-pad"
                accessibilityLabel="예상 시간 (분)"
              />
              <Text style={ui.text}>분</Text>
            </View>
          </Field>
        </View>

        <View style={s.dates}>
          <View style={s.targets}>
            <DateTarget label="예정일" value={formatShortDateLabel(date)} active={target === "date"} onPress={() => setTarget("date")} />
            <DateTarget
              label="마감일"
              value={dueDate ? formatShortDateLabel(dueDate) : "없음"}
              active={target === "due"}
              onPress={() => setTarget("due")}
            />
          </View>
          {target === "date" ? (
            <DatePicker key="date" value={date} onChange={changeDate} todayKey={todayKey} min={todayKey} max={lastDate} />
          ) : (
            <DatePicker
              key="due"
              value={dueDate}
              onChange={(k) => {
                setDueDate(k);
                setError(null);
              }}
              todayKey={todayKey}
              min={date > todayKey ? date : todayKey}
              max={addDays(date, 365)}
              allowNone
            />
          )}
        </View>
      </View>

      {error && (
        <Text style={s.error} accessibilityLiveRegion="polite">
          {error}
        </Text>
      )}

      {confirming ? (
        <View style={s.footer}>
          <Text style={[ui.text, s.confirmText]}>이 할 일을 삭제할까요? 완료 기록과 통계는 남아요.</Text>
          <Btn label="취소" onPress={() => setConfirming(false)} style={s.footBtn} />
          <Btn label="삭제" tone="danger" onPress={onRemove} style={s.footBtn} />
        </View>
      ) : (
        <View style={s.footer}>
          {!isAdd && canRemove ? <Btn label="삭제" tone="danger" onPress={() => setConfirming(true)} style={s.footBtn} /> : <View />}
          <View style={s.flex} />
          <Btn label="취소" onPress={onClose} style={s.footBtn} />
          <Btn label={isAdd ? "추가" : "저장"} tone="primary" onPress={save} style={s.footBtn} />
        </View>
      )}
    </CanvasModal>
  );
}

function Field({ label, children }) {
  return (
    <View style={s.field}>
      <Text style={s.label}>{label}</Text>
      {children}
    </View>
  );
}

function DateTarget({ label, value, active, onPress }) {
  return (
    <Pressable
      onPress={onPress}
      accessibilityRole="tab"
      accessibilityState={{ selected: active }}
      accessibilityLabel={`${label} ${value}`}
      style={[s.target, active && s.targetOn]}
    >
      <Text style={[s.label, active && s.targetTextOn]}>{label}</Text>
      <Text style={[ui.text, active && s.targetTextOn]}>{value}</Text>
    </Pressable>
  );
}

const s = StyleSheet.create({
  title: { textAlign: "center" },
  body: { flexDirection: "row", gap: 24 },
  form: { flex: 1, gap: 10 },
  field: { gap: 4 },
  label: { fontSize: FONT.small, fontWeight: "900", color: T.inkSub },
  memo: { height: 76, paddingTop: 10, textAlignVertical: "top" },
  chips: { flexDirection: "row", flexWrap: "wrap", gap: 8 },
  chip: { borderWidth: 3, paddingHorizontal: 12, minHeight: 42, justifyContent: "center", backgroundColor: "#FFF6E4" },
  chipText: { fontSize: FONT.small, fontWeight: "900", color: T.ink },
  inline: { flexDirection: "row", gap: 24 },
  segItem: { minWidth: 76, minHeight: 44 },
  sizes: { flexDirection: "row", gap: 8 },
  sizeBtn: { padding: 3, borderWidth: 3, borderColor: "transparent" },
  sizeBtnOn: { borderColor: T.accent, backgroundColor: T.accentLight },
  inlineInput: { flexDirection: "row", alignItems: "center", gap: 8 },
  minutes: { width: 140 },
  dates: { width: 400, gap: 12 },
  targets: { flexDirection: "row", gap: 8 },
  target: { flex: 1, padding: 8, borderWidth: 3, borderColor: T.frame, backgroundColor: T.row, alignItems: "center" },
  targetOn: { backgroundColor: T.accent },
  targetTextOn: { color: "#FFF4DD" },
  error: { fontSize: FONT.body, fontWeight: "900", color: T.danger, textAlign: "center" },
  footer: { flexDirection: "row", alignItems: "center", gap: 12 },
  footBtn: { minWidth: 120, minHeight: 52 },
  confirmText: { flex: 1 },
  flex: { flex: 1 },
});

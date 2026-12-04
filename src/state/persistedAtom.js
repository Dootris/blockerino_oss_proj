// src/state/persistedAtom.js
// 저장소(AsyncStorage)와 연결된 jotai atom 만들기
// - 처음 구독될 때(onMount) 한 번 불러오고, 불러오기 전에는 null
// - 이 atom에 값을 쓰면 상태 갱신 + 저장까지 한다 (함수를 넘기면 이전 값으로 계산)
// - 불러오기 전에 들어온 쓰기는 무시한다 (저장된 값을 빈 값으로 덮어쓰지 않도록)
//
// load: () => Promise<raw>, normalize: raw => value, save: value => Promise, label: 로그용 이름
import { atom } from "jotai";

export function persistedAtom(load, normalize, save, label) {
  const baseAtom = atom(null);
  baseAtom.onMount = (set) => {
    load()
      .then((raw) => set((prev) => prev ?? normalize(raw)))
      .catch((e) => {
        console.warn(`${label} 불러오기 실패`, e);
        set((prev) => prev ?? normalize(null));
      });
  };
  return atom(
    (get) => get(baseAtom),
    (get, set, update) => {
      const prev = get(baseAtom);
      if (prev === null) {
        console.warn(`${label}: 불러오기 전 쓰기는 무시`);
        return;
      }
      const next = typeof update === "function" ? update(prev) : update;
      set(baseAtom, next);
      save(next).catch((e) => console.warn(`${label} 저장 실패`, e));
    }
  );
}

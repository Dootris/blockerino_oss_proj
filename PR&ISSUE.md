# 협업 규칙

## 작업 순서
1. 이슈 생성 (템플릿 사용, 담당자 지정)
2. main 최신화 후 브랜치 생성: `git checkout main && git pull && git checkout -b feat/번호-이름`
3. 커밋 → push → PR 생성
4. 상대방 Approve 후 Merge (main 직접 push 금지)

## 이름 규칙
| 대상 | 형식 | 예시 |
|---|---|---|
| 이슈 제목 | `[종류] 내용` | `[feat] 투두 패널` |
| 브랜치 | `종류/번호-내용` | `feat/2-todo-panel` |
| 커밋 / PR 제목 | `[종류] 내용 (#번호)` | `[feat] 투두 패널 추가 (#2)` |
| PR 설명 | `Closes #번호` | `Closes #2` |

종류: `feat` 기능 / `bug` 버그 / `refactor` 구조 개선 / `chore` 세팅·문서


# PR Rules

## 관련 이슈
Closes #

이렇게 해야 issue가 닫힘

## 변경 내용
- 

## 확인한 것
- [ ] 로컬에서 실행해봄
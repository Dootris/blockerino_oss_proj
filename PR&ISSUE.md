# 협업 규칙

## 브랜치
각자 전용 브랜치에서만 작업하고, main에는 PR로만 합친다. (main 직접 push 금지)

| 브랜치 | 담당 |
|---|---|
| `main` | 배포용 (PR로만 머지) |
| `dev/doohoon` | 김두훈 |
| `dev/sanul` | 김산울 |

## 작업 순서
1. 이슈 생성 (템플릿 사용, 담당자 지정, **생성된 번호 확인**) — 문서·설정 수정은 생략 가능
2. 내 브랜치로 이동 + 최신 main 받기
   ```powershell
   git checkout dev/내이름
   git pull origin main
   ```
3. 작업 → 커밋 (**PR의 첫 커밋**은 아래 형식으로)
   ```powershell
   git add -A
   git commit -m "[feat] 투두 패널 추가 (#6)" -m "Closes #6"
   ```
4. push + PR 생성
   ```powershell
   git pr
   ```
5. 상대방 Approve → **Create a merge commit**으로 Merge → 다시 2번부터

- PR이 열려 있는 동안 커밋을 더 하면 `git push`만 하면 된다. (열린 PR에 자동으로 붙음)
- 머지할 때 Squash 금지 (같은 브랜치를 계속 써서 꼬임)

## 이름 규칙
| 대상 | 형식 | 예시 |
|---|---|---|
| 이슈 제목 | `[종류] 내용` (번호는 자동) | `[feat] 투두 패널` |
| 커밋 / PR 제목 | `[종류] 내용 (#이슈번호)` | `[feat] 투두 패널 추가 (#6)` |
| PR 설명 | `Closes #이슈번호` | `Closes #6` |

종류: `feat` 기능 / `bug` 버그 / `refactor` 구조 개선 / `chore` 세팅·문서


# PR Rules

## 관련 이슈
Closes #

이렇게 해야 issue가 닫힘

## 변경 내용
- 

## 확인한 것
- [ ] 로컬에서 실행해봄


# 처음 한 번만 하는 세팅

## 1. 내 전용 브랜치 만들기
```powershell
git checkout main
git pull
git checkout -b dev/내이름
git push -u origin dev/내이름
```

## 2. GitHub CLI 설치 + 로그인
```powershell
winget install --id GitHub.cli
```
설치 후 VS Code 완전히 껐다 켜기
```powershell
gh auth login                                   # GitHub.com → HTTPS → Yes → Login with a web browser
gh repo set-default Dootris/blockerino_oss_proj # 필수! 안 하면 PR이 원작자 레포로 갈 수 있음
```

## 3. `git pr` 단축 명령어 등록
```powershell
git config --global alias.pr '!git push -u origin HEAD && gh pr create --base main --fill-first'
```
- `git pr` = push + main 대상으로 PR 생성
- PR 제목/설명은 **첫 커밋 메시지**로 자동으로 채워짐 (커밋이 여러 개여도 첫 커밋 기준)
- 이미 열린 PR이 있으면 "already exists"가 뜨지만 push는 된 것이니 무시
- 제목을 잘못 썼으면 `gh pr edit PR번호 --title "..." --body "Closes #번호"`
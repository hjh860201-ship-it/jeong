# 토익스피킹 모의고사 소스

- `web/src/` 화면과 기능, `src/` 문제와 답안, `tools/` 만들기 도구
- 다시 만들기: 이 폴더 내용을 `/home/claude/app`에 복사하고 `python3 tools/restore.py <저장소 폴더> <개인 열쇠>` 실행 → `npm i esbuild@0.28.2`(nm 폴더), Wanted Sans 글꼴 준비(npm wanted-sans, tools/build.py의 FD 경로) → `python3 tools/build.py` → `dist/`를 저장소 맨 위에 복사
- 새 음성은 `tools/tts.py`(Kokoro-82M)로 만들고 `tools/verify.mjs`로 글과 맞는지 확인
- 개인 암기 문장과 이야기는 `my/` 안에 암호화되어 있고 이 폴더에는 없습니다

글자 변환 모델: OpenAI Whisper base.en(MIT), 실행기: ONNX Runtime Web(MIT), 음성: Kokoro-82M(Apache-2.0), 글꼴: Wanted Sans(OFL-1.1), 사진: Pexels, Unsplash(src/credits.json)

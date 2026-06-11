# Tmony_web

지하철 개찰구 AI 관제를 위한 **웹 프론트엔드**입니다. React + TypeScript + Vite로 구성되어 있으며, 실시간 영상 모니터링(`/control/live`), DB 기반 영상 재생(`/control/playback`), API·UI 샘플(`/dev`) 화면을 제공합니다.

개발 서버는 `5174` 포트에서 실행되며, `/api`·`/ws` 요청은 백엔드(`http://127.0.0.1:18000`)로 프록시됩니다.

---

## Quick Start (GPU 환경)

아래는 **Linux GPU 서버**에서 처음 실행할 때 기준입니다.

### 사전 요구사항

- Node.js **20 이상** (권장: 20 LTS)
- npm (Node.js 설치 시 함께 제공)

### 1. Node.js 설치

Node.js가 없거나 버전이 20 미만이면 먼저 설치합니다.

```bash
# 버전 확인
node -v
npm -v
```

**nvm 사용 예시**

```bash
curl -o- https://raw.githubusercontent.com/nvm-sh/nvm/v0.40.1/install.sh | bash
source ~/.bashrc

nvm install 20
nvm use 20
```

설치 후 다시 확인합니다.

```bash
node -v   # v20.x.x
npm -v    # 10.x.x 이상
```

### 2. 프로젝트 디렉터리로 이동

```bash
cd Tmony_web
```

### 3. 의존성 설치

```bash
npm install
```

### 4. 개발 서버 실행

```bash
npm run dev
```

정상 실행 시 터미널에 아래와 유사한 메시지가 표시됩니다.

```text
  VITE v7.x.x  ready in xxx ms

  ➜  Local:   http://localhost:5174/
```

### 5. 브라우저에서 접속

GPU 서버에서 직접 브라우저를 열 수 있다면:

```text
http://localhost:5174
```

원격에서 접속하는 경우, 서버 IP를 사용합니다.

```text
http://<GPU서버-IP>:5174
```

---

## 주요 경로

| 경로 | 설명 |
|------|------|
| `/` | 진입 게이트웨이 |
| `/control/live` | 실시간 관제 |
| `/control/playback` | DB 영상 재생 |
| `/dev` | API·스트리밍·UI 샘플 |

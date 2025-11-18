# Mock API Server

Express.js와 Faker.js를 사용한 간단한 Mock API 서버입니다. 한국어 가짜 데이터를 생성하여 API 테스트 및 개발에 활용할 수 있습니다.

## 🚀 주요 기능

- **사용자 데이터 생성**: 쇼핑몰 유저 정보를 한국어로 생성
- **카드 정보 생성**: 신용카드 정보를 생성
- **사용법 안내**: 루트 경로에서 API 사용법을 JSON 형식으로 제공
- **환경변수 지원**: dotenv를 통한 포트 설정
- **다중 데이터 생성**: count 파라미터로 여러 개의 데이터를 한 번에 생성 가능

## 📋 기술 스택

- **Node.js** - 런타임 환경
- **Express.js** - 웹 프레임워크
- **@faker-js/faker** - 가짜 데이터 생성 라이브러리 (한국어 모드)
- **dotenv** - 환경변수 관리

## 🛠️ 설치 방법

1. 저장소 클론
```bash
git clone <repository-url>
cd mockserver
```

2. 의존성 설치
```bash
npm install
```

3. 환경변수 설정 (선택사항)
```bash
# .env 파일 생성
PORT=3000
```

## 🎯 사용 방법

### 서버 실행

```bash
# 프로덕션 모드
npm start

# 개발 모드 (nodemon 사용)
npm run dev
```

서버가 실행되면 기본적으로 `http://localhost:3000`에서 접근할 수 있습니다.

### API 엔드포인트

#### 1. 사용법 안내 (루트 경로)

```http
GET /
```

**응답 예시:**
```json
{
  "message": "Mock API 서버에 오신 것을 환영합니다!",
  "description": "이 서버는 가짜 데이터를 생성하는 Mock API 서버입니다.",
  "endpoints": {
    "/api/mock": {
      "method": "GET",
      "description": "Mock 데이터 생성",
      "parameters": {
        "type": {
          "required": true,
          "options": ["user", "card"],
          "description": "생성할 데이터 타입"
        },
        "count": {
          "required": false,
          "type": "number",
          "default": 1,
          "max": 100,
          "description": "생성할 데이터 개수"
        }
      },
      "examples": [
        "http://localhost:3000/api/mock?type=user",
        "http://localhost:3000/api/mock?type=card",
        "http://localhost:3000/api/mock?type=user&count=5"
      ]
    }
  }
}
```

#### 2. Mock 데이터 생성

```http
GET /api/mock?type={type}&count={count}
```

**파라미터:**
- `type` (필수): 생성할 데이터 타입 (`user` 또는 `card`)
- `count` (선택): 생성할 데이터 개수 (기본값: 1, 최대: 100)

**사용자 데이터 생성 예시:**

```bash
# 단일 사용자
curl http://localhost:3000/api/mock?type=user

# 여러 사용자 (5명)
curl http://localhost:3000/api/mock?type=user&count=5
```

**응답 예시:**
```json
{
  "type": "user",
  "total": 1,
  "data": {
    "id": "a1b2c3d4-e5f6-7890-abcd-ef1234567890",
    "username": "Minji_Kim",
    "realName": "김민지",
    "email": "minji@example.com",
    "phoneNumber": "010-1234-5678",
    "address": "(12345) 경기도 성남시 분당구 판교역로",
    "membershipLevel": "VIP",
    "accumulatedPoints": 3450,
    "createdAt": "2023-11-18T10:30:00.000Z"
  }
}
```

**카드 정보 생성 예시:**

```bash
# 단일 카드
curl http://localhost:3000/api/mock?type=card

# 여러 카드 (3개)
curl http://localhost:3000/api/mock?type=card&count=3
```

**응답 예시:**
```json
{
  "type": "card",
  "total": 1,
  "data": {
    "cardId": "b2c3d4e5-f6a7-8901-bcde-f12345678901",
    "cardIssuer": "Visa",
    "cardNumber": "4532-1234-5678-9010",
    "cvc": "123",
    "expiryDate": "2028-12-31",
    "cardType": "Credit",
    "isDefault": true
  }
}
```

## 📝 데이터 구조

### 사용자 (User) 데이터

| 필드 | 타입 | 설명 |
|------|------|------|
| id | string | UUID |
| username | string | 사용자명 |
| realName | string | 실명 (한국어) |
| email | string | 이메일 주소 |
| phoneNumber | string | 전화번호 |
| address | string | 주소 (한국어) |
| membershipLevel | string | 멤버십 등급 (Silver, Gold, VIP, VVIP) |
| accumulatedPoints | number | 누적 포인트 (0-50000) |
| createdAt | date | 가입일시 |

### 카드 (Card) 데이터

| 필드 | 타입 | 설명 |
|------|------|------|
| cardId | string | UUID |
| cardIssuer | string | 카드 발급사 |
| cardNumber | string | 카드 번호 |
| cvc | string | CVC 코드 |
| expiryDate | string | 만료일 (YYYY-MM-DD) |
| cardType | string | 카드 타입 (Credit, Debit, Prepaid) |
| isDefault | boolean | 기본 카드 여부 |

## 🔧 환경변수

| 변수명 | 설명 | 기본값 |
|--------|------|--------|
| PORT | 서버 포트 | 3000 |

`.env` 파일을 생성하여 포트를 설정할 수 있습니다:

```bash
PORT=3000
```

## 📦 프로젝트 구조

```
mockserver/
├── docs/
│   └── plan.md          # 프로젝트 계획 문서
├── node_modules/        # 의존성 패키지
├── .env                 # 환경변수 파일 (생성 필요)
├── .gitignore           # Git 제외 파일 목록
├── package.json         # 프로젝트 설정 및 의존성
├── package-lock.json    # 의존성 잠금 파일
├── README.md            # 프로젝트 설명서
└── server.js            # 메인 서버 파일
```

## 🧪 테스트

브라우저나 API 클라이언트(Postman, Insomnia 등)를 사용하여 테스트할 수 있습니다.

**브라우저에서 테스트:**
- 사용법 안내: http://localhost:3000/
- 사용자 데이터: http://localhost:3000/api/mock?type=user
- 카드 데이터: http://localhost:3000/api/mock?type=card

## 📄 라이선스

ISC

## 🤝 기여

이슈나 Pull Request를 환영합니다!

## 📞 문의

프로젝트에 대한 문의사항이 있으시면 이슈를 등록해주세요.


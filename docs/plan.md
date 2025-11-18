네, 요청하신 내용을 바탕으로 **Express.js** 프레임워크와 \*\*@faker-js/faker (한국어 모드)\*\*를 사용하여 간단한 목업(Mock) API 서버 코드를 작성해 드립니다.

이 서버는 `GET /api/mock?type=user` 또는 `GET /api/mock?type=card` 요청을 받아 가짜 데이터를 JSON 형태로 반환합니다.

루트 경로(`GET /`)에 접속하면 API 사용법을 JSON 형식으로 확인할 수 있습니다.

### 1\. 사전 준비 (프로젝트 설정)

먼저 폴더를 만들고 필요한 라이브러리를 설치해야 합니다. 터미널에서 아래 명령어를 순서대로 입력하세요.

```bash
# 1. 프로젝트 폴더 생성 및 초기화
mkdir shop-mock-api
cd shop-mock-api
npm init -y

# 2. 패키지 설치 (Express 웹 프레임워크 + Faker + dotenv)
npm install express @faker-js/faker dotenv

# 3. (선택) 서버 자동 재시작 도구 (개발 편의용)
npm install -D nodemon
```

> **중요:** ES Module(`import` 문법)을 사용하기 위해 `package.json` 파일을 열어 아래 줄을 추가해주세요.
>
> ```json
> "type": "module",
> ```

-----

### 2\. API 서버 코드 작성 (`server.js`)

프로젝트 폴더에 `server.js` 파일을 만들고 아래 코드를 붙여넣으세요.

```javascript
import 'dotenv/config';
import express from 'express';
import { fakerKO as faker } from '@faker-js/faker'; // 한국어 데이터 사용

const app = express();
const PORT = process.env.PORT || 3000; // 환경변수 PORT 사용, 없으면 기본값 3000

// 간단한 쇼핑몰 유저 생성 함수
const createShopUser = () => {
  return {
    id: faker.string.uuid(),
    username: faker.internet.userName(),
    realName: faker.person.fullName(),
    email: faker.internet.email(),
    phoneNumber: faker.phone.number(), // '010-xxxx-xxxx' 형식
    address: `(${faker.location.zipCode()}) ${faker.location.state()} ${faker.location.city()} ${faker.location.streetAddress()}`,
    membershipLevel: faker.helpers.arrayElement(['Silver', 'Gold', 'VIP', 'VVIP']),
    accumulatedPoints: faker.number.int({ min: 0, max: 50000 }),
    createdAt: faker.date.past({ years: 2 }), // 최근 2년 내 가입
  };
};

// 간단한 카드 정보 생성 함수
const createCardInfo = () => {
  return {
    cardId: faker.string.uuid(),
    cardIssuer: faker.finance.creditCardIssuer(),
    cardNumber: faker.finance.creditCardNumber(), // 실제 유효성은 없지만 형식은 맞는 번호
    cvc: faker.finance.creditCardCVV(),
    expiryDate: faker.date.future({ years: 5 }).toISOString().substring(0, 10), // YYYY-MM-DD
    cardType: faker.helpers.arrayElement(['Credit', 'Debit', 'Prepaid']),
    isDefault: faker.datatype.boolean(),
  };
};

// 루트 경로 - 사용법 안내
app.get('/', (req, res) => {
  res.status(200).json({
    message: 'Mock API 서버에 오신 것을 환영합니다!',
    description: '이 서버는 가짜 데이터를 생성하는 Mock API 서버입니다.',
    endpoints: {
      '/api/mock': {
        method: 'GET',
        description: 'Mock 데이터 생성',
        parameters: {
          type: {
            required: true,
            options: ['user', 'card'],
            description: '생성할 데이터 타입'
          },
          count: {
            required: false,
            type: 'number',
            default: 1,
            max: 100,
            description: '생성할 데이터 개수'
          }
        },
        examples: [
          `http://localhost:${PORT}/api/mock?type=user`,
          `http://localhost:${PORT}/api/mock?type=card`,
          `http://localhost:${PORT}/api/mock?type=user&count=5`
        ]
      }
    },
    responseFormat: {
      success: {
        type: 'string (user 또는 card)',
        total: 'number',
        data: 'object 또는 array'
      }
    }
  });
});

// API 엔드포인트 정의
app.get('/api/mock', (req, res) => {
  const { type, count } = req.query;
  
  // 생성할 데이터 개수 (기본값 1, 최대 100)
  const dataCount = count ? Math.min(parseInt(count), 100) : 1;
  
  let resultData = [];

  try {
    // type에 따른 분기 처리
    if (type === 'user') {
      // user 데이터 생성 (faker.helpers.multiple을 써도 되지만, for문으로 명시적 작성)
      for (let i = 0; i < dataCount; i++) {
        resultData.push(createShopUser());
      }
    } else if (type === 'card') {
      // card 데이터 생성
      for (let i = 0; i < dataCount; i++) {
        resultData.push(createCardInfo());
      }
    } else {
      // type이 없거나 잘못된 경우
      return res.status(400).json({
        message: "잘못된 요청입니다. 'type' 파라미터로 'user' 또는 'card'를 입력해주세요.",
        example: "/api/mock?type=user"
      });
    }

    // 성공 응답
    res.status(200).json({
      type: type,
      total: resultData.length,
      data: dataCount === 1 ? resultData[0] : resultData // 1개면 객체, 여러 개면 배열 반환
    });

  } catch (error) {
    console.error(error);
    res.status(500).json({ message: "서버 내부 오류" });
  }
});

// 서버 시작
app.listen(PORT, () => {
  console.log(`🛒 쇼핑몰 Mock 서버가 실행되었습니다: http://localhost:${PORT}`);
  console.log(`👉 사용법 안내: http://localhost:${PORT}/`);
  console.log(`👉 테스트 예시 (유저): http://localhost:${PORT}/api/mock?type=user`);
  console.log(`👉 테스트 예시 (카드): http://localhost:${PORT}/api/mock?type=card`);
});
```

-----

### 3\. 환경변수 설정 (선택사항)

프로젝트 루트에 `.env` 파일을 생성하여 포트를 설정할 수 있습니다:

```bash
# .env 파일
PORT=3000
```

> **참고:** `.env` 파일이 없거나 `PORT` 환경변수가 설정되지 않으면 기본값 3000을 사용합니다.

### 4\. 실행 및 테스트 방법

1.  **서버 실행:**

    ```bash
    npm start
    # 또는
    node server.js
    ```

2.  **브라우저 또는 포스트맨(Postman)에서 접속:**

      * **사용법 안내 (루트 경로):**
        `http://localhost:3000/`
        
        루트 경로에 접속하면 API 사용법을 JSON 형식으로 확인할 수 있습니다.

      * **유저 정보 1명 조회:**
        `http://localhost:3000/api/mock?type=user`

      * **카드 정보 1개 조회:**
        `http://localhost:3000/api/mock?type=card`

      * **[응용] 유저 5명 목록 조회 (count 파라미터 추가됨):**
        `http://localhost:3000/api/mock?type=user&count=5`

### 5\. 결과 예시 (JSON)

**요청: `GET /` (루트 경로 - 사용법 안내)**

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
  },
  "responseFormat": {
    "success": {
      "type": "string (user 또는 card)",
      "total": "number",
      "data": "object 또는 array"
    }
  }
}
```

**요청: `GET /api/mock?type=user`**

```json
{
  "type": "user",
  "total": 1,
  "data": {
    "id": "a1b2c3d4-...",
    "username": "Minji_Kim",
    "realName": "김민지",
    "email": "minji@example.com",
    "phoneNumber": "010-1234-5678",
    "address": "(12345) 경기도 성남시 분당구 판교역로",
    "membershipLevel": "VIP",
    "accumulatedPoints": 3450,
    "createdAt": "2023-11-18T..."
  }
}
```

이제 이 코드를 실행해두고 앱에서 API를 호출하여 테스트를 진행하시면 됩니다. 추가하고 싶은 필드(예: 주문 내역, 장바구니)가 있다면 `createShopUser` 함수 안에 내용을 추가하기만 하면 됩니다.
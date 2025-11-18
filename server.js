import 'dotenv/config';
import express from 'express';
import { fakerKO as faker } from '@faker-js/faker'; // 한국어 데이터 사용

const app = express();
const PORT = process.env.PORT || 3000;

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
  console.log(`👉 테스트 예시 (유저): http://localhost:${PORT}/api/mock?type=user`);
  console.log(`👉 테스트 예시 (카드): http://localhost:${PORT}/api/mock?type=card`);
});


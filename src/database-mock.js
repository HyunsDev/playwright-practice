// 이 파일은 발표 예제를 위해 MongoDB를 흉내 내는 mock 데이터베이스입니다.
// 이 레포지토리를 살펴보는 중이라면 파일의 내부 구현을 자세히 살펴보기보다,
// "MongoDB와 비슷한 메서드를 제공하는 가짜 저장소" 정도로만 이해하면 됩니다.

// 이 코드는 아예 보지 않고 넘어가도 발표 내용을 이해하는 데는 전혀 지장이 없습니다.

// crypto는 Node.js에 기본으로 들어있는 보안/암호화 관련 모듈입니다.
// 여기서는 MongoDB의 ObjectId처럼 문서마다 고유한 _id를 만들기 위해 사용합니다.
const crypto = require("node:crypto");

// JavaScript의 class는 관련 데이터와 함수를 하나로 묶는 문법입니다.
// MockDatabase는 여러 컬렉션을 관리하는 "가짜 데이터베이스" 역할을 합니다.
class MockDatabase {
  constructor() {
    // collections는 모든 컬렉션 데이터를 보관하는 최상위 저장소입니다.
    // Map은 key-value 형태의 자료구조이고, 여기서는 컬렉션 이름을 key로 사용합니다.
    // 예: "users" -> 사용자 컬렉션, "sessions" -> 세션 컬렉션
    this.collections = new Map();
  }

  // MongoDB의 db.collection("users")와 비슷한 역할을 하는 메서드입니다.
  collection(name) {
    if (!this.collections.has(name)) {
      // 처음 요청된 컬렉션이면 MockCollection 인스턴스를 새로 만들어 저장합니다.
      this.collections.set(name, new MockCollection(name));
    }

    return this.collections.get(name);
  }

  // 테스트를 시작하기 전에 모든 컬렉션의 데이터를 비우는 메서드입니다.
  // 실제 MongoDB라면 테스트 DB를 drop 하거나 컬렉션을 비우는 작업에 해당합니다.
  reset() {
    // 기존 컬렉션 객체는 유지하고, 각 컬렉션 안의 문서만 비웁니다.
    // 이렇게 하면 이미 usersCollection처럼 변수에 담아 둔 컬렉션도 계속 사용할 수 있습니다.
    this.collections.forEach((collection) => {
      collection.deleteMany();
    });
  }
}

// MockCollection은 하나의 컬렉션을 표현합니다.
// 실제 MongoDB 컬렉션처럼 findOne, insertOne, deleteOne 메서드를 제공합니다.
class MockCollection {
  constructor(name) {
    this.name = name;

    // documents 배열이 이 컬렉션의 실제 저장 공간입니다.
    // 서버가 재시작되면 메모리가 비워지므로 이 데이터도 모두 사라집니다.
    this.documents = [];
  }

  // MongoDB의 간단한 filter 객체처럼 문서가 조건에 맞는지 검사합니다.
  // 예: filter가 { email: "a@test.com" }이면 document.email 값이 같은지 확인합니다.
  isMatch(document, filter) {
    // Object.entries(filter)는 객체를 [key, value] 쌍의 배열로 바꿉니다.
    // every()는 모든 조건이 true일 때만 true를 반환합니다.
    return Object.entries(filter).every(
      ([key, value]) => document[key] === value,
    );
  }

  // 저장소 안의 원본 객체를 그대로 밖으로 내보내지 않기 위해 복사본을 만듭니다.
  // 이렇게 하면 API 코드가 반환받은 객체를 수정해도 mock DB 내부 데이터가 바로 바뀌지 않습니다.
  clone(document) {
    return structuredClone(document);
  }

  // MongoDB의 findOne처럼 조건에 맞는 문서 하나를 찾습니다.
  async findOne(filter) {
    // 배열에서 filter 조건에 맞는 첫 번째 문서를 찾습니다.
    const document = this.documents.find((item) => this.isMatch(item, filter));

    // 문서를 찾으면 복사본을 반환하고, 없으면 MongoDB처럼 null을 반환합니다.
    return document ? this.clone(document) : null;
  }

  // MongoDB의 insertOne처럼 문서 하나를 저장하고 insertedId를 반환합니다.
  async insertOne(document) {
    // 저장할 문서에 _id를 붙여 새 객체를 만듭니다.
    // ...document는 전달받은 문서의 필드를 펼쳐 넣는 문법입니다.
    const documentToInsert = {
      // 진짜 MongoDB는 보통 ObjectId를 만들지만, 이 mock DB에서는 UUID로 _id를 흉내냅니다.
      _id: crypto.randomUUID(),
      ...document,
    };

    // 배열에 문서를 추가합니다. 이 부분이 실제 저장 역할을 합니다.
    this.documents.push(documentToInsert);

    // MongoDB의 insertOne 결과와 비슷하게 성공 여부와 새 문서 ID를 반환합니다.
    return {
      acknowledged: true,
      insertedId: documentToInsert._id,
    };
  }

  // MongoDB의 deleteOne처럼 조건에 맞는 문서 하나를 삭제합니다.
  async deleteOne(filter) {
    // 삭제할 문서의 위치를 찾습니다. 없으면 -1이 나옵니다.
    const index = this.documents.findIndex((item) => this.isMatch(item, filter));

    if (index === -1) {
      // 삭제할 문서가 없으면 deletedCount를 0으로 반환합니다.
      return {
        acknowledged: true,
        deletedCount: 0,
      };
    }

    // splice(index, 1)은 해당 위치의 문서 1개를 배열에서 제거합니다.
    this.documents.splice(index, 1);

    // 삭제에 성공했으므로 deletedCount를 1로 반환합니다.
    return {
      acknowledged: true,
      deletedCount: 1,
    };
  }

  // MongoDB의 deleteMany처럼 여러 문서를 한 번에 삭제합니다.
  // 이 예제에서는 테스트 DB 초기화용으로만 사용하므로 filter 없이 전체 문서를 비웁니다.
  deleteMany() {
    const deletedCount = this.documents.length;

    // 배열을 새로 만들지 않고 length를 0으로 줄이면 기존 배열 객체가 그대로 비워집니다.
    this.documents.length = 0;

    return {
      acknowledged: true,
      deletedCount,
    };
  }
}

// 앱 전체에서 함께 사용할 mock database 인스턴스를 하나 만듭니다.
const db = new MockDatabase();

// 다른 파일에서 const { db } = require("../database-mock") 형태로 가져다 쓸 수 있게 내보냅니다.
module.exports = {
  db,
};

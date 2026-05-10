# タスク管理アプリ

Next.js (TypeScript) + FastAPI (Python) + MySQL + Docker 構成のタスク管理アプリ。

## 機能
- タスクのCRUD
- フィールド: タイトル / 詳細 / 開始日時 / 終了日時 / ステータス(TODO/IN_PROGRESS/DONE) / 依存関係

## 起動

```bash
docker compose up --build
```

- フロントエンド: http://localhost:3000
- API: http://localhost:8000  (Swagger UI: http://localhost:8000/docs)
- MySQL: localhost:3306 (taskuser / taskpass)

## テスト

### 単体テスト (backend / pytest)
```bash
cd backend
pip install -r requirements.txt
pytest
```

または Docker で:
```bash
docker compose run --rm backend pytest
```

### E2Eテスト (Playwright)
事前に `docker compose up` でアプリを起動した状態で、別ターミナルから:
```bash
cd frontend
npm install
npm run test:e2e:install
npm run test:e2e
```

## ディレクトリ構成
```
tra/
├── docker-compose.yml
├── backend/        FastAPI + SQLAlchemy
│   ├── app/
│   └── tests/      pytest 単体テスト
└── frontend/       Next.js (App Router)
    ├── app/
    ├── lib/
    └── e2e/        Playwright E2Eテスト
```

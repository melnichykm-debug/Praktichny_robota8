# Практична робота №8 — Streams in Node.js

Проєкт реалізований на чистому Node.js без Express та інших фреймворків.

## Виконані вправи

- 8.1 — читання локального файлу через `fs.createReadStream()` і передача у HTTP response.
- 8.2 — запис тіла HTTP-запиту у файл через writable stream.
- 8.3 — трансформація даних під час стрімінгу через `Transform` stream.
- 8.4 — підрахунок кількості chunks і bytes у тілі запиту.
- 8.5 — коректна обробка помилок stream-ів без падіння сервера.

## Структура

```text
practice-8-streams/
├─ data/
│  └─ file.txt
├─ src/
│  ├─ 8.1-stream-file-response.js
│  ├─ 8.2-write-request-to-file.js
│  ├─ 8.3-transform-uppercase.js
│  ├─ 8.4-count-chunks-bytes.js
│  ├─ 8.5-stream-error-handling.js
│  └─ common.js
├─ package.json
├─ README.md
└─ server.js
```

## Запуск усіх endpoint-ів одним сервером

```bash
npm start
```

або

```bash
node server.js 3000
```

## Перевірка через curl

### 8.1 Stream file to response

```bash
curl -i "http://127.0.0.1:3000/file?fileName=file.txt"
```

### 8.2 Write request body to file

```bash
curl -i -X POST "http://127.0.0.1:3000/upload?fileName=result.txt" --data "Hello writable stream"
```

### 8.3 Transform stream to uppercase

```bash
curl -i -X POST http://127.0.0.1:3000/uppercase --data "hello node streams"
```

### 8.4 Count chunks and bytes

```bash
curl -i -X POST http://127.0.0.1:3000/stats --data "hello chunks"
```

### 8.5 Safe stream error handling

```bash
curl -i "http://127.0.0.1:3000/safe-file?fileName=file.txt"
curl -i "http://127.0.0.1:3000/safe-file?fileName=missing.txt"
```

## Негативні сценарії

Неправильний маршрут:

```bash
curl -i http://127.0.0.1:3000/wrong
```

Неправильний метод:

```bash
curl -i -X POST "http://127.0.0.1:3000/file?fileName=file.txt"
```

Відсутній `fileName`:

```bash
curl -i http://127.0.0.1:3000/file
```

## Запуск окремих вправ

```bash
npm run file
npm run upload
npm run uppercase
npm run stats
npm run safe
```

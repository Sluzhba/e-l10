# MongoDB Docker Commands

## Керування контейнером

### Запуск MongoDB контейнера
```bash
docker run -d --name studentdb-mongo -p 27017:27017 -e MONGO_INITDB_DATABASE=studentDB mongo:latest
```

### Перевірка статусу контейнера
```bash
docker ps
```

### Підключення до MongoDB shell
```bash
docker exec -it studentdb-mongo mongosh
```

### Виконання скрипта
```bash
# Копіювання файлу в контейнер
docker cp mongodb-tasks-improved.js studentdb-mongo:/tmp/

# Виконання скрипта
docker exec studentdb-mongo mongosh --file /tmp/mongodb-tasks-improved.js
```

### Зупинка та видалення контейнера
```bash
# Зупинка
docker stop studentdb-mongo

# Видалення контейнера
docker rm studentdb-mongo

# Видалення образу (якщо потрібно)
docker rmi mongo:latest
```

## Корисні команди MongoDB

### Підключення до конкретної бази даних
```javascript
use('studentDB');
```

### Перегляд всіх баз даних
```javascript
show dbs;
```

### Перегляд колекцій у поточній базі
```javascript
show collections;
```

### Отримання інформації про колекцію
```javascript
db.assignments.stats();
```

### Перегляд індексів
```javascript
db.assignments.getIndexes();
```

### Видалення колекції
```javascript
db.assignments.drop();
```

### Видалення бази даних
```javascript
db.dropDatabase();
```

## Резервне копіювання та відновлення

### Експорт колекції в JSON
```bash
docker exec studentdb-mongo mongoexport --db=studentDB --collection=assignments --out=/tmp/assignments.json
docker cp studentdb-mongo:/tmp/assignments.json ./assignments_backup.json
```

### Імпорт колекції з JSON
```bash
docker cp ./assignments_backup.json studentdb-mongo:/tmp/assignments_restore.json
docker exec studentdb-mongo mongoimport --db=studentDB --collection=assignments --file=/tmp/assignments_restore.json
```

### Повний дамп бази даних
```bash
docker exec studentdb-mongo mongodump --db=studentDB --out=/tmp/backup
docker cp studentdb-mongo:/tmp/backup ./mongodb_backup
```

### Відновлення з дампу
```bash
docker cp ./mongodb_backup studentdb-mongo:/tmp/restore
docker exec studentdb-mongo mongorestore /tmp/restore
```

## Моніторинг та налагодження

### Перегляд логів контейнера
```bash
docker logs studentdb-mongo
```

### Перегляд логів у реальному часі
```bash
docker logs -f studentdb-mongo
```

### Перегляд використання ресурсів
```bash
docker stats studentdb-mongo
```

### Підключення до bash в контейнері
```bash
docker exec -it studentdb-mongo bash
```

## Налаштування безпеки (для продакшену)

### Запуск з автентифікацією
```bash
docker run -d --name studentdb-mongo-secure \
  -p 27017:27017 \
  -e MONGO_INITDB_ROOT_USERNAME=admin \
  -e MONGO_INITDB_ROOT_PASSWORD=secretpassword \
  -e MONGO_INITDB_DATABASE=studentDB \
  mongo:latest
```

### Підключення з автентифікацією
```bash
docker exec -it studentdb-mongo-secure mongosh -u admin -p secretpassword --authenticationDatabase admin
```
# MongoDB Learning Project

Цей проєкт демонструє роботу з MongoDB в Docker контейнері для вивчення основних операцій бази даних.

## Файли проєкту

### Основні файли MongoDB
- **`mongodb-tasks-improved.js`** - Головний скрипт з усіма завданнями MongoDB (CRUD, агрегація, індекси)
- **`mongodb-advanced-examples.js`** - Додаткові приклади для поглибленого вивчення
- **`MongoDB-Report.md`** - Детальний звіт про виконані завдання
- **`docker-mongodb-commands.md`** - Корисні команди для роботи з MongoDB в Docker

### Структура завдань

#### Завдання 1: Основні CRUD операції
- Створення бази даних `studentDB` та колекції `assignments`
- Додавання 5 документів з полями: name, subject, score
- Пошук документів з score > 80
- Оновлення документа (збільшення score на 5)
- Видалення документа з найнижчим балом
- Проекція даних (тільки name та score)

#### Завдання 2: Агрегаційні операції
- Групування за предметами з обчисленням середнього балу
- Фільтрація результатів (середній бал > 75)

#### Завдання 3: Робота з індексами
- Створення унікального індексу для поля name
- Пошук з використанням індексу
- Аналіз ефективності через explain()

## Швидкий старт

### 1. Запуск MongoDB в Docker
```bash
docker run -d --name studentdb-mongo -p 27017:27017 -e MONGO_INITDB_DATABASE=studentDB mongo:latest
```

### 2. Виконання основних завдань
```bash
docker cp mongodb-tasks-improved.js studentdb-mongo:/tmp/
docker exec studentdb-mongo mongosh --file /tmp/mongodb-tasks-improved.js
```

### 3. Додаткові приклади
```bash
docker cp mongodb-advanced-examples.js studentdb-mongo:/tmp/
docker exec studentdb-mongo mongosh --file /tmp/mongodb-advanced-examples.js
```

### 4. Інтерактивна робота
```bash
docker exec -it studentdb-mongo mongosh
```

## Результати навчання

✅ **CRUD операції** - створення, читання, оновлення, видалення  
✅ **Агрегація** - групування, фільтрація, обчислення  
✅ **Індексація** - створення індексів, аналіз ефективності  
✅ **Проекція** - вибірковий вивід полів  
✅ **Explain()** - аналіз планів виконання запитів  

## Статистика проєкту
- База даних: studentDB
- Колекція: assignments
- Документів: 4 (після виконання всіх операцій)
- Індексів: 2 (_id_, name_1)
- Предметів: 3 (Математика, Фізика, Хімія)

Детальну інформацію дивіться у файлі `MongoDB-Report.md`.
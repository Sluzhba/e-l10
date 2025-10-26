// MongoDB Tasks Script (Improved)
// Підключення до бази даних studentDB

// Переключення на базу даних studentDB
use('studentDB');

// Спочатку очистимо колекцію, якщо вона існує
db.assignments.drop();

// Завдання 1: Створення колекції assignments та додавання документів
print("=== Завдання 1: Створення колекції та додавання документів ===");

// Створюємо колекцію assignments та додаємо 5 документів
const insertResult = db.assignments.insertMany([
  { name: "Андрій Петренко", subject: "Математика", score: 85 },
  { name: "Марія Іваненко", subject: "Фізика", score: 92 },
  { name: "Олексій Коваленко", subject: "Математика", score: 78 },
  { name: "Анна Сидоренко", subject: "Хімія", score: 88 },
  { name: "Дмитро Бондаренко", subject: "Фізика", score: 76 }
]);

print(`Додано ${Object.keys(insertResult.insertedIds).length} документів до колекції assignments`);

// Виводимо всі документи для перевірки
print("\nВсі документи в колекції assignments:");
db.assignments.find().forEach(doc => {
  print(`- ${doc.name}: ${doc.subject}, ${doc.score} балів`);
});

// Завдання 1.1: Знайти всі документи з score > 80
print("\n=== Пошук документів з score > 80 ===");
const highScorers = db.assignments.find({ score: { $gt: 80 } }).toArray();
print(`Знайдено ${highScorers.length} студентів з балом > 80:`);
highScorers.forEach(doc => {
  print(`- ${doc.name}: ${doc.score} балів`);
});

// Завдання 1.2: Оновити документ (збільшити score на 5 для студента з score < 85)
print("\n=== Оновлення документа (score + 5) ===");
const studentToUpdate = db.assignments.findOne({ score: { $lt: 85 } });
if (studentToUpdate) {
  print(`Оновлюємо бал для ${studentToUpdate.name} з ${studentToUpdate.score} на ${studentToUpdate.score + 5}`);
  const updateResult = db.assignments.updateOne(
    { _id: studentToUpdate._id },
    { $inc: { score: 5 } }
  );
  print(`Оновлено документів: ${updateResult.modifiedCount}`);
} else {
  print("Не знайдено студентів з балом < 85");
}

// Перевіряємо результат оновлення
print("\nДокументи після оновлення:");
db.assignments.find().forEach(doc => {
  print(`- ${doc.name}: ${doc.subject}, ${doc.score} балів`);
});

// Завдання 1.3: Видалити документ з найнижчим балом
print("\n=== Видалення документа з найнижчим балом ===");
const lowestScoreArray = db.assignments.find({}).sort({ score: 1 }).limit(1).toArray();
if (lowestScoreArray.length > 0) {
  const lowestScore = lowestScoreArray[0];
  print(`Студент з найнижчим балом: ${lowestScore.name} (${lowestScore.score} балів)`);
  const deleteResult = db.assignments.deleteOne({ _id: lowestScore._id });
  print(`Видалено документів: ${deleteResult.deletedCount}`);
} else {
  print("Не знайдено документів для видалення");
}

// Завдання 1.4: Проекція - вивести тільки ім'я та бал
print("\n=== Проекція: тільки ім'я та бал ===");
const projection = db.assignments.find({}, { name: 1, score: 1, _id: 0 }).toArray();
projection.forEach(doc => {
  print(`- ${doc.name}: ${doc.score} балів`);
});

// Завдання 2: Агрегаційні операції
print("\n=== Завдання 2: Агрегаційні операції ===");

// Групування за предметом та обчислення середнього балу
print("Середній бал за кожним предметом:");
const avgBySubject = db.assignments.aggregate([
  {
    $group: {
      _id: "$subject",
      averageScore: { $avg: "$score" },
      studentCount: { $sum: 1 }
    }
  },
  {
    $sort: { averageScore: -1 }
  }
]).toArray();

avgBySubject.forEach(result => {
  print(`- ${result._id}: ${result.averageScore.toFixed(2)} балів (${result.studentCount} студентів)`);
});

// Фільтрація результатів (середній бал > 75)
print("\nПредмети з середнім балом > 75:");
const highAvgSubjects = db.assignments.aggregate([
  {
    $group: {
      _id: "$subject",
      averageScore: { $avg: "$score" },
      studentCount: { $sum: 1 }
    }
  },
  {
    $match: { averageScore: { $gt: 75 } }
  },
  {
    $sort: { averageScore: -1 }
  }
]).toArray();

if (highAvgSubjects.length > 0) {
  highAvgSubjects.forEach(result => {
    print(`- ${result._id}: ${result.averageScore.toFixed(2)} балів`);
  });
} else {
  print("Немає предметів з середнім балом > 75");
}

// Завдання 3: Робота з індексами
print("\n=== Завдання 3: Робота з індексами ===");

// Створення унікального індексу для поля name
print("Створення унікального індексу для поля 'name':");
try {
  const indexResult = db.assignments.createIndex({ name: 1 }, { unique: true });
  print(`Створено індекс: ${indexResult}`);
} catch (error) {
  print(`Помилка створення індексу: ${error.message}`);
}

// Перевірка існуючих індексів
print("\nСписок індексів:");
const indexes = db.assignments.getIndexes();
indexes.forEach(index => {
  const unique = index.unique ? " (унікальний)" : "";
  print(`- ${JSON.stringify(index.key)} (${index.name})${unique}`);
});

// Пошук студентів, чиї імена починаються на 'А'
print("\nПошук студентів з іменами, що починаються на 'А':");
const studentsWithA = db.assignments.find({ name: /^А/ }).toArray();
if (studentsWithA.length > 0) {
  studentsWithA.forEach(doc => {
    print(`- ${doc.name}: ${doc.score} балів`);
  });
} else {
  print("Не знайдено студентів з іменами на 'А'");
}

// Аналіз ефективності запиту з explain()
print("\n=== Аналіз ефективності запиту ===");
print("Explain для пошуку за іменем (з індексом):");

// Спочатку рахуємо фактичну кількість результатів
const actualResults = db.assignments.find({ name: /^А/ }).toArray();
const actualCount = actualResults.length;

const explainResult = db.assignments.find({ name: /^А/ }).explain("executionStats");
const execStats = explainResult.executionStats;
print(`Час виконання: ${execStats.executionTimeMillis}ms`);
print(`Документів перевірено: ${execStats.totalDocsExamined}`);
print(`Документів повернено: ${execStats.totalDocsReturned || actualCount}`);
print(`Фактично знайдено: ${actualCount} документів`);

const stage = execStats.executionStages;
if (stage.stage === "IXSCAN") {
  print(`Використано індекс: ${stage.indexName || "index scan"}`);
} else if (stage.stage === "COLLSCAN") {
  print("Використано повне сканування колекції (COLLSCAN)");
} else if (stage.stage === "FETCH") {
  // Перевіряємо вкладені етапи для FETCH
  if (stage.inputStage && stage.inputStage.stage === "IXSCAN") {
    print(`Використано індекс через FETCH: ${stage.inputStage.indexName || "index scan"}`);
  } else {
    print(`Тип сканування: ${stage.stage}`);
  }
} else {
  print(`Тип сканування: ${stage.stage}`);
}

// Додаткові статистики
print("\n=== Загальна статистика колекції ===");
const stats = db.assignments.stats();
print(`Кількість документів: ${stats.count}`);
print(`Розмір колекції: ${stats.size} байт`);
print(`Середній розмір документа: ${stats.avgObjSize} байт`);
print(`Кількість індексів: ${stats.nindexes}`);

// Демонстрація різниці в продуктивності до та після індексації
print("\n=== Демонстрація ефективності індексу ===");

// Спочатку рахуємо фактичні результати для обох тестів
const testQuery = { name: /^А/ };
const actualResultsCount = db.assignments.find(testQuery).count();

// Тест без індексу (видаляємо індекс на ім'я)
print("Тестування без індексу:");
db.assignments.dropIndex("name_1");
const explainWithoutIndex = db.assignments.find(testQuery).explain("executionStats");
const withoutIndexStats = explainWithoutIndex.executionStats;
print(`Без індексу - час: ${withoutIndexStats.executionTimeMillis}ms, тип: ${withoutIndexStats.executionStages.stage}`);
print(`  Документів перевірено: ${withoutIndexStats.totalDocsExamined}`);
print(`  Документів повернено: ${withoutIndexStats.totalDocsReturned || actualResultsCount}`);

// Відновлюємо індекс
db.assignments.createIndex({ name: 1 }, { unique: true });
const explainWithIndex = db.assignments.find(testQuery).explain("executionStats");
const withIndexStats = explainWithIndex.executionStats;
print(`З індексом - час: ${withIndexStats.executionTimeMillis}ms, тип: ${withIndexStats.executionStages.stage}`);
print(`  Документів перевірено: ${withIndexStats.totalDocsExamined}`);
print(`  Документів повернено: ${withIndexStats.totalDocsReturned || actualResultsCount}`);

// Висновок
const efficiency = withoutIndexStats.totalDocsExamined > 0 ? 
  ((withoutIndexStats.totalDocsExamined - withIndexStats.totalDocsExamined) / withoutIndexStats.totalDocsExamined * 100).toFixed(1) : 0;
print(`\nЕфективність індексу: зменшення кількості перевірених документів на ${efficiency}%`);

print("\n=== Всі завдання виконано успішно! ===");
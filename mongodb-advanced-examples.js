// Інтерактивні команди MongoDB для подальшої роботи
// Виконувати окремо в mongosh

// Підключення до бази даних
use('studentDB');

// === ДОДАТКОВІ ПРИКЛАДИ ===

// 1. Додавання нових студентів (з обробкою помилки унікальності)
print("=== Додавання нових студентів ===");
try {
  db.assignments.insertOne({ name: "Василь Шевченко", subject: "Історія", score: 91 });
  print("Додано Василя Шевченка");
} catch (error) {
  print(`Помилка: ${error.message}`);
}

// 2. Складні запити з множинними умовами
print("\n=== Складні запити ===");
print("Студенти з Математики або Фізики з балом > 80:");
db.assignments.find({
  $and: [
    { subject: { $in: ["Математика", "Фізика"] } },
    { score: { $gt: 80 } }
  ]
}).forEach(doc => print(`- ${doc.name}: ${doc.subject}, ${doc.score}`));

// 3. Оновлення множинних документів
print("\n=== Масове оновлення ===");
const updateMany = db.assignments.updateMany(
  { subject: "Фізика" },
  { $inc: { score: 2 } }
);
print(`Оновлено ${updateMany.modifiedCount} документів з Фізики (+2 бали)`);

// 4. Агрегація з розширеною статистикою
print("\n=== Розширена агрегація ===");
db.assignments.aggregate([
  {
    $group: {
      _id: "$subject",
      averageScore: { $avg: "$score" },
      minScore: { $min: "$score" },
      maxScore: { $max: "$score" },
      totalStudents: { $sum: 1 },
      students: { $push: "$name" }
    }
  },
  {
    $project: {
      subject: "$_id",
      statistics: {
        average: { $round: ["$averageScore", 2] },
        min: "$minScore",
        max: "$maxScore",
        range: { $subtract: ["$maxScore", "$minScore"] },
        count: "$totalStudents"
      },
      studentList: "$students",
      _id: 0
    }
  },
  { $sort: { "statistics.average": -1 } }
]).forEach(result => {
  print(`\n${result.subject}:`);
  print(`  Середній бал: ${result.statistics.average}`);
  print(`  Діапазон: ${result.statistics.min}-${result.statistics.max} (розбіжність: ${result.statistics.range})`);
  print(`  Студенти (${result.statistics.count}): ${result.studentList.join(", ")}`);
});

// 5. Пошук з регулярними виразами
print("\n=== Пошук з регулярними виразами ===");
print("Студенти з іменами, що містять 'ен':");
db.assignments.find({ name: /ен/i }).forEach(doc => {
  print(`- ${doc.name}`);
});

// 6. Сортування та лімітування
print("\n=== Топ-3 студенти за балами ===");
db.assignments.find({}, { name: 1, score: 1, _id: 0 })
  .sort({ score: -1 })
  .limit(3)
  .forEach((doc, index) => {
    print(`${index + 1}. ${doc.name}: ${doc.score} балів`);
  });

// 7. Підрахунок документів з умовами
print("\n=== Статистика за балами ===");
const excellentCount = db.assignments.countDocuments({ score: { $gte: 90 } });
const goodCount = db.assignments.countDocuments({ score: { $gte: 80, $lt: 90 } });
const satisfactoryCount = db.assignments.countDocuments({ score: { $gte: 70, $lt: 80 } });
const totalCount = db.assignments.countDocuments({});

print(`Відмінно (90+): ${excellentCount} студентів (${((excellentCount/totalCount)*100).toFixed(1)}%)`);
print(`Добре (80-89): ${goodCount} студентів (${((goodCount/totalCount)*100).toFixed(1)}%)`);
print(`Задовільно (70-79): ${satisfactoryCount} студентів (${((satisfactoryCount/totalCount)*100).toFixed(1)}%)`);
print(`Загалом: ${totalCount} студентів`);

// 8. Створення складного індексу
print("\n=== Створення складного індексу ===");
try {
  db.assignments.createIndex({ subject: 1, score: -1 }, { name: "subject_score_index" });
  print("Створено складний індекс: subject (зростання) + score (спадання)");
} catch (error) {
  print(`Індекс вже існує: ${error.message}`);
}

// 9. Аналіз індексів
print("\n=== Аналіз використання індексів ===");
const explainComplex = db.assignments.find({ subject: "Фізика" }).sort({ score: -1 }).explain("executionStats");
print(`Пошук з сортуванням - використано: ${explainComplex.executionStats.executionStages.stage}`);

// 10. Резервне копіювання (експорт в JSON)
print("\n=== Експорт даних ===");
const allData = db.assignments.find({}).toArray();
print(`Готово до експорту: ${allData.length} документів`);
print("Дані для експорту:");
print(JSON.stringify(allData, null, 2));

print("\n=== Додаткові завдання виконано! ===");
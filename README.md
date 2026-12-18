# Кінотека (варіант 5) — практикуми №5–8, PHP

Студент: Тихенко Микола, ІМ-42. Домен: **Кінотека** (таблиця `movies`: id, title, director, year, genre, rating).

## Запуск
1. Потрібні PHP ≥ 8.1 з розширеннями `pdo_mysql`, `mbstring` (у XAMPP увімкнені) і MySQL/MariaDB.
2. Створити БД (**обов'язково з кодуванням клієнта utf8mb4**, інакше кирилиця зіпсується):
   `mysql -uroot --default-character-set=utf8mb4 < sql/schema.sql`
   (або імпортуйте `sql/schema.sql` у phpMyAdmin).
3. Параметри підключення — змінні оточення `DB_HOST`, `DB_NAME`, `DB_USER`, `DB_PASS`
   (за замовчуванням `127.0.0.1`, `kinoteka`, `root`, порожній пароль) або правте `db.php`.
4. Запуск: `php -S localhost:8080` у папці проєкту (або покласти папку в `htdocs`).
5. Відкрити `http://localhost:8080/index.php` (AJAX) та `http://localhost:8080/movies.php` (класична версія).

## Де що лежить
| Практикум | Файли |
|---|---|
| №5 AJAX/JSON | `api_list.php`, `api_add.php`, `index.php`, `script.js`, `style.css` |
| №6 власний API | `api.php`, `API.md` |
| №7 навантаження | `seed.php`, `profile.php`, `sql/lab7_index_explain.sql`, `lib/cache.php`, `docs/REPORT_LAB7.md` |
| №8 безпека | `movies.php`, `movies.js`, `bootstrap.php` (CSRF/помилки), `tests/security_check.sh`, `docs/REPORT_LAB8.md` |
| спільне | `db.php`, `bootstrap.php`, `lib/repository.php`, `sql/schema.sql`, `tests/api_smoke.sh` |

Покроковий опис виконання кожної роботи — `docs/GUIDE.md`.

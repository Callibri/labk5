'use strict';
/*
 * Статична демо-версія script.js для GitHub Pages.
 * Логіка та сама, що в справжньому script.js (fetch → JSON → DOM без перезавантаження),
 * але «сервер» замінено: список читається з movies.json, а api_add.php імітується в пам'яті.
 */

const resultsEl = document.getElementById('results');
const searchEl  = document.getElementById('search');
const summaryEl = document.getElementById('summary');
const messageEl = document.getElementById('message');
const formEl    = document.getElementById('add-form');

let allMovies = [];     // «таблиця movies»
let movies = [];        // фільми, що зараз показані
let currentQuery = '';

function showMessage(text, isError = true) {
    messageEl.textContent = text;
    messageEl.className = 'message ' + (isError ? 'error' : 'ok');
    messageEl.hidden = false;
}
function clearMessage() { messageEl.hidden = true; }

/** Імітація api_list.php: фільтр за назвою + середній рейтинг жанру */
async function fetchList(query) {
    let response;
    try {
        response = await fetch('movies.json');
    } catch (err) {
        throw new Error('Не вдалося зв\'язатися із сервером. Перевірте з\'єднання.');
    }
    if (!response.ok) throw new Error(`Помилка сервера (HTTP ${response.status})`);
    if (allMovies.length === 0) {
        const payload = await response.json();
        allMovies = payload.data;
    }
    const q = query.toLowerCase();
    return allMovies
        .filter(m => m.title.toLowerCase().includes(q))
        .map(m => ({ ...m, genre_avg_rating: genreAverage(m.genre) }));
}

function genreAverage(genre) {
    const same = allMovies.filter(m => m.genre === genre);
    return same.reduce((s, m) => s + Number(m.rating), 0) / same.length;
}

/** Імітація api_add.php: серверна валідація + «INSERT» */
function fakeAdd(data) {
    const errors = [];
    const title = String(data.title || '').trim();
    const director = String(data.director || '').trim();
    const genre = String(data.genre || '').trim();
    const year = Number(data.year);
    const rating = Number(data.rating);
    if (!title) errors.push('title');
    if (!director) errors.push('director');
    if (!genre) errors.push('genre');
    if (!Number.isInteger(year) || year < 1888 || year > 2100) errors.push('year');
    if (!(rating >= 1 && rating <= 10)) errors.push('rating');
    if (errors.length) throw new Error('Некоректні або відсутні поля: ' + errors.join(', '));
    const movie = { id: Math.max(0, ...allMovies.map(m => m.id)) + 1, title, director, year, genre, rating };
    allMovies.push(movie);
    return { ...movie, genre_avg_rating: genreAverage(genre) };
}

function createCard(movie) {
    const card = document.createElement('article');
    card.className = 'card';
    card.dataset.id = movie.id;
    card.dataset.genre = movie.genre;

    const title = document.createElement('h3');
    title.textContent = movie.title;

    const meta = document.createElement('p');
    meta.className = 'meta';
    meta.textContent = `${movie.director}, ${movie.year} · ${movie.genre}`;

    const rating = document.createElement('p');
    rating.innerHTML = 'Рейтинг: <span class="rating"></span>';
    rating.querySelector('.rating').textContent = Number(movie.rating).toFixed(2);

    const genreAvg = document.createElement('p');
    genreAvg.innerHTML = 'Середній рейтинг жанру: <span class="genre-avg"></span>';
    genreAvg.querySelector('.genre-avg').textContent = Number(movie.genre_avg_rating).toFixed(2);

    card.append(title, meta, rating, genreAvg);
    return card;
}

function updateSummary() {
    if (movies.length === 0) { summaryEl.textContent = ''; return; }
    const avg = movies.reduce((s, m) => s + Number(m.rating), 0) / movies.length;
    summaryEl.textContent = `Фільмів: ${movies.length}, середній рейтинг: ${avg.toFixed(2)}`;
}

function renderMovies() {
    resultsEl.replaceChildren();
    if (movies.length === 0) {
        const empty = document.createElement('p');
        empty.textContent = 'Нічого не знайдено.';
        resultsEl.append(empty);
    } else {
        movies.forEach(m => resultsEl.append(createCard(m)));
    }
    updateSummary();
}

function updateGenreAverage(genre, avg) {
    movies.forEach(m => { if (m.genre === genre) m.genre_avg_rating = avg; });
    resultsEl.querySelectorAll('.card').forEach(card => {
        if (card.dataset.genre === genre) {
            const span = card.querySelector('.genre-avg');
            span.textContent = Number(avg).toFixed(2);
            span.classList.add('updated');
            setTimeout(() => span.classList.remove('updated'), 1500);
        }
    });
}

async function loadList(query = '') {
    try {
        movies = await fetchList(query);
        currentQuery = query;
        clearMessage();
        renderMovies();
    } catch (err) {
        resultsEl.replaceChildren();
        showMessage(err.message);
    }
}

let searchTimer = null;
searchEl.addEventListener('input', () => {
    clearTimeout(searchTimer);
    searchTimer = setTimeout(() => loadList(searchEl.value.trim()), 250);
});

formEl.addEventListener('submit', (event) => {
    event.preventDefault();
    const data = Object.fromEntries(new FormData(formEl).entries());
    try {
        const movie = fakeAdd(data);
        if (movie.title.toLowerCase().includes(currentQuery.toLowerCase())) {
            movies.push(movie);
            renderMovies();
            resultsEl.lastElementChild.classList.add('new');
        }
        updateGenreAverage(movie.genre, movie.genre_avg_rating);
        updateSummary();
        formEl.reset();
        showMessage(`Фільм «${movie.title}» додано.`, false);
    } catch (err) {
        showMessage(err.message);
    }
});

loadList();

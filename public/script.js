// State
let watchlist = [];
let currentTab = 'discover';

// DOM Elements
const searchInput = document.getElementById('searchInput');
const searchBtn = document.getElementById('searchBtn');
const trendingMovies = document.getElementById('trendingMovies');
const watchlistMovies = document.getElementById('watchlistMovies');
const watchlistCount = document.getElementById('watchlistCount');
const addMovieBtn = document.getElementById('addMovieBtn');
const movieTitle = document.getElementById('movieTitle');
const movieYear = document.getElementById('movieYear');
const movieRating = document.getElementById('movieRating');

// Tab switching
document.querySelectorAll('.nav-btn').forEach(btn => {
  btn.addEventListener('click', () => {
    document.querySelectorAll('.nav-btn').forEach(b => b.classList.remove('active'));
    btn.classList.add('active');
    
    const tab = btn.dataset.tab;
    document.querySelectorAll('.tab-content').forEach(t => t.classList.remove('active'));
    document.getElementById(tab + 'Tab').classList.add('active');
    
    currentTab = tab;
    if (tab === 'watchlist') {
      loadWatchlist();
    }
  });
});

// Load trending movies on page load
window.addEventListener('DOMContentLoaded', () => {
  loadTrending();
  loadWatchlist();
});

// Search functionality
searchBtn.addEventListener('click', searchMovies);
searchInput.addEventListener('keypress', (e) => {
  if (e.key === 'Enter') searchMovies();
});

async function searchMovies() {
  const query = searchInput.value.trim();
  if (!query) return;
  
  try {
    const response = await fetch(`/api/movies/search?query=${encodeURIComponent(query)}`);
    const data = await response.json();
    displayMovies(data.results, trendingMovies);
  } catch (error) {
    console.error('Search failed:', error);
  }
}

async function loadTrending() {
  try {
    const response = await fetch('/api/movies/trending');
    const data = await response.json();
    displayMovies(data.results, trendingMovies);
  } catch (error) {
    console.error('Failed to load trending:', error);
  }
}

function displayMovies(movies, container) {
  container.innerHTML = '';
  
  movies.slice(0, 12).forEach(movie => {
    const card = createMovieCard(movie, false);
    container.appendChild(card);
  });
}

function createMovieCard(movie, isWatchlist) {
  const card = document.createElement('div');
  card.className = 'movie-card';
  
  const posterUrl = movie.posterPath || movie.poster_path 
    ? `https://image.tmdb.org/t/p/w500${movie.posterPath || movie.poster_path}`
    : '';
  
  const year = movie.year || (movie.release_date ? new Date(movie.release_date).getFullYear() : 'N/A');
  const rating = movie.rating || movie.vote_average || 0;
  
  card.innerHTML = `
    <div class="movie-poster">
      ${posterUrl ? `<img src="${posterUrl}" alt="${movie.title}">` : '🎬'}
    </div>
    <div class="movie-info">
      <h3 class="movie-title">${movie.title}</h3>
      <div class="movie-meta">
        <span class="movie-rating">⭐ ${rating.toFixed(1)}</span>
        <span class="movie-year">📅 ${year}</span>
      </div>
      <button class="movie-btn ${isWatchlist ? 'btn-remove' : 'btn-add'}" data-id="${movie._id || movie.id}">
        ${isWatchlist ? 'Remove' : '+ Add to Watchlist'}
      </button>
    </div>
  `;
  
  const btn = card.querySelector('.movie-btn');
  btn.addEventListener('click', (e) => {
    e.stopPropagation();
    if (isWatchlist) {
      removeFromWatchlist(movie._id);
    } else {
      addToWatchlist(movie);
    }
  });
  
  return card;
}

async function addToWatchlist(movie) {
  try {
    const response = await fetch('/api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title: movie.title,
        year: movie.release_date ? new Date(movie.release_date).getFullYear() : new Date().getFullYear(),
        rating: movie.vote_average || 0,
        overview: movie.overview || '',
        posterPath: movie.poster_path || '',
        tmdbId: movie.id
      })
    });
    
    if (response.ok) {
      alert('Movie added to watchlist!');
      loadWatchlist();
    } else {
      const error = await response.json();
      alert(error.error || 'Failed to add movie');
    }
  } catch (error) {
    console.error('Failed to add to watchlist:', error);
    alert('Failed to add movie to watchlist');
  }
}

async function removeFromWatchlist(id) {
  try {
    const response = await fetch(`/api/watchlist/${id}`, {
      method: 'DELETE'
    });
    
    if (response.ok) {
      loadWatchlist();
    }
  } catch (error) {
    console.error('Failed to remove from watchlist:', error);
  }
}

async function loadWatchlist() {
  try {
    const response = await fetch('/api/watchlist');
    watchlist = await response.json();
    
    watchlistCount.textContent = `${watchlist.length} movie${watchlist.length !== 1 ? 's' : ''}`;
    
    watchlistMovies.innerHTML = '';
    watchlist.forEach(movie => {
      const card = createMovieCard(movie, true);
      watchlistMovies.appendChild(card);
    });
  } catch (error) {
    console.error('Failed to load watchlist:', error);
  }
}

// Add custom movie
addMovieBtn.addEventListener('click', async () => {
  const title = movieTitle.value.trim();
  const year = parseInt(movieYear.value);
  const rating = parseFloat(movieRating.value);
  
  if (!title || !year) {
    alert('Please fill in title and year');
    return;
  }
  
  try {
    const response = await fetch('/api/watchlist', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        title,
        year,
        rating: rating || 0,
        overview: '',
        posterPath: '',
        userRating: rating
      })
    });
    
    if (response.ok) {
      alert('Movie added!');
      movieTitle.value = '';
      movieYear.value = '';
      movieRating.value = '';
      loadWatchlist();
    } else {
      const error = await response.json();
      alert(error.error || 'Failed to add movie');
    }
  } catch (error) {
    console.error('Failed to add custom movie:', error);
    alert('Failed to add movie');
  }
});
```


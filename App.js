import React, { useState } from 'react';
import { BrowserRouter as Router, Routes, Route, Link, useParams, useNavigate } from 'react-router-dom';
import { configureStore, createSlice } from '@reduxjs/toolkit';
import { Provider, useSelector, useDispatch } from 'react-redux';

const eventsData = [
  { id: 1, title: 'Концерт Океан Ельзи', category: 'Концерти', date: '2026-07-15', location: 'Рівне, МПК Текстильник', description: 'Великий стадіонний концерт.' },
  { id: 2, title: 'Сватання на Гончарівці', category: 'Спектаклі', date: '2026-07-20', location: 'Рівненський драмтеатр', description: 'Класична українська комедія.' },
  { id: 3, title: 'Дюна: Частина третя', category: 'Кіно', date: '2026-07-10', location: 'Кінопалац Україна', description: 'Фантастичний епік на великому екрані.' },
  { id: 4, title: 'Стендап вечір', category: 'Інше', date: '2026-07-12', location: 'Сталева Гора', description: 'Вечір стендапу та імпровізації.' }
];

const eventsSlice = createSlice({
  name: 'events',
  initialState: { list: eventsData, favorites: [] },
  reducers: {
    toggleFavorite: (state, action) => {
      const eventId = action.payload;
      if (state.favorites.includes(eventId)) {
        state.favorites = state.favorites.filter(id => id !== eventId);
      } else {
        state.favorites.push(eventId);
      }
    }
  }
});

const { toggleFavorite } = eventsSlice.actions;
const store = configureStore({ reducer: { events: eventsSlice.reducer } });

const EventList = () => {
  const events = useSelector(state => state.events.list);
  const favorites = useSelector(state => state.events.favorites);
  const dispatch = useDispatch();
  const [filter, setFilter] = useState('Всі');

  const categories = ['Всі', ...new Set(events.map(e => e.category))];
  const filteredEvents = filter === 'Всі' ? events : events.filter(e => e.category === filter);

  return (
    <div className="page">
      <div className="filters">
        {categories.map(cat => (
          <button key={cat} onClick={() => setFilter(cat)} className={filter === cat ? 'active' : ''}>
            {cat}
          </button>
        ))}
      </div>
      <div className="events-grid">
        {filteredEvents.map(event => (
          <div key={event.id} className="event-card">
            <h3>{event.title}</h3>
            <p className="category">{event.category}</p>
            <p>{event.date}</p>
            <div className="card-actions">
              <Link to={`/event/${event.id}`}>Деталі</Link>
              <button onClick={() => dispatch(toggleFavorite(event.id))}>
                {favorites.includes(event.id) ? '★ З вибраного' : '☆ У вибране'}
              </button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const EventDetails = () => {
  const { id } = useParams();
  const navigate = useNavigate();
  const dispatch = useDispatch();
  const event = useSelector(state => state.events.list.find(e => e.id === parseInt(id)));
  const favorites = useSelector(state => state.events.favorites);

  if (!event) return <h2>Подію не знайдено</h2>;

  return (
    <div className="page event-details">
      <button className="back-btn" onClick={() => navigate(-1)}>← Назад</button>
      <h2>{event.title}</h2>
      <span className="badge">{event.category}</span>
      <div className="info">
        <p><strong>Дата:</strong> {event.date}</p>
        <p><strong>Локація:</strong> {event.location}</p>
      </div>
      <p className="description">{event.description}</p>
      <button className="fav-btn" onClick={() => dispatch(toggleFavorite(event.id))}>
        {favorites.includes(event.id) ? 'Видалити з вибраного' : 'Додати у вибране'}
      </button>
    </div>
  );
};

const Favorites = () => {
  const { list, favorites } = useSelector(state => state.events);
  const dispatch = useDispatch();
  const favoriteEvents = list.filter(event => favorites.includes(event.id));

  if (favoriteEvents.length === 0) return <div className="page"><h2>Список вибраного порожній</h2></div>;

  return (
    <div className="page">
      <h2>Ваші вибрані події</h2>
      <div className="events-grid">
        {favoriteEvents.map(event => (
          <div key={event.id} className="event-card">
            <h3>{event.title}</h3>
            <p>{event.date} | {event.location}</p>
            <div className="card-actions">
              <Link to={`/event/${event.id}`}>Деталі</Link>
              <button onClick={() => dispatch(toggleFavorite(event.id))}>Видалити</button>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};

const styles = `
  .app-container { max-width: 800px; margin: 0 auto; font-family: Arial, sans-serif; }
  .navbar { display: flex; gap: 20px; padding: 20px 0; border-bottom: 1px solid #ccc; margin-bottom: 20px; }
  .navbar a { text-decoration: none; font-weight: bold; color: #333; }
  .filters { margin-bottom: 20px; display: flex; gap: 10px; }
  .filters button { padding: 8px 16px; border: 1px solid #ccc; background: white; cursor: pointer; border-radius: 4px; }
  .filters button.active { background: #333; color: white; }
  .events-grid { display: grid; grid-template-columns: repeat(auto-fill, minmax(250px, 1fr)); gap: 20px; }
  .event-card { border: 1px solid #eee; padding: 15px; border-radius: 8px; box-shadow: 0 2px 4px rgba(0,0,0,0.1); }
  .card-actions { display: flex; justify-content: space-between; align-items: center; margin-top: 15px; }
  .category { color: #666; font-size: 0.9em; margin: 5px 0; }
  .event-details { border: 1px solid #eee; padding: 20px; border-radius: 8px; }
  .badge { display: inline-block; background: #eee; padding: 4px 8px; border-radius: 4px; font-size: 0.9em; margin-bottom: 15px; }
  .back-btn, .fav-btn { padding: 8px 16px; cursor: pointer; border-radius: 4px; border: 1px solid #ccc; }
  .fav-btn { background: #333; color: white; margin-top: 20px; }
`;

export default function App() {
  return (
    <Provider store={store}>
      <Router>
        <style>{styles}</style>
        <div className="app-container">
          <nav className="navbar">
            <Link to="/">Афіша подій</Link>
            <Link to="/favorites">Вибране</Link>
          </nav>
          <Routes>
            <Route path="/" element={<EventList />} />
            <Route path="/event/:id" element={<EventDetails />} />
            <Route path="/favorites" element={<Favorites />} />
          </Routes>
        </div>
      </Router>
    </Provider>
  );
}

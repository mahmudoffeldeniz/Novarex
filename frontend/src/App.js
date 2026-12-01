
import React, { useEffect, useState } from 'react';
import 'bootstrap/dist/css/bootstrap.min.css';

import Header from './components/Header';
import Hero from './components/Hero';
import Footer from './components/Footer';
import LoginModal from './components/LoginModal';
import AddCarModal from './components/AddCarModal';
import CarCard from './components/CarCard';

import axios from 'axios';
import './App.css';

function App() {
  const [user, setUser] = useState(() => {
    const s = localStorage.getItem('app_user');
    return s ? JSON.parse(s) : null;
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem('app_token') || null
  );

  const [cars, setCars] = useState([]);
  const [showLogin, setShowLogin] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editCar, setEditCar] = useState(null);

  useEffect(() => {
    fetchCars();
  }, []);

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common['Authorization'] =
        `Bearer ${token}`;

      localStorage.setItem('app_token', token);
    } else {
      delete axios.defaults.headers.common['Authorization'];
      localStorage.removeItem('app_token');
    }
  }, [token]);

  async function fetchCars() {
    try {
      const res = await axios.get(
        'http://localhost:4000/api/cars'
      );

      setCars(res.data);
    } catch (e) {
      console.error(e);
    }
  }

  const handleLoginClick = () => {
    setShowLogin(true);
  };

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    localStorage.removeItem('app_user');
  };

  const handleLogged = ({ token: t, user }) => {
    setToken(t);
    setUser(user);

    localStorage.setItem(
      'app_user',
      JSON.stringify(user)
    );
  };

  const handleSavedCar = (car) => {
    setCars(prev => {
      const idx = prev.findIndex(c => c.id === car.id);

      if (idx !== -1) {
        const arr = [...prev];
        arr[idx] = car;
        return arr;
      }

      return [car, ...prev];
    });
  };

  const handleEdit = (car) => {
    setEditCar(car);
    setShowAdd(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm(
      'Bu avtomobili silmək istədiyinizə əminsiniz?'
    )) return;

    try {
      await axios.delete(
        `http://localhost:4000/api/cars/${id}`
      );

      setCars(prev =>
        prev.filter(c => c.id !== id)
      );

    } catch (e) {
      alert(
        e.response?.data?.message ||
        'Avtomobil silinmədi!'
      );
    }
  };

  return (
    <div className="novarex-app">

      {/* HEADER */}

      <Header
        user={user}
        onLoginClick={handleLoginClick}
        onLogout={handleLogout}
      />

      {/* HERO */}

      <Hero cars={cars} />

      {/* AVTOMOBİLLƏR BÖLMƏSİ */}

      <section
        id="automobiles"
        className="nv-fleet"
      >

        <div className="nv-fleet-container">

          <div className="nv-fleet-header">

            <div className="nv-fleet-heading">

              <div className="nv-fleet-eyebrow">
                <span />
                NOVAREX COLLECTION
              </div>

              <h2>
                Avtomobil <span>parkı.</span>
              </h2>

              <p>
                Bütün avtomobillər və xərclər
                vahid platformada.
              </p>

            </div>

            {user && (
              <button
                className="nv-add-car"
                onClick={() => {
                  setEditCar(null);
                  setShowAdd(true);
                }}
              >
                <span className="nv-add-icon">
                  +
                </span>

                Avtomobil əlavə et
              </button>
            )}

          </div>

          <div className="nv-fleet-toolbar">

            <div className="nv-fleet-count">
              <span className="nv-fleet-count-dot" />

              {cars.length} avtomobil
            </div>

            <div className="nv-fleet-line" />

            <span className="nv-fleet-view">
              NOVAREX COLLECTION
            </span>

          </div>

          <div className="car-grid">

            {cars.map(car => (
              <CarCard
                key={car.id}
                car={car}
                meId={user?.id}
                onEdit={handleEdit}
                onDelete={handleDelete}
              />
            ))}

          </div>

          {cars.length === 0 && (
            <div className="nv-empty">
              <span>◇</span>

              <h3>Avtomobil mövcud deyil</h3>

              <p>
                Avtomobil siyahısı hazırda boşdur.
              </p>
            </div>
          )}

        </div>

      </section>
      <Footer />


      {/* MODALLAR */}

      <LoginModal
        show={showLogin}
        onClose={() => setShowLogin(false)}
        onLogged={handleLogged}
      />

      <AddCarModal
        show={showAdd}
        onClose={() => {
          setShowAdd(false);
          setEditCar(null);
        }}
        onSaved={handleSavedCar}
        initial={editCar}
      />

    </div>
  );
}

export default App;

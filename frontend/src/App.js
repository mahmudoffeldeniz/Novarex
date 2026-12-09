import { BACKEND_ORIGIN } from "./services/apiOrigin";

import React, { useEffect, useState } from "react";
import "bootstrap/dist/css/bootstrap.min.css";

import {
  Menu,
  LogIn,
  LogOut,
  Construction,
} from "lucide-react";

import Sidebar from "./components/Sidebar";
import LoginModal from "./components/LoginModal";
import AddCarModal from "./components/AddCarModal";
import Cars from "./pages/Cars";
import axios from "axios";
import Dashboard from "./pages/Dashboard";
import Expenses from "./pages/Expenses";
import Drivers from "./pages/Drivers";
import Income from "./pages/Income";
import Service from "./pages/Service";
import DashboardFinance from "./components/DashboardFinance";
import Settings from "./pages/Settings";
import "./App.css";

const API_URL = `${BACKEND_ORIGIN}/api`;

const pageTitles = {
  dashboard: "Dashboard",
  cars: "Avtomobillər",
  drivers: "Sürücülər",
  expenses: "Xərclər",
  income: "Gəlirlər",
  service: "Servis və təmir",

  settings: "Tənzimləmələr",
};

function getExpenses(car) {
  try {
    const expenses =
      typeof car.expenses === "string"
        ? JSON.parse(car.expenses)
        : car.expenses;

    return Array.isArray(expenses) ? expenses : [];
  } catch {
    return [];
  }
}

function formatMoney(amount) {
  return `${Number(amount || 0).toFixed(2)} AZN`;
}

function App() {
  const [user, setUser] = useState(() => {
    try {
      const saved = localStorage.getItem("app_user");

      return saved ? JSON.parse(saved) : null;
    } catch {
      return null;
    }
  });

  const [token, setToken] = useState(() =>
    localStorage.getItem("app_token") || null
  );

  const [cars, setCars] = useState([]);
  const [loading, setLoading] = useState(true);
  const [fetchError, setFetchError] = useState("");

  const [activePage, setActivePage] = useState("dashboard");
  const [sidebarOpen, setSidebarOpen] = useState(false);

  const [showLogin, setShowLogin] = useState(false);
  const [showAdd, setShowAdd] = useState(false);
  const [editCar, setEditCar] = useState(null);

  // AUTHORIZATION

  useEffect(() => {
    if (token) {
      axios.defaults.headers.common["Authorization"] =
        `Bearer ${token}`;

      localStorage.setItem("app_token", token);
    } else {
      delete axios.defaults.headers.common["Authorization"];

      localStorage.removeItem("app_token");
    }
  }, [token]);

  // GET CARS

  useEffect(() => {
    fetchCars();
  }, []);

  async function fetchCars() {
    setLoading(true);
    setFetchError("");

    try {
      const res = await axios.get(`${API_URL}/cars`);

      setCars(Array.isArray(res.data) ? res.data : []);
    } catch (e) {
      console.error(e);

      setFetchError(
        "Avtomobil məlumatlarını yükləmək mümkün olmadı."
      );
    } finally {
      setLoading(false);
    }
  }

  // LOGIN

  const handleLoginClick = () => {
    setShowLogin(true);
  };

  const handleLogged = ({ token: t, user }) => {
    setToken(t);
    setUser(user);

    localStorage.setItem("app_user", JSON.stringify(user));

    setShowLogin(false);
  };

  // LOGOUT

  const handleLogout = () => {
    setUser(null);
    setToken(null);
    setShowAdd(false);
    setEditCar(null);

    localStorage.removeItem("app_user");
    localStorage.removeItem("app_token");

    delete axios.defaults.headers.common["Authorization"];
  };

  // ADD CAR

  const handleAddCar = () => {
    if (!user || !token) {
      setShowLogin(true);
      return;
    }

    setEditCar(null);
    setShowAdd(true);
  };

  // SAVE CAR

  const handleSavedCar = (car) => {
    setCars((prev) => {
      const idx = prev.findIndex((c) => c.id === car.id);

      if (idx !== -1) {
        const arr = [...prev];

        arr[idx] = car;

        return arr;
      }

      return [car, ...prev];
    });

    setShowAdd(false);
    setEditCar(null);
  };

  // EDIT CAR

  const handleEdit = (car) => {
    if (!user || !token) return;

    setEditCar(car);
    setShowAdd(true);
  };

  // DELETE CAR

  const handleDelete = async (id) => {
    if (!user || !token) return;

    if (
      !window.confirm(
        "Bu avtomobili silmək istədiyinizə əminsiniz?"
      )
    ) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/cars/${id}`, {
        headers: {
          Authorization: `Bearer ${token}`,
        },
      });

      setCars((prev) => prev.filter((c) => c.id !== id));
    } catch (e) {
      alert(
        e.response?.data?.message ||
          "Avtomobil silinmədi!"
      );
    }
  };

  // PAGE NAVIGATION

  const handleNavigate = (page) => {
    setActivePage(page);
    setSidebarOpen(false);

    window.scrollTo(0, 0);
  };

 // DASHBOARD


const renderDashboard = () => (
  <>
    <Dashboard
      cars={cars}
      user={user}
      loading={loading}
      fetchError={fetchError}
      onAdd={handleAddCar}
      onNavigate={handleNavigate}
    />

    <DashboardFinance
      key={user?.id || "guest"}
      cars={cars}
      user={user}
      token={token}
      loading={loading}
      fetchError={fetchError}
    />
  </>
);



// CARS PAGE

const renderCars = () => (
  <Cars
    cars={cars}
    user={user}
    loading={loading}
    fetchError={fetchError}
    onAdd={handleAddCar}
    onEdit={handleEdit}
    onDelete={handleDelete}
  />
);


  // OTHER PAGES

  const renderComingSoon = () => (
    <div className="cray-page">
      <div className="cray-page-heading">
        <div>
          <span className="cray-eyebrow">
            CRAY PARK MANAGEMENT
          </span>

          <h1>{pageTitles[activePage]}</h1>
        </div>
      </div>

      <div className="cray-coming-soon">
        <div className="cray-coming-icon">
          <Construction size={45} strokeWidth={1.5} />
        </div>

        <h2>{pageTitles[activePage]}</h2>

        <p>Bu bölmə növbəti mərhələdə hazırlanacaq.</p>

        <button
          className="cray-secondary-button"
          onClick={() => handleNavigate("dashboard")}
        >
          Dashboard-a qayıt
        </button>
      </div>
    </div>
  );

 


const renderPage = () => {
  switch (activePage) {

    case "dashboard":
      return renderDashboard();

    case "cars":
      return renderCars();

    case "drivers":
      return (
        <Drivers
          key={user?.id || "guest"}
          cars={cars}
          user={user}
          token={token}
          onLogin={handleLoginClick}
        />
      );

    case "expenses":
      return (
        <Expenses
          cars={cars}
          user={user}
          token={token}
          loading={loading}
          fetchError={fetchError}
          onEdit={handleEdit}
        />
      );

    case "income":
      return (
        <Income
          key={user?.id || "guest"}
          cars={cars}
          user={user}
          token={token}
          onLogin={handleLoginClick}
          onNavigate={handleNavigate}
        />
      );

      case "service":
  return (
    <Service
      key={user?.id || "guest"}
      cars={cars}
      user={user}
      token={token}
      onLogin={handleLoginClick}
      onNavigate={handleNavigate}
    />
  );

    case "settings":
      return (
        <Settings
          key={user?.id || "guest"}
          user={user}
          token={token}
          onLogin={handleLoginClick}
        />
      );

    default:
      return renderComingSoon();
  }
};




  return (
    <div
      className={`cray-app ${
        sidebarOpen ? "cray-sidebar-open" : ""
      }`}
    >
      {/* SIDEBAR */}

      <Sidebar
        activePage={activePage}
        onNavigate={handleNavigate}
        user={user}
        onLogout={handleLogout}
      />

      {/* MAIN CONTENT */}

      <main className="cray-main">

        {/* TOPBAR */}

        <header className="cray-topbar">
          <div className="cray-topbar-left">

            <button
              className="cray-menu-toggle"
              onClick={() => setSidebarOpen(!sidebarOpen)}
              aria-label="Menyunu aç və ya bağla"
              aria-expanded={sidebarOpen}
            >
              <Menu size={24} />
            </button>

            <span className="cray-breadcrumb">
              CRAY PARK
            </span>

            <span className="cray-breadcrumb-divider">
              /
            </span>

            <span className="cray-current-page">
              {pageTitles[activePage]}
            </span>
          </div>

          <div className="cray-topbar-right">
            {user ? (
              <>
                <div className="cray-topbar-profile">
                  <div className="cray-user-avatar">
                    {String(
                      user.name || user.email || "A"
                    )
                      .charAt(0)
                      .toUpperCase()}
                  </div>

                  <div className="cray-user-info">
                    <strong>
                      {user.name || user.email || "Admin"}
                    </strong>

                    <small>İstifadəçi hesabı</small>
                  </div>
                </div>

                <button
                  className="cray-topbar-logout"
                  onClick={handleLogout}
                  title="Çıxış et"
                  aria-label="Çıxış et"
                >
                  <LogOut size={19} />
                </button>
              </>
            ) : (
              <button
                className="cray-primary-button"
                onClick={handleLoginClick}
              >
                <LogIn size={18} />
                Daxil ol
              </button>
            )}
          </div>
        </header>

        {/* PAGE CONTENT */}

        <div className="cray-main-content">

          {loading && (
            <div className="cray-loading">
              Məlumatlar yüklənir...
            </div>
          )}

          {fetchError && (
            <div className="cray-error">
              <span>{fetchError}</span>

              <button onClick={fetchCars}>
                Yenidən yoxla
              </button>
            </div>
          )}

          {renderPage()}

        </div>

        <footer className="cray-main-footer">
          <span>
            © 2026 CRAY PARK. Bütün hüquqlar qorunur.
          </span>

          <span>Fleet Management System</span>
        </footer>

      </main>

      {/* MODALS */}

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

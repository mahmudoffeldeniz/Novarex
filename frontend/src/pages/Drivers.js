import { BACKEND_ORIGIN } from "../services/apiOrigin";

import React, { useEffect, useState } from "react";

import axios from "axios";

import {
  Users,
  UserCheck,
  UserX,
  UserPlus,
  Search,
  Eye,
  Pencil,
  Trash2,
  LockKeyhole,
  CarFront,
  Phone,
} from "lucide-react";

import AddDriverModal from "../components/AddDriverModal";

import "./Drivers.css";

const API_URL = `${BACKEND_ORIGIN}/api/drivers`;

export default function Drivers({
  cars = [],
  user,
  token,
  onLogin,
}) {
  const [drivers, setDrivers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const [query, setQuery] = useState("");
  const [status, setStatus] = useState("all");

  const [modal, setModal] = useState(null);
  const [deleting, setDeleting] = useState(null);
  const [reload, setReload] = useState(0);

  const userId = user?.id;

  const authConfig = {
    headers: {
      Authorization: `Bearer ${token}`,
    },
  };

  // GET DRIVERS

  useEffect(() => {
    if (!token || !userId) {
      setDrivers([]);
      setModal(null);
      setLoading(false);
      setError("");
      return;
    }

    const controller = new AbortController();

    setLoading(true);
    setError("");
    setDrivers([]);

    axios.get(API_URL, {
      headers: {
        Authorization: `Bearer ${token}`,
      },
      signal: controller.signal,
    })
      .then(res => {
        if (!controller.signal.aborted) {
          setDrivers(
            Array.isArray(res.data) ? res.data : []
          );
        }
      })
      .catch(err => {
        if (!controller.signal.aborted) {
          setError(
            err.response?.data?.message ||
            "Sürücülər yüklənmədi."
          );
        }
      })
      .finally(() => {
        if (!controller.signal.aborted) {
          setLoading(false);
        }
      });

    return () => controller.abort();

  }, [token, userId, reload]);

  // SAVE DRIVER

  const handleSave = async form => {
    if (!userId || !token) {
      throw new Error("Giriş tələb olunur");
    }

    const editingId = modal?.driver?.id;

    const res = editingId
      ? await axios.put(
          `${API_URL}/${editingId}`,
          form,
          authConfig
        )
      : await axios.post(
          API_URL,
          form,
          authConfig
        );

    setDrivers(prev =>
      editingId
        ? prev.map(driver =>
            driver.id === editingId
              ? res.data
              : driver
          )
        : [res.data, ...prev]
    );
  };

  // DELETE DRIVER

  const handleDelete = async driver => {
    if (!userId || !token || deleting) return;

    const confirmed = window.confirm(
      `${driver.firstName} ${driver.lastName} adlı sürücünü silmək istəyirsiniz?`
    );

    if (!confirmed) return;

    setDeleting(driver.id);
    setError("");

    try {
      await axios.delete(
        `${API_URL}/${driver.id}`,
        authConfig
      );

      setDrivers(prev =>
        prev.filter(item => item.id !== driver.id)
      );
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Sürücünü silmək mümkün olmadı."
      );
    } finally {
      setDeleting(null);
    }
  };

  // SEARCH AND FILTER

  const filteredDrivers = drivers.filter(driver => {
    const searchText = [
      driver.firstName,
      driver.lastName,
      driver.phone,
    ]
      .join(" ")
      .toLocaleLowerCase("az-AZ");

    const matchesSearch = searchText.includes(
      query.trim().toLocaleLowerCase("az-AZ")
    );

    const matchesStatus =
      status === "all" ||
      driver.status === status;

    return matchesSearch && matchesStatus;
  });

  // STATISTICS

  const stats = [
    {
      title: "Ümumi sürücülər",
      value: drivers.length,
      icon: Users,
      color: "gold",
    },
    {
      title: "Aktiv sürücülər",
      value: drivers.filter(
        d => d.status === "active"
      ).length,
      icon: UserCheck,
      color: "green",
    },
    {
      title: "Passiv sürücülər",
      value: drivers.filter(
        d => d.status === "passive"
      ).length,
      icon: UserX,
      color: "red",
    },
  ];

  // OWN CARS

  const availableCars = cars.filter(
    car => car.ownerId === userId
  );

  // GUEST VIEW

  if (!userId || !token) {
    return (
      <div className="cray-page cp-drivers-page">

        <div className="cray-page-heading">
          <div>
            <span className="cray-eyebrow">
              DRIVER MANAGEMENT
            </span>

            <h1>Sürücülər</h1>
          </div>
        </div>

        <div className="cray-coming-soon">

          <div className="cray-coming-icon">
            <LockKeyhole size={42} />
          </div>

          <h2>Giriş tələb olunur</h2>

          <p>
            Sürücü məlumatlarına baxmaq üçün
            sistemə daxil olun.
          </p>

          <button
            className="cray-primary-button"
            onClick={onLogin}
          >
            Daxil ol
          </button>

        </div>

      </div>
    );
  }

  return (
    <div className="cray-page cp-drivers-page">

      {/* PAGE HEADER */}

      <div className="cray-page-heading">

        <div>
          <span className="cray-eyebrow">
            DRIVER MANAGEMENT
          </span>

          <h1>Sürücülər</h1>

          <p>
            Sürücüləri və avtomobil təyinatlarını idarə edin.
          </p>
        </div>

        <button
          type="button"
          className="cray-primary-button"
          disabled={loading}
          onClick={() =>
            setModal({
              mode: "add",
              driver: null,
            })
          }
        >
          <UserPlus size={20} />
          Sürücü əlavə et
        </button>

      </div>

      {/* STATISTICS */}

      <div className="cp-driver-stats">

        {stats.map(({ title, value, icon: Icon, color }) => (

          <div
            className="cray-stat-card"
            key={title}
          >
            <div className="cray-stat-top">

              <span>{title}</span>

              <div className={`cp-driver-stat-icon ${color}`}>
                <Icon size={23} />
              </div>

            </div>

            <h2>{loading || error ? "—" : value}</h2>

          </div>

        ))}

      </div>

      {/* SEARCH */}

      <div className="cp-driver-toolbar">

        <label className="cp-driver-search">
          <Search size={19} />

          <input
            type="search"
            placeholder="Ad, soyad və ya telefon axtar..."
            aria-label="Sürücü axtar"
            value={query}
            onChange={e => setQuery(e.target.value)}
          />
        </label>

        <select
          className="cp-driver-filter"
          aria-label="Status filtri"
          value={status}
          onChange={e => setStatus(e.target.value)}
        >
          <option value="all">
            Bütün statuslar
          </option>

          <option value="active">
            Aktiv
          </option>

          <option value="passive">
            Passiv
          </option>
        </select>

        <span className="cp-driver-count">
          {filteredDrivers.length} sürücü
        </span>

      </div>

      {/* LOADING */}

      {loading && (
        <div className="cray-loading">
          Sürücülər yüklənir...
        </div>
      )}

      {/* ERROR */}

      {error && (
        <div className="cray-error" role="alert">
          <span>{error}</span>

          <button onClick={() => setReload(n => n + 1)}>
            Yenidən yoxla
          </button>
        </div>
      )}

      {/* DRIVERS TABLE */}

      {!loading && filteredDrivers.length > 0 && (

        <div className="cray-content-panel">

          <div className="cray-table-wrapper">

            <table className="cray-table cp-driver-table">

              <thead>
                <tr>
                  <th>№</th>
                  <th>Sürücü</th>
                  <th>Telefon</th>
                  <th>Avtomobil</th>
                  <th>Gündəlik plan</th>
                  <th>Status</th>
                  <th>Əməliyyatlar</th>
                </tr>
              </thead>

              <tbody>

                {filteredDrivers.map((driver, index) => {

                  const assignedCar = cars.find(
                    car => car.id === driver.carId
                  );

                  const initials = (
                    (driver.firstName?.[0] || "") +
                    (driver.lastName?.[0] || "")
                  ).toLocaleUpperCase("az-AZ");

                  return (

                    <tr key={driver.id}>

                      <td>{index + 1}</td>

                      <td>
                        <div className="cp-driver-profile">

                          <div className="cp-driver-avatar">
                            {initials}
                          </div>

                          <div>
                            <strong>
                              {driver.firstName}{" "}
                              {driver.lastName}
                            </strong>

                            <small>
                              Sürücü
                            </small>
                          </div>

                        </div>
                      </td>

                      <td>
                        <div className="cp-driver-info">
                          <Phone size={14} />

                          {driver.phone}
                        </div>
                      </td>

                      <td>
                        <div className="cp-driver-info">
                          <CarFront size={17} />

                          {assignedCar?.title ||
                            "Təyin edilməyib"}
                        </div>
                      </td>

                      <td className="cray-money">
                        {Number(
                          driver.dailyPlan || 0
                        ).toFixed(2)} AZN
                      </td>

                      <td>
                        <span
                          className={`cp-driver-status ${
                            driver.status === "active"
                              ? "active"
                              : "passive"
                          }`}
                        >
                          <span />

                          {driver.status === "active"
                            ? "Aktiv"
                            : "Passiv"}
                        </span>
                      </td>

                      <td>

                        <div className="cp-driver-actions">

                          <button
                            type="button"
                            title="Ətraflı bax"
                            aria-label="Ətraflı bax"
                            onClick={() =>
                              setModal({
                                mode: "view",
                                driver,
                              })
                            }
                          >
                            <Eye size={17} />
                          </button>

                          <button
                            type="button"
                            title="Redaktə et"
                            aria-label="Redaktə et"
                            className="edit"
                            onClick={() =>
                              setModal({
                                mode: "edit",
                                driver,
                              })
                            }
                          >
                            <Pencil size={17} />
                          </button>

                          <button
                            type="button"
                            title="Sürücünü sil"
                            aria-label="Sürücünü sil"
                            className="delete"
                            disabled={Boolean(deleting)}
                            onClick={() =>
                              handleDelete(driver)
                            }
                          >
                            <Trash2 size={17} />
                          </button>

                        </div>

                      </td>

                    </tr>

                  );
                })}

              </tbody>

            </table>

          </div>

        </div>

      )}

      {/* EMPTY STATE */}

      {!loading &&
        !error &&
        filteredDrivers.length === 0 && (

          <div className="cray-empty">

            <Users size={45} />

            <h3>
              {drivers.length === 0
                ? "Sürücü mövcud deyil"
                : "Nəticə tapılmadı"}
            </h3>

            <p>
              {drivers.length === 0
                ? "İlk sürücünü sistemə əlavə edin."
                : "Axtarış və ya filtri dəyişdirin."}
            </p>

            {drivers.length === 0 && (
              <button
                className="cray-primary-button"
                onClick={() =>
                  setModal({
                    mode: "add",
                    driver: null,
                  })
                }
              >
                <UserPlus size={18} />
                Sürücü əlavə et
              </button>
            )}

          </div>

      )}

      {/* DRIVER MODAL */}

      {modal && (
        <AddDriverModal
          key={`${modal.mode}-${modal.driver?.id || "new"}`}
          initial={modal.driver}
          cars={availableCars}
          readOnly={modal.mode === "view"}
          onClose={() => setModal(null)}
          onSave={handleSave}
        />
      )}

    </div>
  );
}

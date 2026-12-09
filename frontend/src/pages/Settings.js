import { BACKEND_ORIGIN } from "../services/apiOrigin";

import React, { useState } from "react";
import axios from "axios";

import {
  ShieldCheck,
  Bell,
  Save,
  LockKeyhole,
  RotateCcw,
} from "lucide-react";

import {
  getServiceSettings,
  saveServiceSettings,
  defaultServiceSettings,
} from "../utils/servicePreferences";

import "./Drivers.css";
import "./Settings.css";

export default function Settings({
  user,
  token,
  onLogin,
}) {
  const [password, setPassword] = useState({
    currentPassword: "",
    newPassword: "",
    confirmPassword: "",
  });

  const [preferences, setPreferences] = useState(
    () => getServiceSettings(user?.id)
  );

  const [passwordMessage, setPasswordMessage] =
    useState(null);

  const [settingsMessage, setSettingsMessage] =
    useState(null);

  const [saving, setSaving] = useState(false);

  const changePassword = e => {
    setPassword(prev => ({
      ...prev,
      [e.target.name]: e.target.value,
    }));
  };

  const submitPassword = async e => {
    e.preventDefault();

    if (saving) return;

    setPasswordMessage(null);

    if (
      password.newPassword !== password.confirmPassword
    ) {
      setPasswordMessage({
        error: true,
        text: "Yeni şifrələr uyğun gəlmir.",
      });

      return;
    }

    setSaving(true);

    try {
      const res = await axios.put(
        `${BACKEND_ORIGIN}/api/auth/change-password`,
        {
          currentPassword: password.currentPassword,
          newPassword: password.newPassword,
        },
        {
          headers: {
            Authorization: `Bearer ${token}`,
          },
        }
      );

      setPasswordMessage({
        error: false,
        text: res.data.message,
      });

      setPassword({
        currentPassword: "",
        newPassword: "",
        confirmPassword: "",
      });
    } catch (err) {
      setPasswordMessage({
        error: true,
        text:
          err.response?.data?.message ||
          "Şifrə dəyişdirilmədi.",
      });
    } finally {
      setSaving(false);
    }
  };

  const submitPreferences = e => {
    e.preventDefault();

    const values = {
      reminderDays: Number(preferences.reminderDays),
      reminderKm: Number(preferences.reminderKm),
    };

    try {
      saveServiceSettings(user.id, values);

      setSettingsMessage({
        error: false,
        text: "Servis parametrləri yadda saxlanıldı.",
      });
    } catch {
      setSettingsMessage({
        error: true,
        text: "Parametrləri saxlamaq mümkün olmadı.",
      });
    }
  };

  const message = value => value && (
    <div
      role="status"
      className={
        `cp-settings-message ${
          value.error ? "error" : "success"
        }`
      }
    >
      {value.text}
    </div>
  );

  if (!user?.id || !token) {
    return (
      <div className="cray-page">
        <div className="cray-coming-soon">

          <LockKeyhole size={42} />

          <h2>Giriş tələb olunur</h2>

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
    <div className="cray-page cp-settings-page">

      <div className="cray-page-heading">
        <div>
          <span className="cray-eyebrow">
            SYSTEM SETTINGS
          </span>

          <h1>Tənzimləmələr</h1>

          <p>Hesab və sistem parametrləri</p>
        </div>
      </div>

      <div className="cp-settings-grid">

        {/* PASSWORD */}

        <section className="cp-settings-card">

          <div className="cp-settings-header">
            <ShieldCheck size={27} />

            <div>
              <h2>Hesab təhlükəsizliyi</h2>
              <p>Giriş şifrənizi dəyişdirin.</p>
            </div>
          </div>

          <form onSubmit={submitPassword}>

            {message(passwordMessage)}

            <label className="cp-driver-field">
              <span>Cari şifrə</span>

              <input
                type="password"
                name="currentPassword"
                autoComplete="current-password"
                value={password.currentPassword}
                onChange={changePassword}
                required
              />
            </label>

            <label className="cp-driver-field">
              <span>Yeni şifrə</span>

              <input
                type="password"
                name="newPassword"
                autoComplete="new-password"
                minLength={8}
                value={password.newPassword}
                onChange={changePassword}
                required
              />
            </label>

            <label className="cp-driver-field">
              <span>Yeni şifrəni təkrarla</span>

              <input
                type="password"
                name="confirmPassword"
                autoComplete="new-password"
                minLength={8}
                value={password.confirmPassword}
                onChange={changePassword}
                required
              />
            </label>

            <button
              className="cray-primary-button"
              type="submit"
              disabled={saving}
            >
              <Save size={18} />

              {saving
                ? "Yadda saxlanılır..."
                : "Şifrəni dəyiş"}
            </button>

          </form>
        </section>

        {/* SERVICE SETTINGS */}

        <section className="cp-settings-card">

          <div className="cp-settings-header">
            <Bell size={27} />

            <div>
              <h2>Servis xəbərdarlıqları</h2>
              <p>Xəbərdarlıq hədlərini idarə edin.</p>
            </div>
          </div>

          <form onSubmit={submitPreferences}>

            {message(settingsMessage)}

            <label className="cp-driver-field">

              <span>Servisdən neçə gün əvvəl?</span>

              <input
                type="number"
                min="0"
                max="365"
                step="1"
                value={preferences.reminderDays}
                onChange={e =>
                  setPreferences(prev => ({
                    ...prev,
                    reminderDays: e.target.value,
                  }))
                }
                required
              />

            </label>

            <label className="cp-driver-field">

              <span>Servisə neçə kilometr qaldıqda?</span>

              <input
                type="number"
                min="0"
                max="100000"
                step="1"
                value={preferences.reminderKm}
                onChange={e =>
                  setPreferences(prev => ({
                    ...prev,
                    reminderKm: e.target.value,
                  }))
                }
                required
              />

            </label>

            <p className="cp-settings-hint">
              Bu parametrlər paneldə göstərilən
              servis xəbərdarlıqlarına tətbiq olunur.
            </p>

            <div className="cp-settings-actions">

              <button
                type="button"
                className="cray-secondary-button"
                onClick={() => {
                  setPreferences({
                    ...defaultServiceSettings,
                  });
                  setSettingsMessage(null);
                }}
              >
                <RotateCcw size={16} />
                Standart
              </button>

              <button
                type="submit"
                className="cray-primary-button"
              >
                <Save size={18} />
                Yadda saxla
              </button>

            </div>

          </form>

        </section>

      </div>

    </div>
  );
}

import { BACKEND_ORIGIN } from "../services/apiOrigin";

import React, { useEffect, useRef, useState } from 'react';
import './CarDetails.css';

const TIME_ZONE = 'Asia/Baku';

export function parseExpenses(value) {
  try {
    const result = typeof value === 'string'
      ? JSON.parse(value || '[]')
      : value;

    return Array.isArray(result)
      ? result.filter(item => item && typeof item === 'object')
      : [];
  } catch {
    return [];
  }
}

export function formatMoney(value) {
  return new Intl.NumberFormat('az-AZ', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2
  }).format(Number(value) || 0) + ' AZN';
}

function getDate(value) {
  if (!value) return null;

  const date = new Date(value);

  return Number.isNaN(date.getTime()) ? null : date;
}

export function formatDate(value) {
  const date = getDate(value);

  if (!date) return 'Tarix qeyd edilməyib';

  return date.toLocaleDateString('az-AZ', {
    timeZone: TIME_ZONE,
    day: '2-digit',
    month: '2-digit',
    year: 'numeric'
  });
}

function formatTime(value) {
  const date = getDate(value);

  if (!date || /^\d{4}-\d{2}-\d{2}$/.test(value)) {
    return 'Saat qeyd edilməyib';
  }

  return date.toLocaleTimeString('az-AZ', {
    timeZone: TIME_ZONE,
    hour: '2-digit',
    minute: '2-digit',
    second: '2-digit',
    hourCycle: 'h23'
  });
}

function getMonthKey(value) {
  const date = getDate(value);

  if (!date) return '';

  const parts = new Intl.DateTimeFormat('en', {
    timeZone: TIME_ZONE,
    year: 'numeric',
    month: '2-digit'
  }).formatToParts(date);

  const year = parts.find(p => p.type === 'year').value;
  const month = parts.find(p => p.type === 'month').value;

  return `${year}-${month}`;
}

function getPreviousMonthKey(monthKey) {
  const [year, month] = monthKey.split('-').map(Number);

  const previous = new Date(
    Date.UTC(year, month - 2, 1)
  );

  return `${previous.getUTCFullYear()}-${String(
    previous.getUTCMonth() + 1
  ).padStart(2, '0')}`;
}

function getMonthLabel(monthKey) {
  if (!monthKey) return '';

  const [year, month] = monthKey.split('-').map(Number);

  return new Intl.DateTimeFormat('az-AZ', {
    month: 'long',
    year: 'numeric',
    timeZone: 'UTC'
  }).format(new Date(Date.UTC(year, month - 1, 1)));
}

function getTotal(items) {
  return items.reduce(
    (sum, item) => sum + (Number(item.amount) || 0),
    0
  );
}

export default function CarDetails({ car, onClose }) {
  const dialogRef = useRef(null);
  const [period, setPeriod] = useState('current');
  const [selectedMonth, setSelectedMonth] = useState('');

  const expenses = parseExpenses(car.expenses);

  const currentMonth = getMonthKey(new Date());
  const previousMonth = getPreviousMonthKey(currentMonth);

  const currentExpenses = expenses.filter(
    item => getMonthKey(item.createdAt) === currentMonth
  );

  const previousExpenses = expenses.filter(
    item => getMonthKey(item.createdAt) === previousMonth
  );

  const availableMonths = [
    ...new Set([
      currentMonth,
      previousMonth,
      ...expenses.map(item => getMonthKey(item.createdAt))
    ].filter(Boolean))
  ].sort().reverse();

  const activeMonth =
    period === 'current'
      ? currentMonth
      : period === 'previous'
        ? previousMonth
        : selectedMonth || currentMonth;

  const filteredExpenses = (
    period === 'all'
      ? expenses
      : expenses.filter(
          item => getMonthKey(item.createdAt) === activeMonth
        )
  ).slice().sort((a, b) => {
    return (
      (getDate(b.createdAt)?.getTime() || 0) -
      (getDate(a.createdAt)?.getTime() || 0)
    );
  });

  useEffect(() => {
    const dialog = dialogRef.current;
    const oldOverflow = document.body.style.overflow;

    if (dialog && !dialog.open) {
      dialog.showModal();
    }

    document.body.style.overflow = 'hidden';

    return () => {
      if (dialog?.open) dialog.close();
      document.body.style.overflow = oldOverflow;
    };
  }, []);

  return (
    <dialog
      ref={dialogRef}
      className="nv-details-modal"
      aria-labelledby="nv-details-title"
      onCancel={e => {
        e.preventDefault();
        onClose();
      }}
    >

      <header className="nv-details-header">

        <div>
          <strong>CRAY PARK</strong>
          <small>VEHICLE DETAILS</small>
        </div>

        <button
          type="button"
          className="nv-details-close"
          onClick={onClose}
          aria-label="Pəncərəni bağla"
        >
          ×
        </button>

      </header>

      <main className="nv-details-container">

        <div className="nv-details-overview">

          <div className="nv-details-image">

            {car.imageUrl ? (
              <img
                src={`${BACKEND_ORIGIN}${car.imageUrl}`}
                alt={car.title}
                onError={e => {
                  e.currentTarget.style.display = 'none';
                }}
              />
            ) : (
              <span>Şəkil mövcud deyil</span>
            )}

            <div className="nv-details-image-overlay">
              CRAY PARK COLLECTION
            </div>

          </div>

          <div className="nv-details-info">

            <span className="nv-details-eyebrow">
              AUTOMOTIVE MANAGEMENT
            </span>

            <h1 id="nv-details-title">
              {car.title}
            </h1>

            <p>
              Avtomobil haqqında məlumat və bütün
              xərclərin tarixçəsi.
            </p>

            <div className="nv-details-meta">
              <span>Sistemə əlavə edilib</span>
              <strong>{formatDate(car.createdAt)}</strong>
              <small>{formatTime(car.createdAt)}</small>
            </div>

            <div className="nv-details-meta">
              <span>Qeydə alınmış xərclər</span>
              <strong>{expenses.length} xərc</strong>
            </div>

          </div>

        </div>

        {/* Xərclərin ümumi statistikası */}

        <div className="nv-details-stats">

          <div className="nv-stat-card">
            <span>Ümumi xərc</span>
            <strong>{formatMoney(getTotal(expenses))}</strong>
            <small>Bütün dövrlər üzrə</small>
          </div>

          <div className="nv-stat-card">
            <span>Bu ay</span>
            <strong>
              {formatMoney(getTotal(currentExpenses))}
            </strong>
            <small>{getMonthLabel(currentMonth)}</small>
          </div>

          <div className="nv-stat-card">
            <span>Keçən ay</span>
            <strong>
              {formatMoney(getTotal(previousExpenses))}
            </strong>
            <small>{getMonthLabel(previousMonth)}</small>
          </div>

        </div>

        {/* Xərclərin tarixçəsi */}

        <section className="nv-history">

          <div className="nv-history-heading">

            <div>
              <span className="nv-details-eyebrow">
                EXPENSE HISTORY
              </span>

              <h2>Xərclərin tarixçəsi</h2>
            </div>

            <div className="nv-history-total">
              {formatMoney(getTotal(filteredExpenses))}
            </div>

          </div>

          <div className="nv-period-filters">

            {[
              ['current', 'Bu ay'],
              ['previous', 'Keçən ay'],
              ['custom', 'Ay seç'],
              ['all', 'Hamısı']
            ].map(([value, label]) => (
              <button
                key={value}
                type="button"
                className={period === value ? 'active' : ''}
                aria-pressed={period === value}
                onClick={() => setPeriod(value)}
              >
                {label}
              </button>
            ))}

          </div>

          {period === 'custom' && (
            <select
              className="nv-month-select"
              aria-label="Xərclərin ayını seç"
              value={selectedMonth || currentMonth}
              onChange={e => setSelectedMonth(e.target.value)}
            >
              {availableMonths.map(month => (
                <option key={month} value={month}>
                  {getMonthLabel(month)}
                </option>
              ))}
            </select>
          )}

          <div className="nv-history-caption">
            <span>
              {period === 'all'
                ? 'Bütün xərclər'
                : getMonthLabel(activeMonth)}
            </span>

            <span>{filteredExpenses.length} xərc</span>
          </div>

          <div className="nv-history-list">

            {filteredExpenses.map((expense, index) => (
              <div
                className="nv-history-item"
                key={expense.id || index}
              >

                <div className="nv-expense-icon">
                  <svg
                    width="23"
                    height="23"
                    viewBox="0 0 24 24"
                    fill="none"
                    stroke="currentColor"
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                    aria-hidden="true"
                  >
                    <path d="M4 3l4 2 4-2 4 2 4-2v18l-4-2-4 2-4-2-4 2V3z" />
                    <path d="M8 9h8M8 13h8M8 17h4" />
                  </svg>
                </div>

                <div className="nv-history-item-info">

                  <strong>
                    {expense.title || 'Digər xərc'}
                  </strong>

                  <div className="nv-expense-datetime">
                    <span>
                      {formatDate(expense.createdAt)}
                    </span>

                    <span>
                      {formatTime(expense.createdAt)}
                    </span>
                  </div>

                </div>

                <strong className="nv-expense-amount">
                  {formatMoney(expense.amount)}
                </strong>

              </div>
            ))}

            {filteredExpenses.length === 0 && (
              <div className="nv-history-empty">
                <span>◇</span>
                <h3>Xərc mövcud deyil</h3>
                <p>
                  Seçilmiş dövr üzrə xərc qeydə alınmayıb.
                </p>
              </div>
            )}

          </div>

          <p className="nv-history-timezone">
            Göstərilən tarix və saatlar Bakı vaxtı ilədir.
          </p>

        </section>

      </main>

    </dialog>
  );
}

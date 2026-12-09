import { BACKEND_ORIGIN } from "../services/apiOrigin";

import React, { useState, useEffect } from 'react';
import axios from 'axios';

function parseExpenses(value) {
  if (!value) return [];

  try {
    const parsed =
      typeof value === 'string'
        ? JSON.parse(value)
        : value;

    if (Array.isArray(parsed)) {
      return parsed;
    }
  } catch {
    // Köhnə mətn formatındakı xərci qoruyuruq
  }

  return [
    {
      id: Date.now(),
      title: String(value),
      amount: 0,
      createdAt: new Date().toISOString()
    }
  ];
}

export default function AddCarModal({
  show,
  onClose,
  onSaved,
  initial
}) {
  const [title, setTitle] = useState('');
  const [expenses, setExpenses] = useState([]);
  const [image, setImage] = useState(null);
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    setTitle(initial?.title || '');
    setExpenses(parseExpenses(initial?.expenses));
    setImage(null);
  }, [initial, show]);

  const addExpense = () => {
    setExpenses(prev => [
      ...prev,
      {
        id: `${Date.now()}-${Math.random()}`,
        title: '',
        amount: '',
        createdAt: ''
      }
    ]);
  };

  const updateExpense = (index, field, value) => {
    setExpenses(prev =>
      prev.map((expense, i) =>
        i === index
          ? { ...expense, [field]: value }
          : expense
      )
    );
  };

  const removeExpense = (index) => {
    setExpenses(prev =>
      prev.filter((_, i) => i !== index)
    );
  };

  const total = expenses.reduce(
    (sum, expense) =>
      sum + (Number(expense.amount) || 0),
    0
  );

  const submit = async (e) => {
    e.preventDefault();

    if (saving) return;

    if (!title.trim()) {
      alert('Avtomobilin adını daxil edin!');
      return;
    }

    const invalidExpense = expenses.some(
      expense =>
        !String(expense.title || '').trim() ||
        String(expense.amount ?? '').trim() === '' ||
        !Number.isFinite(Number(expense.amount)) ||
        Number(expense.amount) < 0
    );

    if (invalidExpense) {
      alert('Xərcin adını və məbləğini düzgün daxil edin!');
      return;
    }

    const formattedExpenses = expenses.map(expense => ({
      ...expense,
      title: expense.title.trim(),
      amount: Number(expense.amount),
      createdAt:
        expense.createdAt || new Date().toISOString()
    }));

    const fd = new FormData();

    fd.append('title', title.trim());

    fd.append(
      'expenses',
      JSON.stringify(formattedExpenses)
    );

    if (image) {
      fd.append('image', image);
    }

    try {
      setSaving(true);

      let res;

      if (initial) {
        res = await axios.put(
          `${BACKEND_ORIGIN}/api/cars/${initial.id}`,
          fd
        );
      } else {
        res = await axios.post(
          `${BACKEND_ORIGIN}/api/cars`,
          fd
        );
      }

      onSaved(res.data);
      onClose();

    } catch (err) {
      alert(
        err.response?.data?.message ||
        'Məlumat yadda saxlanılmadı!'
      );
    } finally {
      setSaving(false);
    }
  };

  if (!show) return null;

  const inputStyle = {
    background: '#111318',
    color: '#ffffff',
    border: '1px solid #353535',
    borderRadius: '8px',
    padding: '12px'
  };

  return (
    <div
      className="modal-backdrop"
      style={{
        position: 'fixed',
        inset: 0,
        display: 'flex',
        alignItems: 'center',
        justifyContent: 'center',
        background: 'rgba(0,0,0,0.8)',
        padding: '15px',
        zIndex: 9999
      }}
    >
      <div
        style={{
          width: '100%',
          maxWidth: '550px',
          maxHeight: '90vh',
          overflowY: 'auto',
          background: '#15171c',
          color: '#ffffff',
          border: '1px solid #c9a45c',
          borderRadius: '16px',
          padding: '24px',
          boxShadow: '0 20px 60px rgba(0,0,0,0.5)'
        }}
      >
        <h4 style={{
          color: '#c9a45c',
          marginBottom: '24px'
        }}>
          {initial
            ? 'Avtomobili redaktə et'
            : 'Yeni avtomobil əlavə et'}
        </h4>

        <form onSubmit={submit}>

          <label>Avtomobilin adı</label>

          <input
            className="form-control mt-2 mb-4"
            style={inputStyle}
            value={title}
            placeholder="Toyota Camry"
            onChange={e => setTitle(e.target.value)}
            required
          />

          <h5 style={{ color: '#c9a45c' }}>
            Xərclər
          </h5>

          {expenses.map((expense, index) => (
            <div
              key={expense.id || index}
              style={{
                display: 'flex',
                flexWrap: 'wrap',
                gap: '8px',
                marginBottom: '12px',
                alignItems: 'center'
              }}
            >
              <input
                className="form-control"
                style={{
                  ...inputStyle,
                  flex: '2 1 120px',
                  minWidth: 0
                }}
                placeholder="Xərcin adı"
                value={expense.title || ''}
                onChange={e =>
                  updateExpense(
                    index,
                    'title',
                    e.target.value
                  )
                }
                required
              />

              <input
                className="form-control"
                style={{
                  ...inputStyle,
                  flex: '1 1 80px',
                  minWidth: 0
                }}
                type="number"
                min="0"
                step="0.01"
                placeholder="AZN"
                value={expense.amount ?? ''}
                onChange={e =>
                  updateExpense(
                    index,
                    'amount',
                    e.target.value
                  )
                }
                required
              />

              <button
                type="button"
                className="btn btn-outline-danger"
                onClick={() => removeExpense(index)}
              >
                Sil
              </button>
            </div>
          ))}

          <button
            type="button"
            onClick={addExpense}
            style={{
              width: '100%',
              padding: '12px',
              background: 'transparent',
              color: '#c9a45c',
              border: '1px dashed #c9a45c',
              borderRadius: '8px',
              marginBottom: '20px',
              cursor: 'pointer'
            }}
          >
            + Xərc əlavə et
          </button>

          <div style={{
            display: 'flex',
            justifyContent: 'space-between',
            background: '#090b0f',
            borderRadius: '10px',
            padding: '16px',
            marginBottom: '20px'
          }}>
            <span>Ümumi xərc</span>

            <strong style={{
              color: '#c9a45c',
              fontSize: '20px'
            }}>
              {total.toFixed(2)} AZN
            </strong>
          </div>

          <label>Avtomobilin şəkli</label>

          <input
            className="form-control mt-2 mb-4"
            style={inputStyle}
            type="file"
            accept="image/*"
            onChange={e =>
              setImage(e.target.files[0] || null)
            }
          />

          <div style={{
            display: 'flex',
            justifyContent: 'flex-end',
            gap: '10px'
          }}>
            <button
              className="btn btn-outline-secondary"
              type="button"
              onClick={onClose}
              disabled={saving}
            >
              Bağla
            </button>

            <button
              type="submit"
              disabled={saving}
              style={{
                background: '#c9a45c',
                color: '#090b0f',
                fontWeight: 'bold',
                padding: '10px 24px',
                border: 'none',
                borderRadius: '8px'
              }}
            >
              {saving ? 'Saxlanılır...' : 'Yadda saxla'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

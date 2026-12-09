
export const defaultServiceSettings = {
  reminderDays: 7,
  reminderKm: 500,
};

export function getServiceSettings(userId) {
  try {
    const saved = JSON.parse(
      localStorage.getItem(`cray_settings_${userId}`)
    );

    const days = Number(saved?.reminderDays ?? 7);
    const km = Number(saved?.reminderKm ?? 500);

    return {
      reminderDays:
        Number.isInteger(days) &&
        days >= 0 &&
        days <= 365
          ? days
          : 7,

      reminderKm:
        Number.isInteger(km) &&
        km >= 0 &&
        km <= 100000
          ? km
          : 500,
    };
  } catch {
    return { ...defaultServiceSettings };
  }
}

export function saveServiceSettings(userId, settings) {
  localStorage.setItem(
    `cray_settings_${userId}`,
    JSON.stringify(settings)
  );
}

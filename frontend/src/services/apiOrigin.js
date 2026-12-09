export const BACKEND_ORIGIN = (
  process.env.REACT_APP_API_ORIGIN ||
  "http://localhost:4000"
).replace(/\/+$/, "");

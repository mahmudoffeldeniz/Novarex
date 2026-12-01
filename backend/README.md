# Orca Backend

## Run
1. cd backend
2. npm install
3. node server.js
4. The server listens on port 4000 by default.

## Notes
- JWT secret is `process.env.JWT_SECRET` or a default in code. Change for production.
- Uploaded images will be in `/uploads` and served at `/uploads/<filename>`.

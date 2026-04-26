# Deployment Guide - Pharmacy Dashboard

This guide will help you deploy your full-stack Pharmacy Dashboard.

## 1. Backend Deployment (e.g., Render, Railway, VPS)

### Environment Variables
Set the following environment variables in your hosting provider:
- `MONGO_URI`: Your MongoDB Atlas connection string.
- `JWT_SECRET`: A strong secret key for token signing.
- `PORT`: Usually 5000 (or the provider's default).
- `CLOUDINARY_CLOUD_NAME`: From your Cloudinary dashboard.
- `CLOUDINARY_API_KEY`: From your Cloudinary dashboard.
- `CLOUDINARY_API_SECRET`: From your Cloudinary dashboard.
- `CLIENT_URL`: The URL where your frontend will be hosted (e.g., `https://my-pharmacy.vercel.app`).

### Commands
- Build Command: `pnpm install`
- Start Command: `pnpm start`

---

## 2. Frontend Deployment (e.g., Vercel)

### Environment Variables
Set the following environment variables in Vercel:
- `VITE_API_URL`: The URL of your deployed backend (e.g., `https://my-pharmacy-api.onrender.com/api/`). **Important**: Make sure it ends with `/api/`.

### Configuration
The project already includes a `vercel.json` to handle React Router routing.

### Commands
- Build Command: `pnpm run build`
- Output Directory: `dist`

---

## 3. Important Notes
1. **CORS**: I have updated the backend to allow requests from your `CLIENT_URL`. Make sure this variable is set correctly in the backend environment.
2. **Database**: Ensure your MongoDB Atlas cluster has "Network Access" allowed for the backend's IP (or use `0.0.0.0/0` for initial testing).
3. **Cloudinary**: Ensure your Cloudinary credentials are correct to enable image uploads.

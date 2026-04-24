# Grocery Store - Static React + UPI Demo

This is a cleaned deployment-ready version of the grocery store project.

## What was removed
- Backend folder
- MongoDB / Mongoose dependency
- Razorpay backend dependency
- Localhost API dependency
- `.env`, `.git`, `node_modules`, logs

## Backend used now
No external backend is required. The app uses browser `localStorage` as a demo backend for:
- Login / register
- Products
- Cart
- Wishlist
- Orders
- Cash on Delivery and UPI payment status

## Payment demo
UPI payment buttons are included for GPay / PhonePe / Paytm / any UPI app.
Payment receiver number shown in the checkout is: **7418317115**.

Important: This project marks payment as paid only after the user clicks **I Have Paid**. It is a project/demo payment flow, not real bank verification.

## Run locally
```bash
npm install
npm start
```

## Deploy on Netlify
Build command:
```bash
npm run build
```
Publish directory:
```text
build
```

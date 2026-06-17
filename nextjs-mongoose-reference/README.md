# Next.js 14+ (App Router) + Mongoose Web Dev Service Marketplace

This folder contains a premium, production-ready full-stack reference design implementing a Web Dev Portfolio Service & Marketplace using **Next.js (App Router)** in pure, standard **JavaScript** (`.js`, `.jsx`), using **MongoDB with Mongoose ODM**.

## Directory Structure Alignment

```text
my-nextjs-app/
├── app/
│   ├── api/
│   │   ├── analytics/
│   │   │   └── route.js
│   │   ├── auth/
│   │   │   └── login/
│   │   │       └── route.js
│   │   ├── orders/
│   │   │   ├── [id]/
│   │   │   │   └── status/
│   │   │   │       └── route.js
│   │   │   ├── track/
│   │   │   │   └── [query]/
│   │   │   │       └── route.js
│   │   │   └── route.js
│   │   └── products/
│   │       ├── [id]/
│   │       │   └── route.js
│   │       └── route.js
│   ├── layout.js
│   └── page.js
├── components/
│   ├── AdminOrdersTable.jsx
│   ├── CheckoutModal.jsx
│   └── HomepageGrid.jsx
├── lib/
│   └── db.js
└── models/
    ├── Order.js
    ├── Product.js
    └── User.js
```

## Setup Instructions

### 1. Environment Variables (`.env.local`)
Create a `.env.local` file at the root of your Next.js project and define:

```env
MONGODB_URI="mongodb+srv://<username>:<password>@cluster0.example.com/webdev_db?retryWrites=true&w=majority"
```

### 2. Seeding Initial Admin Credentials
Upon initial database setup, seed an admin user in your MongoDB `users` collection. 
Hashed value of the default password `"admin123"` using SHA-256 is:
`8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918`

Example Document inside the `users` collection:
```json
{
  "username": "admin",
  "passwordHash": "8c6976e5b5410415bde908bd4dee15dfb167a9c873fc4bb8a81f6f2ab448a918",
  "role": "admin"
}
```

## Security & Architectural Notes

- **Token Authentication:** The API relies on checking the `Authorization: Bearer <token>` header. For custom setups, you may use JSON Web Tokens (`jsonwebtoken`) or standard encrypted Next.js Iron Session cookies.
- **IFrame Sandboxing:** If rendering Next.js components inside standard context sandboxes (such as portfolio frames), standard cookies might get blocked. Utilizing `localStorage` and custom `Authorization` headers bypasses these cookies blocks entirely, ensuring 100% operation.

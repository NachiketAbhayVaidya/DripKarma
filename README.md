# DripKarma

DripKarma is a full-stack apparel storefront for a T-shirt and hoodie brand. Customers can browse products, manage a shopping bag, and place orders. Store administrators manage the catalog, orders, and payment details.

## Project Details

- **Project type:** MERN e-commerce web application
- **Catalog:** T-shirts and hoodies
- **Payments:** UPI QR payment with manual transaction verification
- **Data storage:** MongoDB

## Features

- Product showcase with a new-and-trending rail and product cards
- Product images, photo credits, size selection, and add-to-bag feedback
- Customer registration, login, shopping bag, and order history
- Checkout with delivery information and UPI payment details
- Admin dashboard for products, orders, and payment settings
- Legacy non-apparel catalog items are hidden from the storefront

## Tools and Technologies

| Area | Tools |
| --- | --- |
| Frontend | React, Vite, JavaScript, CSS |
| Motion | GSAP, Lenis |
| Backend | Node.js, Express |
| Database | MongoDB, Mongoose |
| Authentication | JSON Web Tokens (JWT), bcryptjs |
| Development | npm, Git |

## Directory Structure

```text
dk-mern/
├── client/
│   ├── src/
│   │   ├── components/
│   │   │   └── ui/
│   │   │       └── product-rail-gallery.jsx
│   │   ├── Admin.jsx
│   │   ├── api.js
│   │   ├── App.jsx
│   │   ├── Auth.jsx
│   │   ├── Cart.jsx
│   │   ├── defaults.js
│   │   ├── garments.js
│   │   ├── main.jsx
│   │   ├── Orders.jsx
│   │   ├── Pay.jsx
│   │   ├── Shop.jsx
│   │   ├── styles.css
│   │   └── tint.js
│   ├── .env.example
│   ├── index.html
│   ├── package.json
│   └── vite.config.js
├── server/
│   ├── middleware/
│   │   └── auth.js
│   ├── models/
│   │   ├── Cart.js
│   │   ├── Order.js
│   │   ├── Product.js
│   │   ├── Setting.js
│   │   └── User.js
│   ├── routes/
│   │   ├── auth.js
│   │   ├── cart.js
│   │   ├── orders.js
│   │   ├── products.js
│   │   └── settings.js
│   ├── .env.example
│   ├── app.js
│   ├── index.js
│   ├── package.json
│   └── seed.js
├── .gitignore
├── render.yaml
└── README.md
```

## Screenshots

<img width="956" height="435" alt="image" src="https://github.com/user-attachments/assets/add3326c-04e7-4990-907c-152dc1782f1c" />

<img width="957" height="436" alt="image" src="https://github.com/user-attachments/assets/9c78568d-d2fe-4ae4-b7aa-a8b82b230cd7" />

<img width="959" height="434" alt="image" src="https://github.com/user-attachments/assets/ecb5e11a-356f-45ff-9e81-d7e069cca130" />





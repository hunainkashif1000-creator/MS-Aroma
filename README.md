# M.S. Aroma

Next.js gallery with a MongoDB powered admin panel and ecommerce store.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set a MongoDB URI, admin username/password, and a random session secret of at least 32 characters.
3. Start MongoDB locally or use MongoDB Atlas, then run `npm run dev`.
4. Open `/admin` to manage products, orders, and homepage copy. Open `/shop` to place a cash-on-delivery order.

Collections are created automatically on first use: `products`, `orders`, and `settings`.

## Store behavior

Product prices and stock are stored in MongoDB. Checkout re-reads prices and available stock on the server, then records a cash-on-delivery order. Payment gateway integration and image uploads are not configured; product images can be set by URL.
"# MS-Aroma"  git init git add README.md git commit -m "first commit" git branch -M main git remote add origin https://github.com/hunainkashif1000-creator/MS-Aroma.git git push -u origin main
"# MS-Aroma" 

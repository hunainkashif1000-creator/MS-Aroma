# M.S. Aroma

Next.js gallery with a MongoDB powered admin panel and ecommerce store.

## Setup

1. Install dependencies with `npm install`.
2. Copy `.env.example` to `.env.local` and set a MongoDB URI, admin username/password, and a random session secret of at least 32 characters.
3. Start MongoDB locally or use MongoDB Atlas, then run `npm run dev`.
4. Open `/admin` to manage products, orders, and homepage copy. Open `/shop` to place a cash-on-delivery order.

Collections are created automatically on first use: `products`, `orders`, `settings`, and the GridFS collections used for uploaded media. Product, logo, and banner uploads are stored in MongoDB so they remain available across live server instances and deployments.

## Store behavior

Product prices, stock, and uploaded media are stored in MongoDB. Checkout re-reads prices and available stock on the server, then records a cash-on-delivery order. Product images can also be set by URL.
"# MS-Aroma"  git init git add README.md git commit -m "first commit" git branch -M main git remote add origin https://github.com/hunainkashif1000-creator/MS-Aroma.git git push -u origin main
"# MS-Aroma" 

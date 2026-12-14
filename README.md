# 🌷 Tulips – Jewellery & Accessories (Online Shop)

A responsive online jewellery store built with **HTML, CSS and vanilla JavaScript**.
Customers browse products, add them to a cart, and send the order straight to the shop on **WhatsApp**: no backend or payment gateway needed.

🔗 **Live demo:** https://mamoonaehsan3-bit.github.io/tulips-jewellery-shop/
📸 **Instagram:** [@tulipsss30](https://instagram.com/tulipsss30)

## Features

- Product grid rendered from a JavaScript data file (`products.js`)
- Category filters, live search and price sorting
- Quick-view popup with quantity selector (native `<dialog>`)
- Slide-in cart drawer: add, remove and change quantity
- Cart is saved in **localStorage**, so it stays after a page refresh
- **WhatsApp checkout**: builds a ready-made order message with items and total
- Toast notifications and a mobile-friendly layout

## Built with

HTML5 · CSS3 (Grid, Flexbox, custom properties, transitions) · JavaScript (ES6, DOM, localStorage)

## Project structure

```
tulips-jewellery-shop/
├── index.html    # page layout
├── style.css     # styles
├── products.js   # product list + WhatsApp number  ← edit this
├── script.js     # filters, cart, checkout logic
└── README.md
```

## Customise

1. Open `products.js` and set `WHATSAPP_NUMBER` (e.g. `923001234567`).
2. Edit products: name, price, category, description.
3. Add real photos: create an `images/` folder, then set `image: "images/earrings1.jpg"`.

## Deploy

**Settings → Pages → Deploy from branch → `main` / root**.

## Author

**Mamoona Ehsan**, web developer

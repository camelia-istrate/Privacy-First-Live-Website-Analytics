# Demo Website

A fictional storefront used to demonstrate the Privacy-First Live Website Analytics platform.

## Local development

Use Node.js 24.15 or later in the 24.x LTS series. Run these commands from `demo-website/` in PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open `http://localhost:5174`. The storefront is a standalone React application and does not depend on the analytics dashboard.

## Podman development image

Start the Podman machine. From the repository root, build and run the storefront container:

```powershell
podman build -t privacy-first-demo-website ./demo-website
podman run --rm -p 5174:5174 localhost/privacy-first-demo-website
```

## Available routes

| Route           | Page               |
| --------------- | ------------------ |
| `/`             | Home               |
| `/products`     | Product collection |
| `/products/:id` | Product details    |
| `/cart`         | Shopping bag       |
| `/checkout`     | Simulated checkout |
| `/confirmation` | Order confirmation |

The products are fictional static examples. Add products from their detail pages, then open the shopping bag to change quantities, remove items, and see the total. The bag stays available while navigating within the store and resets on page reload.

From a non-empty bag, proceed to checkout to review the order and place it. Completing a simulated order empties the bag and shows the confirmation. The confirmation is available until the page reloads or another order is placed. Checkout collects no personal or payment details.

## Mock tracking

Open the browser console and look for `[Mock tracking]`. Open a product, add it to the bag, and remove it to see `product_view`, `add_to_cart`, and `remove_from_cart`. Add it again, proceed to checkout, and place the simulated order to see `checkout_started` and `purchase`. The mock logs event types locally and requires no backend.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

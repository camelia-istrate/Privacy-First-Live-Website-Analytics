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

| Route           | Page                           |
| --------------- | ------------------------------ |
| `/`             | Home                           |
| `/products`     | Product collection             |
| `/products/:id` | Product details                |
| `/cart`         | Shopping bag                   |
| `/checkout`     | Simulated checkout placeholder |
| `/confirmation` | Order confirmation placeholder |

The products are fictional static examples. Add products from their detail pages, then open the shopping bag to change quantities, remove items, and see the total. The bag stays available while navigating within the store and resets on page reload.

Simulated checkout will be added in a later task and will not request personal or payment details.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

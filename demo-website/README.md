# Demo Website

A fictional storefront used to demonstrate the Privacy-First Live Website Analytics platform.

## Local development

Run these commands from `demo-website/` in PowerShell:

```powershell
npm.cmd ci
npm.cmd run dev
```

Open `http://localhost:5174`. The storefront is a standalone React application and does not depend on the analytics dashboard.

## Docker development image

From the repository root, build and run the storefront container:

```powershell
docker build -t privacy-first-demo-website ./demo-website
docker run --rm -p 5174:5174 privacy-first-demo-website
```

## Available routes

| Route           | Page                           |
| --------------- | ------------------------------ |
| `/`             | Home                           |
| `/products`     | Product collection             |
| `/products/:id` | Product details                |
| `/cart`         | Shopping bag placeholder       |
| `/checkout`     | Simulated checkout placeholder |
| `/confirmation` | Order confirmation placeholder |

The products are fictional static examples. Shopping bag and checkout behavior will be added in later tasks. The checkout will not request personal or payment details.

## Checks

```powershell
npm.cmd run format:check
npm.cmd run lint
npm.cmd run test
npm.cmd run build
```

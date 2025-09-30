# HelloShop CRM

[![License](https://img.shields.io/badge/license-Commercial-green)](#license)

HelloShop CRM is a mobile-first, offline-capable Customer Relationship Management system designed specifically for small Indian shop owners and village businesses. It empowers business owners with a comprehensive toolset built using React.js, Tailwind CSS, Node.js, and PouchDB, integrated with WhatsApp Business API and WhatsApp Pay for UPI payments.

---

## Features

- **Mobile-first Web and Desktop Apps**: Runs smoothly on Android phones and desktops with offline-first data storage using PouchDB.
- **WhatsApp Business API Integration**: Automate messaging, notifications, campaigns, and payments through WhatsApp.
- **Local Data Storage**: No cloud setup or internet required for most operations, ensuring privacy and reliability in low-connectivity areas.
- **Customer Management**: Add, edit, and search customers with multilingual support.
- **Campaigns & Payments**: Manage marketing campaigns and track payments and receipts efficiently.
- **Quotation & Billing**: Create, preview, and share professional quotations and bills with integrated payment links.
- **Multi-language Support**: Built-in i18n support with Indian regional languages for ease of use.
- **Extensible and Open**: Modular backend and frontend allowing customizations.

---

## Getting Started

### Prerequisites

- **Node.js (LTS version recommended)**: Install from [nodejs.org](https://nodejs.org)
- **Android Termux (optional)**: On Android devices, install Termux to run the backend
- **WhatsApp Business App**: Installed and configured with UPI for payment integration

### Installation

```
# Clone the repository
git clone https://github.com/your-repo/helloshop-crm.git
cd helloshop-crm
```

### Backend Setup

```
cd backend
npm install
npm start
```

### Frontend Setup

```
cd ..
npm install
npm run dev
```

Open your browser at `http://localhost:5173` to access the app.

---

## WhatsApp Pay Configuration

- Link your WhatsApp Business account with a UPI-enabled bank account.
- Replace placeholders in `server.js` with your WhatsApp Business API token and catalog ID.
- Set up webhook URLs in Meta Business Manager for payment updates.
- Use approved message templates for receipts and order statuses.

---

## Usage

1. Add and manage customers with ease.
2. Create and send marketing campaigns targeting customer segments.
3. Generate detailed quotations and bills linked to WhatsApp payment options.
4. Track payments and receipts locally without reliance on cloud.

---

## Project Structure

- `/backend` — API server, database management, and message integration.
- `/src` — React frontend components, pages, styles, and hooks.
- `/electron-app` — Desktop app powered by Electron for offline use.
- `/mobile-app` — Mobile app entrypoint.
- `/public` — Static assets and public files.
- Configuration files and templates for styling, bundling, and data.

---

## Contributing

Contributions are welcome! Please open issues or pull requests for bugs, features, or documentation improvements.

---

## License

HelloShop CRM is released under a **Commercial License**. Please contact the maintainer for licensing details and purchasing options.

---

## Contact

For support and further inquiries:

- Email: support@helloshopcrm.com
- GitHub: [https://github.com/your-repo/helloshop-crm](https://github.com/your-repo/helloshop-crm)

---

*Empowering small shop owners with digital tools for seamless business management and communication.*



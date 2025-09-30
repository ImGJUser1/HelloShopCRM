# HelloShop CRM

A mobile-first CRM for small Indian shop owners, built with React.js, Tailwind CSS, Node.js, PouchDB, and WhatsApp Business API (including WhatsApp Pay for UPI payments). Runs locally on your device with no cloud setup or authentication, designed for ease of use in villages.

## Setup

1. **Install Node.js**:
   - Download and install Node.js from https://nodejs.org (use LTS version).
   - For Android, use Termux (available on Google Play) and run:
     ```bash
     pkg install nodejs
     ```

2. **Clone the repository**:
   - If you have Git:
     ```bash
     git clone https://github.com/your-repo/helloshop-crm.git
     cd helloshop-crm
     ```
   - Or download and extract the ZIP file manually.

3. **Backend Setup**:
   - Navigate to `/backend`:
     ```bash
     cd backend
     npm install
     ```
   - Start the backend:
     ```bash
     npm start
     ```

4. **Frontend Setup**:
   - Navigate to project root:
     ```bash
     cd ..
     npm install
     ```
   - Start the frontend:
     ```bash
     npm run dev
     ```
   - Open the app in your browser (e.g., http://localhost:5173).

5. **WhatsApp Pay Setup**:
   - Ensure WhatsApp Business is installed on your device with a UPI-enabled bank account linked.
   - Replace `your-temporary-token` in `server.js` with your WhatsApp Business API token (contact your BSP like AiSensy).
   - Replace `your_catalog_id` in `server.js` with your WhatsApp catalog ID (or remove if not using catalogs).
   - Configure webhook in Meta Business Manager for payment status updates (use http://localhost:5000/api/payments/webhook for local testing).
   - Use approved templates (`receipt_template`, `order_status_template`).

## Notes
- **Local Storage**: Data is stored on your device using PouchDB, no internet required for most operations.
- **WhatsApp**: The app automatically detects your WhatsApp Business account via the API.
- **Requirements**: Android phone (2GB RAM), WhatsApp Business app, UPI-enabled bank account.

## License
Commercial License ($99). Contact for details.

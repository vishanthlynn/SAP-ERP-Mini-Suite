# SAP ERP Mini Suite

An integrated, normalized enterprise resource planning (ERP) mini suite developed using Spring Boot and React. It simulates cross-module data flow matching real-world SAP workflows (SD, MM, IM, FI-GL), featuring double-entry ledger postings.

---

## 🏛️ Cross-Module Data Integration Flow

The core value of this system lies in its transactional synchronization:
- **Sales Order Posting (SD)**: Triggers a stock deduction in **Inventory (IM)**, and records a journal entry in **Finance (FI)** (debit Cash, credit Revenue, debit COGS, credit Inventory asset value).
- **Procurement Receipt (MM)**: Triggers a stock increase in **Inventory (IM)**, and posts a journal entry in **Finance (FI)** (debit Inventory asset value, credit Cash).

```mermaid
sequenceDiagram
    participant User as User / Operator
    participant SD as Sales (SD)
    participant MM as Procurement (MM)
    participant IM as Inventory (IM)
    participant FI as Finance (FI-GL)

    Note over User, FI: Sales Workflow
    User->>SD: Post Sales Order
    SD->>IM: 1. Deduct Stock Level
    SD->>FI: 2. Post Journal Entries
    Note over FI: Dr CASH | Cr REVENUE<br/>Dr COGS | Cr INVENTORY

    Note over User, FI: Procurement Workflow
    User->>MM: Post Procurement Receipt
    MM->>IM: 1. Increment Stock Level
    MM->>FI: 2. Post Journal Entries
    Note over FI: Dr INVENTORY | Cr CASH
```

---

## ⚙️ Accounting Matrix (Double-Entry Bookkeeping)

| Event | Account Debited (Dr) | Account Credited (Cr) | Impact Summary |
|---|---|---|---|
| **Sales Billing (SD)** | `CASH` (GL-1000) | `REVENUE` (GL-4000) | Cash assets increase; Sales revenue increases |
| **Inventory Costing (SD)** | `COGS` (GL-5000) | `INVENTORY` (GL-3000) | Expenses increase; Inventory asset value decreases |
| **Supplier Receipt (MM)** | `INVENTORY` (GL-3000) | `CASH` (GL-1000) | Inventory asset value increases; Cash decreases |

---

## 🛠️ Tech Stack

- **Backend**: Java 21, Spring Boot, Spring Data JPA, H2 Database / PostgreSQL, Lombok, Jakarta Validation.
- **Frontend**: React 19, Vite, Lucide Icons, Custom CSS Emerald Theme.

---

## 📋 ERP Modules Implemented

1. **SD (Sales & Distribution)**: Process client purchase agreements, compute standard margins, and generate invoices.
2. **MM (Materials Management)**: Record raw material acquisitions, supplier receipts, and purchase ledgers.
3. **IM (Inventory Management)**: Track on-hand balances, item catalog codes, and calculate cumulative warehouse valuation.
4. **FI-GL (General Ledger Finance)**: Audit the double-entry bookkeeping journal entries posted automatically. Displays dynamic Income Statements and Balance Sheets.

---

## 🚀 How to Run the Application

### Running the Backend:
Ensure you are in the `backend` folder:
```bash
chmod +x mvnw
./mvnw spring-boot:run
```
- API will run on `http://localhost:8083`
- H2 Console: `http://localhost:8083/h2-console` (JDBC URL: `jdbc:h2:mem:saperpdb`, User: `sa`, Pass: `password`)

### Running the Frontend:
Ensure you are in the `frontend` folder:
```bash
npm install
npm run dev
```
- Access the web interface at `http://localhost:5173`
- Direct the app to bind ports if running multiple frontends concurrently (e.g. `npm run dev -- --port 5175`).

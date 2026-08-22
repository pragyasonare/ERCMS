# Enterprise Risk & Compliance Management System (ERCMS)

A robust, enterprise-grade Risk & Compliance Management application featuring a .NET 8 Web API backend (Entity Framework Core, SQLite, JWT authentication) and a modern React + TypeScript + Vite + Tailwind CSS frontend.

---

## 🌟 Key Modules & Features

1. **Conflict of Interest (COI) Management**
   - Submit conflict declarations (personal, financial, outside employment).
   - Multi-tier workflow: Employee submission, Manager review, Compliance Officer approval/rejection.

2. **Incident Management**
   - Report security, operational, and regulatory compliance incidents.
   - Severity tracking (Low, Medium, High, Critical) and incident status lifecycles.
   - Incident assignment and resolution documentation.

3. **Grievance Redressal**
   - Confidential and anonymous workplace grievance submission.
   - HR Review, investigation, action plans, and resolution tracking.

4. **Fraud & Ethics Reporting**
   - Whistleblower and fraud case tracking with evidence attachment support.
   - Investigation stages: Under Review, Investigation in Progress, Escalated, Closed.

5. **Vendor Risk & Governance**
   - Vendor onboarding, due diligence, and risk tier categorization (Low, Medium, High).
   - Approval workflows for compliance managers.

6. **Executive Dashboard & Analytics**
   - Key compliance metrics, risk distribution charts, pending actions, and audit summaries.

---

## 🚀 Tech Stack

- **Backend**: C# / .NET 8 Web API, Entity Framework Core, SQLite, JWT Bearer Authentication, Swagger/OpenAPI.
- **Frontend**: React 18, TypeScript, Vite, Tailwind CSS, Lucide React Icons, Axios, React Router v6.
- **Security**: Role-Based Access Control (RBAC: `Employee`, `Manager`, `ComplianceOfficer`, `HRManager`, `Admin`), JWT Auth, secure password hashing.

---

## 💻 Getting Started

### Prerequisites
- [.NET 8 SDK](https://dotnet.microsoft.com/download/dotnet/8.0)
- [Node.js (v18+)](https://nodejs.org/) & npm

### Quick Start (Windows)
Run all services with a single script:
```powershell
.\run_all.bat
```
Or start each service individually:

#### 1. Start Backend API
```powershell
cd Backend
dotnet run
```
*Backend API will run at:* `http://localhost:5247` or `https://localhost:7147` (Swagger available at `/swagger`).

#### 2. Start Frontend
```powershell
cd Frontend
npm install
npm run dev
```
*Frontend will run at:* `http://localhost:5173`.

---

## 👥 Default Demo Credentials

| Role | Email | Password |
| :--- | :--- | :--- |
| **Admin** | `admin@ercms.com` | `Admin@123` |
| **Compliance Officer** | `compliance@ercms.com` | `Compliance@123` |
| **HR Manager** | `hr@ercms.com` | `Hr@123` |
| **Manager** | `manager@ercms.com` | `Manager@123` |
| **Employee** | `employee@ercms.com` | `Employee@123` |

---

## 📄 License
This project is licensed under the MIT License.

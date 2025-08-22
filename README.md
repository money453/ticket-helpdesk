# Smart Helpdesk with Agentic Triage

## 📌 Overview
Smart Helpdesk is an end-to-end MERN application where users can raise support tickets and an **AI coworker** triages them by classifying, retrieving knowledge base (KB) articles, drafting replies, and either auto-resolving or assigning to a human.

This project was built as part of the **Agentic Triage Assignment**.

---

## 🎯 Features
- **Authentication & Roles**: JWT-based login with User, Agent, and Admin roles.
- **Ticket Lifecycle**:
  - Users create tickets and track their status.
  - Agentic workflow classifies tickets, retrieves KB, drafts replies, and computes confidence.
  - Auto-resolve if threshold met, else assign to human.
- **Knowledge Base (Admin)**: CRUD articles with tags, publish/unpublish.
- **Agent Review**: Agents review AI draft replies, edit, and finalize responses.
- **Audit Logs**: Every action logged with trace ID for observability.
- **Settings**: Admin config for auto-close, thresholds, SLA hours.
- **UI/UX**: Responsive, accessible, with animations and clear states.

---

## 🏗️ Architecture
- **Frontend**: React + Vite, React Router, Zustand (auth store), TailwindCSS, Framer Motion
- **Backend**: Node.js (Express), MongoDB (Mongoose)
- **Agentic Logic**:
  - Implemented in Node with a deterministic stub (`STUB_MODE=true`)
  - Steps: classify → retrieve KB → draft reply → decision → logging
- **Optional Worker**: Python FastAPI worker can be plugged in for triage jobs.

---

## 📂 Data Models
- **User**: `{ name, email, password_hash, role }`
- **Article (KB)**: `{ title, body, tags, status }`
- **Ticket**: `{ title, description, category, status, createdBy, assignee }`
- **AgentSuggestion**: `{ ticketId, predictedCategory, articleIds, draftReply, confidence }`
- **AuditLog**: `{ ticketId, traceId, actor, action, meta, timestamp }`
- **Config**: `{ autoCloseEnabled, confidenceThreshold, slaHours }`

---

## 🚀 Setup & Run
### Prerequisites
- Node.js 20+
- MongoDB (local or Atlas)
- Docker (optional)

### Environment Variables
Create a `.env` file:
```env
PORT=8080
MONGO_URI=mongodb://mongo:27017/helpdesk
JWT_SECRET=change-me
AUTO_CLOSE_ENABLED=true
CONFIDENCE_THRESHOLD=0.78
STUB_MODE=true

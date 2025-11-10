# Prompt Log

This assignment was executed via iterative prompts inside the Codex CLI. Key prompts included:

1. **Architecture alignment** – Requested summary of Assignment 3 architecture and data constraints to anchor implementation decisions.
2. **Backend scaffold** – Generated FastAPI service with JWT security, structured logging, async SQLite access, and event bus simulation.
3. **Domain services & seed data** – Prompted for nurse call, feedback, patient profile services, and demo seed users aligned to Metro Health personas.
4. **API endpoints** – Crafted REST routes for authentication, nurse call lifecycle, feedback review, profiles, and health probes.
5. **Testing** – Authored pytest async integration tests covering “Respond to Nurse Call” and “Submit Feedback” use cases.
6. **Frontend client** – Produced React (Vite) app with Auth context, protected routes, and patient/nurse/clinician pages hitting the backend API.
7. **Documentation** – Compiled runbook, architecture alignment notes, test evidence, and demo guide.

Each subsequent refinement (e.g., adding `/nurse-calls/mine`, adjusting data guards, tuning UI state) was handled through targeted prompts rather than manual edits, preserving the AI-only development constraint.

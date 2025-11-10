# Demo Script (15 minutes)

1. **Context & Architecture (2 min)**
   - Share `docs/architecture_alignment.md` slide.
   - Highlight layered front-end, FastAPI core, data stores.

2. **Patient Portal (4 min)**
   - Login as `patient.alvarez`.
   - Show room / risk metrics and quick actions.
   - Submit an urgent nurse call and brief feedback.

3. **Nurse Command Center (4 min)**
   - Login as `nurse.johnson`.
   - Demonstrate real-time queue update, acknowledge, resolve, and escalate options.
   - Point out structured log showing event bus publish.

4. **Clinical Insights (3 min)**
   - Login as `clinician.tan`.
   - Review new feedback, note sentiment score, close the item.

5. **Security & Data (1 min)**
   - Mention JWT auth, role guards, audit table, JSON profile store.

6. **Wrap-up (1 min)**
   - Reference automated tests.
   - Outline next steps (websocket notifications, analytics dashboards).


# ACLC Room System — UI Upgrade

## What changed
- Reworked the shared UI theme with a more consistent navy/blue campus identity.
- Refined navigation, page header, cards, metrics, buttons, form fields, tables, tabs, dialogs, toasts, and floor-map presentation.
- Added responsive refinements for narrow screens and smaller touch targets.
- Added visible keyboard focus and reduced-motion support.
- Split sign-in and registration into separate screens:
  - `#/login`
  - `#/signup`
- Updated authentication text and account-switching links.

## Validation performed
- Python backend test suite: 10 tests passed.
- JavaScript syntax check: passed with `node --check`.

## Run
```bash
python3 server.py --demo
```
Then open `http://127.0.0.1:8000`.

Demo account password: `Demo@12345` (demo data only; do not use demo mode in production).


## Campus layout and reservation approval update

- Moved **Library** to the **2nd Floor**.
- Moved **Main Auditorium** to the **3rd Floor**.
- Students may submit room reservation requests.
- Requests remain **Pending** until approved by faculty, staff, or an administrator.
- Pending requests do not count as confirmed room bookings and do not affect live occupancy.
- Faculty, staff, and administrators can approve or reject requests from the Reservations page.
- The system checks for an overlapping approved booking again when an approver confirms a request.
- Existing reservation records are migrated as approved to preserve prior bookings.


## Text and layout refinement

- Clarified student-facing reservation instructions and approval requirements.
- Made reservation page headings role-aware so students see request language while faculty and staff see reservation language.
- Improved reservation page grid behavior across desktop, tablet, and mobile widths.
- Refined calendar sizing, room lists, status labels, and empty-state copy.

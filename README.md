You are a senior full-stack MERN engineer and product designer.

I need you to BUILD the complete MVP of a web application called:

KisanSetu
"A Smart Farmer Procurement Management Platform"

This is an MVP/prototype for Smart India Hackathon 2026.

IMPORTANT:
- Do NOT just create static UI/mockup screens.
- Build a functioning full-stack MERN application.
- Frontend and backend must actually communicate through REST APIs.
- Authentication must work.
- MongoDB must be integrated.
- Role-based access must work.
- Queue/token functionality must work.
- Procurement tracking must work.
- Payment status must work.
- Admin/procurement-centre dashboards must work.
- Seed realistic demo data so the application can be demonstrated immediately.
- Use mock integrations where external credentials are unavailable, but structure the code so real services can be plugged in later.
- The project must run locally with clear setup instructions.
- Create all required configuration files, .env files, .env.example files, scripts, seed data, README, etc.

==================================================
1. PRODUCT OVERVIEW
==================================================

KisanSetu solves a major problem faced by farmers:

Farmers often face:
- Long waiting times at procurement centres
- Lack of information about procurement schedules
- Uncertainty about whether a centre is accepting their crop
- Uncertainty about queue position
- Uncertainty about procurement status
- Lack of transparency regarding payments

KisanSetu provides:

1. Real-time procurement schedules
2. Nearby procurement centre information
3. Centre open/closed status
4. Centre capacity
5. Estimated waiting time
6. Digital/virtual tokens
7. Live queue position
8. Procurement status tracking
9. Payment status tracking
10. Notifications
11. GO / WAIT / AVOID recommendation
12. Farmer dashboard
13. Procurement staff dashboard
14. Admin dashboard
15. Multilingual-ready UI
16. Low-bandwidth-friendly UI
17. Responsive mobile-first experience

The product should feel like a serious government/agri-tech platform rather than a generic CRUD application.

==================================================
2. TECH STACK
==================================================

Use MERN:

Frontend:
- React
- Vite
- Javascript
- Tailwind CSS
- React Router
- Axios
- TanStack Query if useful
- React Hook Form
- Zod for validation
- Lucide React for icons
- Socket.IO client
- Recharts for dashboard charts

Backend:
- Node.js
- Express.js
- javascript
- MongoDB
- Mongoose
- JWT authentication
- bcrypt
- Socket.IO
- Zod/Joi for request validation
- Helmet
- CORS
- Morgan or equivalent logging

Database:
- MongoDB
- Must support MongoDB Atlas through MONGODB_URI

Optional integrations:
- Twilio for SMS/WhatsApp/IVR
- Map provider for centre locations
- Future ML service

DO NOT make Twilio or maps mandatory for the MVP to run.

If credentials are missing, use a development/mock provider.

==================================================
3. PROJECT STRUCTURE
==================================================

Create a clean monorepo structure:

kisansetu/
│
├── client/
│   ├── src/
│   │   ├── components/
│   │   ├── pages/
│   │   ├── layouts/
│   │   ├── hooks/
│   │   ├── services/
│   │   ├── context/
│   │   ├── types/
│   │   ├── utils/
│   │   ├── constants/
│   │   ├── assets/
│   │   ├── App.tsx
│   │   └── main.tsx
│   ├── public/
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   ├── vite.config.ts
│   └── tsconfig.json
│
├── server/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── middleware/
│   │   ├── models/
│   │   ├── routes/
│   │   ├── services/
│   │   ├── sockets/
│   │   ├── utils/
│   │   ├── validators/
│   │   ├── seed/
│   │   ├── app.ts
│   │   └── server.ts
│   ├── .env
│   ├── .env.example
│   ├── package.json
│   └── tsconfig.json
│
├── README.md
├── .gitignore
└── package.json

Use clean separation of concerns.

==================================================
4. ENVIRONMENT VARIABLES
==================================================

CREATE BOTH:

server/.env
server/.env.example

client/.env
client/.env.example

Do NOT hardcode secrets anywhere.

server/.env should contain placeholders such as:

NODE_ENV=development
PORT=5000

MONGODB_URI=mongodb://127.0.0.1:27017/kisansetu

JWT_SECRET=change_this_to_a_long_random_secret
JWT_EXPIRES_IN=7d

CLIENT_URL=http://localhost:5173

TWILIO_ACCOUNT_SID=
TWILIO_AUTH_TOKEN=
TWILIO_PHONE_NUMBER=

MAPS_API_KEY=

OTP_MODE=mock

If appropriate, include:
SOCKET_CORS_ORIGIN=http://localhost:5173

client/.env:

VITE_API_URL=http://localhost:5000/api
VITE_SOCKET_URL=http://localhost:5000
VITE_APP_NAME=KisanSetu
VITE_MAPS_API_KEY=

Create .env.example files with the same variables but clearly indicate which values need to be provided.

NEVER commit actual secrets.

Add .env and other sensitive environment files to .gitignore while keeping .env.example tracked.

==================================================
5. AUTHENTICATION
==================================================

Implement authentication.

For MVP, support phone-number based login.

Flow:

1. User enters phone number
2. User clicks "Send OTP"
3. Backend generates OTP
4. In development mode, use mock OTP
5. Show OTP in server console OR provide a development-only response
6. User enters OTP
7. Backend verifies OTP
8. Backend creates/finds user
9. Backend issues JWT
10. Frontend stores authentication state securely
11. User is redirected according to role

DO NOT require Twilio credentials for local development.

Also allow demo login buttons:

"Continue as Farmer"
"Continue as Centre Staff"
"Continue as Admin"

These should authenticate against seeded demo accounts.

Roles:

FARMER
CENTRE_STAFF
ADMIN

Implement route protection.

==================================================
6. DATABASE MODELS
==================================================

Create proper Mongoose models.

USER:

- name
- phone
- role
- preferredLanguage
- village
- district
- state
- profileImage
- isVerified
- createdAt
- updatedAt

CROP:

- name
- localName
- category
- season
- active

PROCUREMENT_CENTER:

- name
- code
- address
- village
- district
- state
- latitude
- longitude
- cropsAccepted
- openingTime
- closingTime
- dailyCapacity
- currentCapacity
- currentQueueLength
- averageProcessingTime
- status
  - OPEN
  - CLOSED
  - BUSY
  - FULL
- staffCount
- contactPhone
- createdAt
- updatedAt

PROCUREMENT_SCHEDULE:

- center
- crop
- date
- startTime
- endTime
- availableSlots
- bookedSlots
- status

TOKEN:

- tokenNumber
- farmer
- center
- crop
- quantity
- scheduledDate
- scheduledTime
- queuePosition
- estimatedWaitMinutes
- status
  - BOOKED
  - WAITING
  - CALLED
  - IN_VERIFICATION
  - IN_PROCUREMENT
  - COMPLETED
  - CANCELLED
  - NO_SHOW
- createdAt
- updatedAt

PROCUREMENT:

- token
- farmer
- center
- crop
- submittedQuantity
- acceptedQuantity
- pricePerUnit
- totalAmount
- verificationStatus
- procurementStatus
- rejectionReason
- verifiedBy
- procurementDate
- completedAt

PAYMENT:

- procurement
- farmer
- amount
- paymentMethod
- transactionId
- status
  - PENDING
  - PROCESSING
  - PAID
  - FAILED
- expectedPaymentDate
- paidAt
- remarks

NOTIFICATION:

- user
- title
- message
- type
- isRead
- channel
- createdAt

==================================================
7. FARMER EXPERIENCE
==================================================

Create a polished farmer dashboard.

After login, the farmer should see:

Header:
- KisanSetu logo/name
- language selector
- notifications
- profile
- logout

Dashboard cards:

"Today's Procurement"
"Active Token"
"Queue Position"
"Payment Pending"

Main sections:

A. Smart Recommendation

Display a large recommendation card:

GO
WAIT
AVOID

Example:

GO
Recommended centre:
Navanagar Procurement Centre

Estimated waiting time:
18 minutes

Queue:
12 farmers

Reason:
Low queue and centre currently accepting your crop.

The recommendation should be calculated from centre status, queue length, capacity, and estimated wait time.

Use clear visual hierarchy.

B. Nearby Procurement Centres

Display centre cards:

Centre name
Distance
Open/Closed
Crop accepted
Queue
Estimated waiting time
Available capacity

Buttons:
"View Details"
"Book Token"

C. Active Token

If farmer has a token:

Token:
KSP-104

Centre:
Navanagar Procurement Centre

Crop:
Paddy

Queue position:
7

Estimated wait:
32 min

Status:
WAITING

Include a progress indicator.

D. Procurement Tracking

Show:

Verification
↓
Procurement
↓
Quality/Quantity
↓
Payment Processing
↓
Payment Completed

Use a timeline component.

E. Recent Activity

Show previous procurement and payment records.

==================================================
8. TOKEN BOOKING
==================================================

Create a complete token booking flow.

Step 1:
Select crop.

Step 2:
Select nearby procurement centre.

Step 3:
Show centre details:
- status
- current queue
- expected wait
- capacity
- accepted crops
- schedule

Step 4:
Select date/time slot.

Step 5:
Enter expected quantity.

Step 6:
Show booking summary.

Step 7:
Confirm.

Backend creates token.

Generate a human-readable token number such as:

KS-2026-00124

Return:
- token number
- queue position
- estimated wait
- centre
- crop
- scheduled date/time

Show success screen.

==================================================
9. LIVE QUEUE
==================================================

Implement live queue tracking.

Use Socket.IO.

When staff changes queue status:

- Farmer dashboard should update automatically
- Queue position should update
- Estimated wait should update
- Centre queue count should update

Create socket rooms per procurement centre.

Example:

center:123

Events:

queueUpdated
tokenCalled
centerStatusUpdated
procurementUpdated
paymentUpdated
notificationCreated

If Socket.IO isn't available, gracefully fall back to polling/refetch.

==================================================
10. PROCUREMENT CENTRE STAFF DASHBOARD
==================================================

Create a separate dashboard for CENTRE_STAFF.

Dashboard:

Today's statistics:

- Total tokens
- Waiting
- In verification
- In procurement
- Completed
- Total quantity procured
- Total amount

Queue management:

Display all tokens for the centre.

Columns:

Token
Farmer
Crop
Quantity
Queue position
Status
Scheduled time
Actions

Actions:

Call Next
Start Verification
Approve Verification
Start Procurement
Complete Procurement
Mark No Show
Cancel

Calling the next token should update the queue.

==================================================
11. FARMER VERIFICATION
==================================================

Staff should be able to open a farmer/token record.

Show:

Farmer name
Phone
Village
Crop
Expected quantity
Token
Schedule

Allow staff to enter:

Accepted quantity
Quality remarks
Verification result

Buttons:

Approve
Reject

If rejected:
require rejection reason.

==================================================
12. PROCUREMENT COMPLETION
==================================================

After verification:

Staff enters:

Accepted quantity
Price per kg/unit

Automatically calculate:

totalAmount = acceptedQuantity × pricePerUnit

Show calculation clearly.

Example:

Accepted Quantity
850 kg

Price
₹2,400 / quintal

Total
₹20,400

Then create procurement record and payment record.

==================================================
13. PAYMENT TRACKING
==================================================

Payment should NOT need a real payment gateway for the MVP.

Create a simulated payment workflow.

Payment states:

PENDING
PROCESSING
PAID
FAILED

Admin/staff can update payment status.

Farmer sees:

Procurement amount
Payment status
Expected payment date
Transaction ID

Example:

₹20,400
Payment Processing

Expected by:
12 September 2026

Transaction ID:
KS-PAY-982341

Allow demo payment status updates from admin.

==================================================
14. ADMIN DASHBOARD
==================================================

Create an ADMIN dashboard.

Show:

Total farmers
Total procurement centres
Today's tokens
Active queues
Total procurement quantity
Total procurement value
Pending payments

Charts:

- Tokens per day
- Procurement by crop
- Payment status
- Centre utilization
- Average waiting time

Use Recharts.

Admin can:

Manage farmers
Manage centres
Manage crops
Manage procurement schedules
View tokens
View procurements
View payments
View notifications

==================================================
15. PROCUREMENT CENTRE MANAGEMENT
==================================================

Admin should be able to:

Create centre
Edit centre
Delete/deactivate centre

Fields:

Name
Code
Address
Village
District
State
Latitude
Longitude
Opening time
Closing time
Daily capacity
Accepted crops
Contact number

Centre status can be:

OPEN
CLOSED
BUSY
FULL

==================================================
16. PROCUREMENT SCHEDULE MANAGEMENT
==================================================

Admin can create schedules.

Fields:

Centre
Crop
Date
Start time
End time
Available slots

Farmers should only be able to book available schedules.

Show schedules in a calendar/list format.

==================================================
17. SMART GO / WAIT / AVOID ENGINE
==================================================

Implement this as a backend service.

For MVP, DO NOT pretend that a real ML model exists.

Use a transparent scoring/rule-based recommendation engine.

Inputs:

- Centre status
- Queue length
- Daily capacity
- Current utilization
- Average processing time
- Available slots
- Farmer's selected crop
- Scheduled time

Calculate:

estimatedWaitMinutes =
queueLength × averageProcessingTime

Then recommendation:

GO:
- centre open
- low/moderate queue
- available capacity
- crop accepted

WAIT:
- centre open
- high queue
- but capacity available

AVOID:
- centre closed
- full
- crop not accepted
- no available slot

Return:

{
  recommendation: "GO",
  estimatedWaitMinutes: 18,
  score: 87,
  reasons: [
    "Centre is currently open",
    "Queue is below average",
    "Your crop is accepted"
  ]
}

Create the architecture so a real Python/scikit-learn prediction service can replace this later.

IMPORTANT:
The UI should call the backend recommendation endpoint rather than calculating everything directly in React.

==================================================
18. NOTIFICATIONS
==================================================

Create notification infrastructure.

Types:

TOKEN_BOOKED
QUEUE_UPDATE
TOKEN_CALLED
CENTRE_STATUS_CHANGED
PROCUREMENT_COMPLETED
PAYMENT_PROCESSING
PAYMENT_COMPLETED
SCHEDULE_CHANGED

In the MVP:

- In-app notifications must work
- Socket.IO should push notifications in real time
- Create a mock SMS service
- Create a Twilio service abstraction for future integration

Do not require Twilio credentials.

Create:

notificationService.ts
smsService.ts
twilioService.ts

The Twilio service should only activate when credentials are configured.

==================================================
19. MULTILINGUAL SUPPORT
==================================================

The product is intended for farmers and should be multilingual.

Implement i18n architecture.

Initially support:

English
Hindi
Kannada

At minimum, translate:

Navigation
Dashboard
Buttons
Token labels
Queue labels
Centre status
Payment status
Important farmer-facing messages

Store language preference in user profile/local storage.

Make it easy to add more languages later.

==================================================
20. LOW-BANDWIDTH / MOBILE-FIRST DESIGN
==================================================

This is extremely important.

Farmers may have:

- Slow internet
- Small screens
- Older Android phones
- Limited digital literacy

Design accordingly.

Requirements:

- Mobile-first
- Large buttons
- High contrast
- Simple language
- Minimal unnecessary animations
- Avoid huge images
- Avoid excessive API calls
- Loading states
- Offline-friendly cached data where practical
- Friendly error states

The farmer dashboard should be usable on a mobile screen.

==================================================
21. UI / DESIGN
==================================================

Create a modern Indian agri-tech/government-tech visual identity.

Do NOT make it look like a generic SaaS dashboard.

Design characteristics:

- Clean
- Trustworthy
- Accessible
- Professional
- Agriculture-inspired
- Modern
- Minimal

Suggested palette:

Primary:
deep green

Secondary:
warm agricultural yellow/orange

Background:
off-white/light neutral

Use green for positive states.

Use yellow/orange for warnings.

Use red only for critical/error states.

Use cards with subtle borders/shadows.

Typography should be highly readable.

Use Lucide icons.

Avoid excessive gradients.

Avoid overly rounded "startup landing page" aesthetics.

==================================================
22. PUBLIC LANDING PAGE
==================================================

Create:

/

Landing page with:

Hero:

KisanSetu

"Smart Procurement. Less Waiting. More Transparency."

Description:
A digital platform connecting farmers with procurement centres through real-time schedules, digital tokens, queue tracking and transparent payment status.

Buttons:

"Get Started"
"View Procurement Centres"

Sections:

How KisanSetu Works

1. Find a Centre
2. Book a Token
3. Track Your Queue
4. Complete Procurement
5. Track Payment

Features:

Real-time Centre Status
Digital Tokens
Live Queue Tracking
Procurement Tracking
Payment Transparency
Smart GO / WAIT / AVOID

Impact section:

Reduce waiting
Reduce unnecessary travel
Improve transparency
Improve centre coordination

Include a simple footer.

==================================================
23. PUBLIC CENTRE DISCOVERY
==================================================

Create:

/centres

Show procurement centres.

Filters:

Crop
District
Status
Distance

Each card:

Centre name
Location
Open/Closed
Queue
Wait time
Accepted crops

CTA:

View Centre

==================================================
24. CENTRE DETAILS
==================================================

Create:

/centres/:id

Show:

Centre name
Address
Status
Today's schedule
Accepted crops
Current queue
Estimated waiting time
Capacity
Contact information

CTA:

Book Token

If user isn't authenticated:
redirect to login.

==================================================
25. ROUTING
==================================================

Use React Router.

Routes:

/
 /login
 /verify-otp
 /centres
 /centres/:id

/farmer
/farmer/dashboard
/farmer/book-token
/farmer/tokens
/farmer/tokens/:id
/farmer/procurement
/farmer/payments
/farmer/notifications
/farmer/profile

/staff
/staff/dashboard
/staff/queue
/staff/tokens/:id
/staff/procurement
/staff/payments

/admin
/admin/dashboard
/admin/farmers
/admin/centres
/admin/crops
/admin/schedules
/admin/tokens
/admin/procurement
/admin/payments
/admin/notifications

Implement protected routes based on roles.

==================================================
26. API STRUCTURE
==================================================

Use REST APIs.

Auth:

POST /api/auth/send-otp
POST /api/auth/verify-otp
POST /api/auth/demo-login
GET /api/auth/me

Farmers:

GET /api/farmers/profile
PUT /api/farmers/profile

Centres:

GET /api/centres
GET /api/centres/:id
POST /api/centres
PUT /api/centres/:id
DELETE /api/centres/:id

Schedules:

GET /api/schedules
POST /api/schedules
PUT /api/schedules/:id
DELETE /api/schedules/:id

Tokens:

POST /api/tokens
GET /api/tokens/my
GET /api/tokens/:id
PUT /api/tokens/:id/cancel

Staff queue:

GET /api/staff/queue
PATCH /api/staff/tokens/:id/status
POST /api/staff/tokens/:id/call

Procurement:

GET /api/procurements
GET /api/procurements/:id
POST /api/procurements
PATCH /api/procurements/:id

Payments:

GET /api/payments
GET

# NewsWave
### AI-Assisted, Location-Aware & Community-Driven News Platform

## 1. Project Overview

NewsWave is a web-based news platform designed to make news publishing, reading, discovering, and sharing more accessible and interactive.

The platform focuses on location-based news delivery, community reporting, AI-assisted news understanding, custom Nepali-English Optical Character Recognition (OCR), and multilingual news narration.

It aims to connect readers, reporters, and local communities through a unified digital news platform.

## 2. Main Features

### 2.1 News Management
- News publishing and management.
- News categories and organization.
- Advanced news search and filtering.
- News scheduling and management.

### 2.2 User Verification and Monetization
- Reporter and news organization verification.
- Verified account badges.
- Monetization opportunities for eligible accounts.
- Sponsored posts and promoted news.

### 2.3 Location-Based News
- Province, district, municipality, and local-area-based news.
- Location-based news filtering.
- Local news discovery.
- Place Explorer and Ranking.
- Map-based news exploration.

### 2.4 Community News Reporting
- Live community news reporting.
- Citizen news submissions.
- Local news and emergency alerts.
- Community participation and reporting.

### 2.5 News Interaction and Discussion
- Like and comment on news.
- Reply to comments.
- Share news.
- Save news.
- Follow users and reporters.

### 2.6 News Presenter (TTS)
- Nepali and English news narration.
- Audio playback controls.
- Play, pause, resume, and stop.
- Speech speed control.

### 2.7 AI News Explanation
- Explain complex news in simple language.
- Generate easy-to-understand news explanations.

### 2.8 Suspicious Content Detection
- Identify potentially suspicious news content.
- Flag suspicious content for administrative review.
- Assist content moderation.

### 2.9 Custom Nepali-English OCR
- Newspaper image upload.
- Custom Text Detection model.
- Custom Text Recognition model.
- Nepali and English text extraction.
- Convert newspaper images into editable digital text.

### 2.10 Payment and Promotion
- News promotion requests.
- Sponsored posts.
- Payment gateway integration.
- Promotion approval and management.

### 2.11 Administration
- Admin dashboard.
- User and news management.
- Verification management.
- Content moderation.
- Alert and notification management.
- Platform monitoring and analytics.

## 3. Technology Stack

### Frontend
- React.js
- TypeScript
- Vite
- Tailwind CSS

### Backend
- Node.js
- Express.js
- TypeScript

### Database
- PostgreSQL
- Prisma ORM

### AI and Machine Learning
- Python
- PyTorch
- OpenCV

### Communication
- REST API

## 4. Project Structure

```text
NewsWave/
│
├── frontend/
│   ├── public/
│   └── src/
│       ├── assets/
│       ├── components/
│       ├── layouts/
│       ├── pages/
│       ├── hooks/
│       ├── services/
│       ├── contexts/
│       ├── routes/
│       ├── types/
│       └── utils/
│
├── backend/
│   ├── src/
│   │   ├── config/
│   │   ├── controllers/
│   │   ├── services/
│   │   ├── routes/
│   │   ├── middleware/
│   │   ├── validators/
│   │   ├── utils/
│   │   └── types/
│   ├── prisma/
│   │   └── migrations/
│   └── uploads/
│
├── ai/
│   ├── data/
│   │   ├── raw/
│   │   ├── processed/
│   │   └── annotations/
│   ├── models/
│   │   ├── ocr/
│   │   │   ├── detection/
│   │   │   └── recognition/
│   │   ├── news_explanation/
│   │   └── suspicious_detection/
│   ├── training/
│   ├── evaluation/
│   ├── inference/
│   ├── api/
│   └── utils/
│
├── docs/
│   ├── proposal/
│   ├── reports/
│   ├── logbook/
│   └── diagrams/
│       ├── erd/
│       ├── wbs/
│       └── gantt/
│
├── README.md
├── .env.example
└── .gitignore
```

## 5. System Architecture

NewsWave consists of three major development components:

1. **Frontend:** Provides the user interface and communicates with the backend through REST APIs.
2. **Backend:** Handles application logic, API requests, authentication, news management, and database operations.
3. **AI/OCR:** Handles custom OCR processing and AI-based news features using Python-based machine learning components.

PostgreSQL is used as the main database, with Prisma ORM for database management.

## 6. Installation and Setup

### Prerequisites

Install the following software before running the project:

- Node.js and npm
- Python
- PostgreSQL
- Git
- Visual Studio Code (recommended)

### Clone the Repository

```bash
git clone <repository-url>
cd NewsWave
```

### Frontend Setup

```bash
cd frontend
npm install
npm run dev
```

### Backend Setup

```bash
cd backend
npm install
```

Configure the environment variables and PostgreSQL database before starting the backend.

```bash
npx prisma generate
npx prisma migrate dev
npm run dev
```

### AI/OCR Setup

```bash
cd ai
python -m venv venv
source venv/bin/activate
pip install -r requirements.txt
```

Note: AI/OCR setup and model execution instructions will be updated as development progresses.

## 7. Environment Configuration

Create a `.env` file based on `.env.example`.

Configure the required environment variables, including:

- Database connection URL.
- Backend port.
- Frontend API URL.
- Authentication secrets.
- AI/OCR service configuration.
- Payment gateway configuration.

Never commit real secrets or credentials to the repository.

## 8. Future Development

- AI-based Automatic News Title Generation.
- Additional intelligent news recommendation features.
- Further platform improvements and enhancements.

## 9. Project Goals

- Make local news more accessible.
- Support community-driven news reporting.
- Improve understanding of complex news.
- Develop custom Nepali-English OCR technology.
- Provide multilingual news narration.
- Build an interactive and location-aware news ecosystem.

## 10. Project Status

NewsWave is being developed as a Final Year Project (FYP).

Development, AI/OCR model training, testing, and integration will be carried out progressively.

---

**Project Name:** NewsWave  
**Project Type:** Final Year Project (FYP)  
**Platform:** Web-Based Application

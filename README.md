MAMU – Mobile Assistant for Members of University

A Unified Student-Centric Campus Application

MAMU (Mobile Assistant for Members of University) is a mobile application designed to improve the everyday university experience by bringing essential student services together on a single platform.

The application provides a centralized environment where students can report campus infrastructure issues, exchange skills with fellow students, prepare for placements, and discover academic and career opportunities.

⸻

🚀 Key Features

MAMU consists of four major modules:

1. CampusFix – Campus Issue Reporting

A dedicated platform that allows students to report problems related to campus infrastructure and facilities.

Features:

* Submit campus-related complaints and issues.
* Categorize issues based on their type.
* View reported campus issues.
* Track issue resolution status.
* Support community engagement through upvotes.

2. SkillSwap – Peer-to-Peer Skill Exchange

A collaborative learning platform that connects students based on the skills they can teach and the skills they want to learn.

Features:

* Create and manage student skill profiles.
* Showcase skills available for teaching.
* Identify skills students want to learn.
* Discover other students with complementary skills.
* Initiate skill exchange requests.

3. CareerMate – Career and Placement Preparation

A career preparation module designed to help students improve their technical knowledge and placement readiness.

Features:

* Technical interview preparation.
* Practice questions across different subjects.
* Placement preparation resources.
* Resume improvement guidance.
* Curated career and interview knowledge.

Note: The current implementation uses a curated campus knowledge base. Live AI integration is not enabled.

4. Opportunities – Discover Opportunities

A centralized platform for discovering opportunities that support students’ academic and professional development.

Features:

* Discover internship opportunities.
* Explore hackathons and competitions.
* Find workshops and learning programs.
* View eligibility criteria and deadlines.
* Access application links and opportunity details.

⸻

🛠️ Technology Stack

Category	Technologies
Mobile Development	React Native
Framework	Expo
Programming Language	TypeScript
Navigation	Expo Router
Backend Services	Firebase
Authentication	Firebase Authentication
Database	Cloud Firestore
Local Storage	AsyncStorage
UI Components	React Native Components
Version Control	Git & GitHub

⸻

📂 Project Structure

MAMU/
│
├── assets/
│   └── images/
│
├── scripts/
│
├── src/
│   │
│   ├── app/
│   │   ├── (tabs)/
│   │   │   ├── index.tsx
│   │   │   ├── campusfix.tsx
│   │   │   ├── skillswap.tsx
│   │   │   ├── careermate.tsx
│   │   │   └── opportunities.tsx
│   │   │
│   │   ├── index.tsx
│   │   ├── login.tsx
│   │   ├── register.tsx
│   │   ├── dashboard.tsx
│   │   ├── explore.tsx
│   │   └── profile.tsx
│   │
│   ├── components/
│   │
│   ├── constants/
│   │
│   ├── context/
│   │   └── AuthContext.tsx
│   │
│   ├── hooks/
│   │
│   ├── services/
│   │   ├── firebase.ts
│   │   ├── authService.ts
│   │   ├── campusFixService.ts
│   │   ├── skillSwapService.ts
│   │   ├── careerMateService.ts
│   │   ├── opportunitiesService.ts
│   │   └── seedService.ts
│   │
│   ├── types/
│   │
│   └── global.css
│
├── app.json
├── package.json
├── package-lock.json
├── tsconfig.json
└── README.md

⸻

⚙️ Installation and Setup

Follow these steps to run MAMU locally.

Prerequisites

Ensure that the following are installed:

* Node.js
* npm
* Git
* VS Code
* Expo Go (for testing on a physical mobile device)

Step 1: Clone the Repository

git clone https://github.com/YOUR_USERNAME/MAMU.git

Step 2: Navigate to the Project Directory

cd MAMU

If your repository contains the application inside an additional mamu directory, navigate into that directory before continuing.

Step 3: Install Dependencies

npm install

Step 4: Configure Firebase

MAMU uses Firebase Authentication and Cloud Firestore.

1. Create a Firebase project through the Firebase Console.
2. Enable Email/Password authentication.
3. Create a Cloud Firestore database.
4. Configure the Firebase application credentials in the project’s Firebase service configuration.
5. Ensure the Firestore security rules are configured appropriately.

Do not commit private credentials or sensitive configuration files to GitHub.

Step 5: Start the Application

npx expo start

To run on different platforms:

Android:

npx expo start --android

iOS:

npx expo start --ios

Web:

npx expo start --web

For physical-device testing, scan the Expo QR code using Expo Go, provided the project’s dependencies and Expo SDK version are supported by the installed Expo Go version.

⸻

🔥 Firebase Integration

Firebase provides the application’s backend services.

The current implementation uses:

* Firebase Authentication for student registration and login.
* Cloud Firestore for storing student profiles and application data.
* Firestore services for campus issues, skill exchange requests and opportunities.

⸻

🎯 Project Objectives

* Simplify access to essential university services.
* Encourage peer-to-peer learning and collaboration.
* Improve campus issue reporting and transparency.
* Support student career development and placement preparation.
* Centralize academic and professional opportunities.
* Build a unified and accessible student experience.

⸻

🔮 Future Enhancements

* Administrative dashboard for managing campus complaints.
* Real-time notifications and updates.
* Enhanced student-to-student communication.
* AI-powered career assistance and personalized placement preparation.
* Advanced opportunity recommendations.
* Improved analytics and reporting.
* Additional campus-specific integrations.

⸻

👨‍💻 Project Information

Project Name: MAMU – Mobile Assistant for Members of University

Project Type: Academic Engineering Project

Domain: Mobile Application Development

Development Team: MAMU Project Team

⸻

📄 License

This project is intended for academic and educational purposes.

Refer to the repository’s LICENSE file for licensing terms.
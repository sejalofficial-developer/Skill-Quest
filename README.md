# 🎓 Skill-Quest – MERN Stack Learning Platform

Skill-Quest is a web-based learning platform built using the MERN stack. It provides users with a simple interface to explore courses, track course progress, and test their knowledge through quizzes.

## ✨ Features

- User Registration and Login
- Secure Authentication using JWT
- Password Hashing with bcrypt
- Protected Routes
- Student Dashboard
- Course Listing
- Course Progress Display
- Interactive Quiz Section
- React-based User Interface

## 🛠️ Tech Stack

**Frontend**
- React.js
- JavaScript
- React Router DOM
- Axios
- CSS

**Backend**
- Node.js
- Express.js
- MongoDB
- Mongoose
- JWT Authentication
- bcryptjs

**Tools**
- VS Code
- Git
- GitHub
- Postman

## 📚 Available Courses

The platform currently includes:

- HTML
- CSS
- JavaScript
- React

## 🧠 Quiz Section

Users can test their basic web development knowledge through multiple-choice questions.

## 📁 Project Structure

```text
SKILL_QUEST/
├── backend/
│   ├── config/
│   ├── controllers/
│   ├── middleware/
│   ├── models/
│   ├── routes/
│   ├── server.js
│   └── package.json
│
├── front_end/
│   ├── src/
│   │   ├── components/
│   │   ├── data/
│   │   ├── pages/
│   │   ├── App.jsx
│   │   └── main.jsx
│   └── package.json
│
├── .gitignore
└── README.md
```

## ⚙️ Installation and Setup

### 1. Clone the Repository

```bash
git clone https://github.com/sejalofficial-developer/Skill-Quest.git
cd Skill-Quest
```

### 2. Backend Setup

```bash
cd backend
npm install
```

Create a `.env` file inside the backend folder:

```env
MONGO_URI=your_mongodb_connection_string
JWT_SECRET=your_secret_key
PORT=5000
CLIENT_ORIGIN=http://localhost:5173
```

Start the backend:

```bash
npm run dev
```

### 3. Frontend Setup

Open another terminal:

```bash
cd front_end
npm install
```

Create a `.env` file inside the frontend folder:

```env
VITE_API_URL=http://localhost:5000/api
```

Start the frontend:

```bash
npm run dev
```

## 👩‍💻 Author

**Sejal Suresh Yadav**

- GitHub: [sejalofficial-developer](https://github.com/sejalofficial-developer)
- LinkedIn: [Sejal Yadav](https://www.linkedin.com/in/sejal-yadav-developer/)

---

⭐ If you find this project interesting, feel free to explore the repository!

## Project Screenshots

### Dashboard
![Dashboard](screenshots/Dashboard.png)

### Signup Page
![Signup Page](screenshots/Signup-page.png)

### Coding Challenges
![Challenges](screenshots/Challenges.png)

### Code Editor
![Code Editor](screenshots/Code-Editor.png)

### Analytics Dashboard
![Analytics](screenshots/Analytics.png)

### MCQ Quiz
![MCQ Quiz](screenshots/Mcq-page.png)


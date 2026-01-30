# Digital Complaint Box

## 📋 Problem Statement
Traditional complaint systems in educational institutions face several challenges:
- **Physical complaint boxes** are often ignored or inaccessible
- **No tracking mechanism** - students don't know if their complaint was received or resolved
- **Lack of transparency** in the resolution process
- **Delayed responses** due to manual handling
- **Lost complaints** when paper forms get misplaced
- **No categorization** making it hard to prioritize issues

## ✨ Solution
A web-based Digital Complaint Box that:
- **Simplifies complaint submission** - Submit from anywhere, anytime
- **Provides instant confirmation** - Know your complaint was received
- **Enables real-time tracking** - See status updates (Pending → Resolved)
- **Categorizes complaints** - Infrastructure, Hostel, Academic, Other
- **Centralizes all complaints** - Nothing gets lost
- **Improves accountability** - Clear audit trail of all complaints

## 🛠️ Google Technologies Used
- **Google Firebase Firestore** - NoSQL cloud database for storing and managing complaints in real-time
- **Firebase Hosting** (optional) - Fast, secure static web hosting

## 🔄 How It Works

1. **Student submits complaint** with:
   - Name and Department
   - Category (Infrastructure, Hostel, Academic, Other)
   - Detailed description

2. **Complaint stored in Firestore** with default status: `pending`

3. **Admin/Management reviews complaints** and updates status to:
   - 🟡 `pending` - Under review
   - 🟢 `resolved` - Issue fixed

4. **Students track their complaints** - All submissions visible with real-time status updates

## 📁 Project Structure
```
complaint-box/
├── index.html      # Main structure & complaint form
├── style.css       # Minimal, clean styling
├── script.js       # Firestore operations
├── firebase.js     # Firebase configuration
└── README.md       # This file
```

## 🚀 How to Run Locally

### Prerequisites
- Modern web browser
- Firebase account (free)

### Setup Steps

1. **Get the project**
   ```bash
   git clone <repository-url>
   cd complaint-box
   ```

2. **Set up Firebase**
   - Go to [Firebase Console](https://console.firebase.google.com/)
   - Create new project (or use existing)
   - Enable **Firestore Database**
     - Start in test mode for development
   - Get Firebase config:
     - Project Settings → General → Your apps → Web
     - Copy the config object

3. **Configure Firebase**
   - Open `firebase.js`
   - Replace placeholders with your actual config:
   ```javascript
   const firebaseConfig = {
       apiKey: "your-api-key",
       authDomain: "your-project.firebaseapp.com",
       projectId: "your-project-id",
       storageBucket: "your-project.appspot.com",
       messagingSenderId: "123456789",
       appId: "your-app-id"
   };
   ```

4. **Set Firestore Rules** (Development only)
   In Firebase Console → Firestore → Rules:
   ```
   rules_version = '2';
   service cloud.firestore {
     match /databases/{database}/documents {
       match /{document=**} {
         allow read, write: if true;
       }
     }
   }
   ```
   ⚠️ **Warning**: Change to secure rules before production

5. **Run the application**
   - Open `index.html` directly in browser, OR
   - Use a local server:
     ```bash
     # Python
     python -m http.server 8000
     
     # Node.js
     npx http-server
     ```
   - Navigate to `http://localhost:8000`

6. **Test it**
   - Submit a complaint
   - See it appear in the list below
   - Change status using dropdown (simulates admin)
   - Status updates instantly

## 📊 Data Model

Each complaint in Firestore:
```javascript
{
  studentName: "Jane Doe",
  department: "Computer Science",
  category: "Infrastructure | Hostel | Academic | Other",
  description: "Detailed complaint description",
  status: "pending | resolved",
  createdAt: "2026-01-04T10:30:00Z"
}
```

## 🎨 Features
- ✅ Simple, intuitive interface
- ✅ Mobile-responsive design
- ✅ Real-time updates
- ✅ Color-coded status badges:
  - 🟡 Yellow = Pending
  - 🟢 Green = Resolved
- ✅ Complaint categorization
- ✅ No login required (hackathon demo)
- ✅ Instant feedback on submission

## 🔐 Security Notes
This is a **hackathon prototype**. For production:
- Add Firebase Authentication
- Implement role-based access (student can only see their own, admin sees all)
- Secure Firestore rules
- Add input validation
- Implement rate limiting
- Add email notifications

## 📈 Future Enhancements
- Anonymous complaint option
- Complaint priority levels (Low, Medium, High, Critical)
- Email notifications on status change
- Image/file attachments
- Admin dashboard with analytics
- Response comments from admin
- Search and filter complaints
- Export to PDF/Excel

## 🤝 Use Cases
- Campus infrastructure issues
- Hostel complaints
- Academic grievances
- Library feedback
- Canteen quality issues
- Transport problems
- Safety concerns

## 📄 License
MIT License - Free for educational use

## 👨‍💻 Built With
- HTML5
- CSS3
- Vanilla JavaScript
- Firebase Firestore v10.7.1

---

**Hackathon-ready** 🚀 | **Simple & Effective** ⚡

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');

const DB_PATH = path.join(__dirname, 'data', 'db.json');
let useMongoDB = false;

// Seed Data definition
const defaultSeed = {
  users: [
    {
      id: "u1",
      name: "Sanjay Kumar",
      email: "sanjay@campus.edu",
      password: "$2a$10$yFEE8Q7R6.iO0M.v2wNf6uj8DphwS72B3ZgY06M54V5fD.tS4jT2q", // bcrypt for "password123"
      role: "Student",
      department: "Computer Science",
      year: "3rd Year",
      skills: ["React", "TypeScript", "Node.js"],
      certificates: ["Smart India Hackathon 2025 Participant", "AWS Certified Developer"],
      attendance: 87,
      completedAssignments: 14,
      totalAssignments: 16
    },
    {
      id: "u2",
      name: "Dr. Aruna Devi",
      email: "aruna@campus.edu",
      password: "$2a$10$yFEE8Q7R6.iO0M.v2wNf6uj8DphwS72B3ZgY06M54V5fD.tS4jT2q",
      role: "Faculty",
      department: "Information Technology",
      skills: ["Machine Learning", "Python", "Data Science"]
    },
    {
      id: "u3",
      name: "Rohan Das",
      email: "rohan@campus.edu",
      password: "$2a$10$yFEE8Q7R6.iO0M.v2wNf6uj8DphwS72B3ZgY06M54V5fD.tS4jT2q",
      role: "Club Coordinator",
      department: "Electronics",
      clubName: "IoT & Robotics Club",
      skills: ["Embedded Systems", "Arduino", "C++"]
    },
    {
      id: "u4",
      name: "Admin Office",
      email: "admin@campus.edu",
      password: "$2a$10$yFEE8Q7R6.iO0M.v2wNf6uj8DphwS72B3ZgY06M54V5fD.tS4jT2q",
      role: "Admin",
      department: "Administration"
    }
  ],
  opportunities: [
    {
      id: "op1",
      title: "Summer Software Engineering Intern",
      type: "Internship",
      company: "Google India",
      department: "Computer Science / IT",
      yearRequirement: "3rd & 4th Year",
      description: "Looking for software engineering interns familiar with algorithms and web technologies.",
      link: "https://careers.google.com",
      postedBy: "u4",
      createdAt: new Date().toISOString()
    },
    {
      id: "op2",
      title: "Smart India Hackathon 2026",
      type: "Hackathon",
      company: "AICTE / Govt. of India",
      department: "All Departments",
      yearRequirement: "All Years",
      description: "A nationwide initiative to provide students a platform to solve pressing problems of our daily lives.",
      link: "https://sih.gov.in",
      postedBy: "u4",
      createdAt: new Date().toISOString()
    },
    {
      id: "op3",
      title: "Research Assistant - NLP",
      type: "Research opportunity",
      company: "AI Research Lab, Campus",
      department: "Computer Science",
      yearRequirement: "2nd, 3rd & 4th Year",
      description: "Work with Dr. Aruna on cutting edge Large Language Model fine-tuning projects.",
      link: "",
      postedBy: "u2",
      createdAt: new Date().toISOString()
    }
  ],
  teams: [
    {
      id: "t1",
      title: "Looking for UI/UX & React Dev for Hackathon",
      creatorId: "u1",
      creatorName: "Sanjay Kumar",
      projectDescription: "Building a Smart Campus platform for students to navigate, collaborate and manage tasks.",
      skillsNeeded: ["React", "Tailwind CSS", "Figma"],
      members: ["u1"],
      status: "Open",
      createdAt: new Date().toISOString()
    }
  ],
  clubs: [
    {
      id: "c1",
      name: "IoT & Robotics Club",
      coordinatorId: "u3",
      description: "Explore the world of connected devices, microcontrollers, and autonomous robots.",
      members: ["u1", "u3"],
      events: [
        {
          id: "ev1",
          title: "Robo-Soccer Championship 2026",
          description: "Build your autonomous soccer bot and compete!",
          date: "2026-08-15",
          time: "10:00 AM",
          venue: "Main Auditorium",
          attendees: ["u1"]
        }
      ]
    },
    {
      id: "c2",
      name: "Coding Club",
      coordinatorId: "u2",
      description: "Improve algorithmic thinking, participate in competitive programming, and build projects.",
      members: ["u1", "u2"],
      events: [
        {
          id: "ev2",
          title: "CodeSprint Weekly Challenge",
          description: "A 3-hour competitive coding challenge with exciting prizes.",
          date: "2026-07-20",
          time: "02:00 PM",
          venue: "Lab 3",
          attendees: []
        }
      ]
    }
  ],
  projects: [
    {
      id: "pr1",
      title: "CampusHub - Virtual Community Platform",
      description: "A comprehensive solution for student collaboration, resource sharing, and navigation.",
      studentId: "u1",
      studentName: "Sanjay Kumar",
      category: "Full Stack Development",
      githubUrl: "https://github.com/example/campushub",
      liveUrl: "https://campushub.vercel.app",
      likes: ["u2", "u3"],
      comments: [
        {
          id: "cm1",
          userName: "Dr. Aruna Devi",
          text: "Excellent project concept! Make sure to deploy and test with real students.",
          createdAt: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    }
  ],
  resources: [
    {
      id: "r1",
      title: "Database Management Systems Lecture Notes",
      category: "Notes",
      department: "Computer Science",
      fileUrl: "#",
      fileName: "DBMS_Unit1_Notes.pdf",
      uploadedBy: "u1",
      uploaderName: "Sanjay Kumar",
      verified: true,
      verifiedBy: "Dr. Aruna Devi",
      createdAt: new Date().toISOString()
    },
    {
      id: "r2",
      title: "Design & Analysis of Algorithms Previous Year Question Paper",
      category: "Previous question papers",
      department: "Computer Science",
      fileUrl: "#",
      fileName: "DAA_EndSem_2025.pdf",
      uploadedBy: "u1",
      uploaderName: "Sanjay Kumar",
      verified: false,
      verifiedBy: "",
      createdAt: new Date().toISOString()
    }
  ],
  discussions: [
    {
      id: "d1",
      title: "How to prepare for Google STEP Internship?",
      category: "Placement",
      authorId: "u1",
      authorName: "Sanjay Kumar",
      content: "Hi everyone! I am a 2nd year student and want to apply for the Google STEP internship. Any guidance on DSA topics to cover?",
      replies: [
        {
          id: "rp1",
          authorName: "Dr. Aruna Devi",
          content: "Focus heavily on basic Data Structures: Arrays, Trees, Recursion, and basic Graph traversals (DFS/BFS). Solve standard problems on LeetCode.",
          createdAt: new Date().toISOString()
        }
      ],
      createdAt: new Date().toISOString()
    }
  ],
  achievements: [
    {
      id: "ac1",
      title: "Smart India Hackathon 1st Prize Winners",
      studentName: "Team HackBusters (Sanjay & Co.)",
      description: "Won the first prize of ₹1,00,000 in the Smart Campus track at SIH 2025.",
      category: "Hackathon winners",
      date: "2025-12-18"
    },
    {
      id: "ac2",
      title: "Paper Publication on Edge AI",
      studentName: "Aditya Mohan",
      description: "Published a research paper on 'Resource-constrained Image Classification' in IEEE Access.",
      category: "Publications",
      date: "2026-04-10"
    }
  ],
  lostfound: [
    {
      id: "lf1",
      title: "Black HP Laptop Charger Lost",
      type: "Lost",
      location: "Central Library, 2nd Floor",
      date: "2026-07-12",
      photo: "",
      contactInfo: "9876543210",
      reportedBy: "u1",
      reportedByName: "Sanjay Kumar",
      resolved: false
    }
  ],
  notifications: [
    {
      id: "n1",
      userId: "u1",
      title: "Welcome to UniSphere!",
      message: "Explore GradePulse, UniMarket, BiteTrack queues, opportunities, and team finder.",
      read: false,
      createdAt: new Date().toISOString()
    }
  ],
  marketItems: [
    {
      id: "m1",
      title: "Data Structures & Algorithms in C++ (4th Edition)",
      category: "Textbook",
      price: 350,
      sellerId: "u1",
      sellerName: "Sanjay Kumar",
      sellerContact: "sanjay@campus.edu",
      condition: "Like New",
      description: "Hardcover textbook used for 2nd semester CS. No markings inside.",
      type: "Sale",
      createdAt: new Date().toISOString()
    },
    {
      id: "m2",
      title: "Arduino Starter Kit + Sensors & Breadboard",
      category: "Electronics",
      price: 650,
      sellerId: "u3",
      sellerName: "Rohan Das",
      sellerContact: "rohan@campus.edu",
      condition: "Good",
      description: "Complete microcontroller kit including UNO R3, Jumper wires, OLED screen, and servo motors.",
      type: "Sale",
      createdAt: new Date().toISOString()
    },
    {
      id: "m3",
      title: "React & TypeScript Mentoring for Linear Algebra Tutoring",
      category: "Skill Swap",
      price: 0,
      sellerId: "u1",
      sellerName: "Sanjay Kumar",
      sellerContact: "sanjay@campus.edu",
      condition: "Skill Exchange",
      description: "Offering 1-on-1 frontend dev mentorship in exchange for exam prep assistance in Linear Algebra.",
      type: "Swap",
      createdAt: new Date().toISOString()
    }
  ],
  gradePulse: [
    {
      id: "g1",
      userId: "u1",
      courseCode: "CS301",
      courseName: "Design & Analysis of Algorithms",
      credits: 4,
      targetGrade: "A",
      currentMarks: 84,
      attendancePercentage: 92,
      totalClasses: 36,
      attendedClasses: 33
    },
    {
      id: "g2",
      userId: "u1",
      courseCode: "CS302",
      courseName: "Database Management Systems",
      credits: 4,
      targetGrade: "A+",
      currentMarks: 91,
      attendancePercentage: 88,
      totalClasses: 32,
      attendedClasses: 28
    },
    {
      id: "g3",
      userId: "u1",
      courseCode: "CS303",
      courseName: "Web Technologies & Cloud",
      credits: 3,
      targetGrade: "A+",
      currentMarks: 95,
      attendancePercentage: 96,
      totalClasses: 28,
      attendedClasses: 27
    }
  ],
  cafeteriaQueues: [
    {
      id: "q1",
      cafeName: "Main Food Court - Counter 1 (South Indian & Tiffin)",
      queueLength: 6,
      avgWaitMinutes: 8,
      status: "Moderate",
      popularItems: ["Masala Dosa", "Filter Coffee", "Paneer Roll"]
    },
    {
      id: "q2",
      cafeName: "Tech Block Coffee Day & Juice Bar",
      queueLength: 2,
      avgWaitMinutes: 3,
      status: "Fast",
      popularItems: ["Cold Coffee", "Grilled Cheese Sandwich", "Fresh Watermelon Juice"]
    },
    {
      id: "q3",
      cafeName: "Library Annex Bakery & Cafe",
      queueLength: 12,
      avgWaitMinutes: 15,
      status: "Busy",
      popularItems: ["Chocolate Muffin", "Iced Latte", "Veg Patty"]
    }
  ],
  studyRooms: [
    {
      id: "sr1",
      title: "Library 3rd Floor Silent Zone",
      topic: "Quiet Focus & Reading",
      hostName: "Sanjay Kumar",
      hostId: "u1",
      maxMembers: 8,
      members: ["u1", "u2"],
      soundscape: "Library Rain",
      status: "Active",
      createdAt: new Date().toISOString()
    },
    {
      id: "sr2",
      title: "CS301 Algorithm Crunch Sprint",
      topic: "Graph Traversals & Dynamic Programming",
      hostName: "Dr. Aruna Devi",
      hostId: "u2",
      maxMembers: 6,
      members: ["u1", "u3"],
      soundscape: "Cyber Lofi",
      status: "Active",
      createdAt: new Date().toISOString()
    },
    {
      id: "sr3",
      title: "SIH Hackathon Brainstorming",
      topic: "Smart Campus Architecture & IoT",
      hostName: "Rohan Das",
      hostId: "u3",
      maxMembers: 10,
      members: ["u3"],
      soundscape: "Coffee Shop",
      status: "Active",
      createdAt: new Date().toISOString()
    }
  ],
  leaderboard: [
    {
      userId: "u1",
      name: "Sanjay Kumar",
      department: "Computer Science",
      xp: 1450,
      level: 7,
      title: "Campus Polymath",
      badges: ["Code Guru", "Resource Maven", "SIH Winner"],
      streakDays: 14
    },
    {
      userId: "u2",
      name: "Dr. Aruna Devi",
      department: "Information Technology",
      xp: 2800,
      level: 12,
      title: "Faculty Luminary",
      badges: ["Top Mentor", "Research Titan", "Gold Contributor"],
      streakDays: 28
    },
    {
      userId: "u3",
      name: "Rohan Das",
      department: "Electronics",
      xp: 1120,
      level: 5,
      title: "Robotics Vanguard",
      badges: ["Circuit Master", "Club Lead"],
      streakDays: 9
    }
  ],
  quests: [
    {
      id: "q1",
      title: "Library Deep Work",
      description: "Complete 1 Pomodoro session in Study Hub",
      xpReward: 100,
      category: "Academic",
      completedBy: ["u1"]
    },
    {
      id: "q2",
      title: "Knowledge Share",
      description: "Upload or verify a course notes PDF in Resources",
      xpReward: 150,
      category: "Community",
      completedBy: []
    },
    {
      id: "q3",
      title: "Campus Helper",
      description: "Answer a query or post on Discussion Forum",
      xpReward: 80,
      category: "Mentorship",
      completedBy: ["u1"]
    },
    {
      id: "q4",
      title: "Peer Collaboration",
      description: "Join a virtual study room or team post",
      xpReward: 120,
      category: "Collaboration",
      completedBy: []
    }
  ],
  eventPasses: [
    {
      id: "ep1",
      eventId: "ev1",
      clubId: "c1",
      userId: "u1",
      userName: "Sanjay Kumar",
      userEmail: "sanjay@campus.edu",
      eventTitle: "Robo-Soccer Championship 2026",
      date: "2026-08-15",
      time: "10:00 AM",
      venue: "Main Auditorium",
      seatNumber: "A-14",
      passCode: "UNIPASS-ROBO-9482",
      status: "VALID",
      checkedIn: false,
      createdAt: new Date().toISOString()
    }
  ]
};

// Initialize file database
function initFileDb() {
  const dir = path.dirname(DB_PATH);
  if (!fs.existsSync(dir)) {
    fs.mkdirSync(dir, { recursive: true });
  }
  if (!fs.existsSync(DB_PATH)) {
    fs.writeFileSync(DB_PATH, JSON.stringify(defaultSeed, null, 2));
    console.log("[DB] Local JSON database created and seeded successfully.");
  }
}

// Read database
function readData() {
  initFileDb();
  const raw = fs.readFileSync(DB_PATH, 'utf8');
  return JSON.parse(raw);
}

// Write database
function writeData(data) {
  fs.writeFileSync(DB_PATH, JSON.stringify(data, null, 2));
}

// Connect function
async function connect() {
  const mongoUri = process.env.MONGODB_URI;
  if (mongoUri) {
    try {
      await mongoose.connect(mongoUri);
      useMongoDB = true;
      console.log("[DB] Successfully connected to MongoDB.");
    } catch (err) {
      console.error("[DB] MongoDB connection failed. Falling back to local JSON database.", err.message);
      useMongoDB = false;
      initFileDb();
    }
  } else {
    console.log("[DB] No MONGODB_URI environment variable found. Using local JSON database fallback.");
    useMongoDB = false;
    initFileDb();
  }
}

// Database helper operations
const db = {
  connect,
  isMongoDB: () => useMongoDB,

  get: (collection) => {
    const data = readData();
    return data[collection] || [];
  },

  getById: (collection, id) => {
    const data = readData();
    const items = data[collection] || [];
    return items.find(item => item.id === id);
  },

  insert: (collection, item) => {
    const data = readData();
    if (!data[collection]) data[collection] = [];
    
    // Generate simple ID if not present
    if (!item.id) {
      item.id = collection.substring(0, 2) + Math.random().toString(36).substr(2, 9);
    }
    
    data[collection].push(item);
    writeData(data);
    return item;
  },

  update: (collection, id, updates) => {
    const data = readData();
    const items = data[collection] || [];
    const index = items.findIndex(item => item.id === id);
    if (index !== -1) {
      items[index] = { ...items[index], ...updates };
      data[collection] = items;
      writeData(data);
      return items[index];
    }
    return null;
  },

  delete: (collection, id) => {
    const data = readData();
    const items = data[collection] || [];
    const filtered = items.filter(item => item.id !== id);
    if (filtered.length !== items.length) {
      data[collection] = filtered;
      writeData(data);
      return true;
    }
    return false;
  },

  find: (collection, filterFn) => {
    const items = db.get(collection);
    return items.filter(filterFn);
  },

  findOne: (collection, filterFn) => {
    const items = db.get(collection);
    return items.find(filterFn);
  }
};

module.exports = db;

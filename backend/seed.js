const mongoose = require('mongoose');
const Expert = require('./models/Expert');
require('dotenv').config();

const generateSlots = () => {
  const slots = [];
  const times = ['09:00 AM', '10:00 AM', '11:00 AM', '12:00 PM', '02:00 PM', '03:00 PM', '04:00 PM', '05:00 PM'];

  for (let d = 0; d < 14; d++) {
    const date = new Date();
    date.setDate(date.getDate() + d + 1);
    const dateStr = date.toISOString().split('T')[0];
    times.forEach(time => {
      slots.push({ date: dateStr, time, isBooked: false });
    });
  }
  return slots;
};

const experts = [
  {
    name: 'Dr. Sarah Johnson',
    category: 'Technology',
    experience: 12,
    rating: 4.9,
    bio: 'Full-stack engineer and AI researcher with expertise in machine learning and cloud architecture. Former lead at Google Cloud.',
    specialization: 'AI/ML & Cloud Architecture',
    hourlyRate: 200,
    avatar: 'SJ'
  },
  {
    name: 'Michael Chen',
    category: 'Business',
    experience: 15,
    rating: 4.8,
    bio: 'Serial entrepreneur and business strategist. Founded 3 successful startups. MBA from Wharton.',
    specialization: 'Startup Strategy & Growth',
    hourlyRate: 250,
    avatar: 'MC'
  },
  {
    name: 'Emily Rodriguez',
    category: 'Design',
    experience: 8,
    rating: 4.7,
    bio: 'UX/UI designer with a passion for human-centered design. Previously at Apple and Airbnb.',
    specialization: 'UX/UI & Product Design',
    hourlyRate: 150,
    avatar: 'ER'
  },
  {
    name: 'David Kim',
    category: 'Finance',
    experience: 18,
    rating: 4.9,
    bio: 'CFA charterholder and portfolio manager. Specializes in venture capital and startup valuations.',
    specialization: 'Venture Capital & Valuations',
    hourlyRate: 300,
    avatar: 'DK'
  },
  {
    name: 'Priya Sharma',
    category: 'Marketing',
    experience: 10,
    rating: 4.6,
    bio: 'Growth marketing expert who has helped scale multiple D2C brands from 0 to $10M ARR.',
    specialization: 'Growth Marketing & D2C',
    hourlyRate: 175,
    avatar: 'PS'
  },
  {
    name: 'Dr. James Wilson',
    category: 'Health',
    experience: 20,
    rating: 4.8,
    bio: 'Board-certified physician specializing in preventive medicine and executive health coaching.',
    specialization: 'Preventive Medicine',
    hourlyRate: 220,
    avatar: 'JW'
  },
  {
    name: 'Lisa Thompson',
    category: 'Education',
    experience: 14,
    rating: 4.7,
    bio: 'Education technologist and curriculum designer. Former Harvard faculty member.',
    specialization: 'EdTech & Curriculum Design',
    hourlyRate: 140,
    avatar: 'LT'
  },
  {
    name: 'Robert Martinez',
    category: 'Legal',
    experience: 22,
    rating: 4.9,
    bio: 'Corporate attorney specializing in tech startups, IP law, and international business law.',
    specialization: 'Tech & IP Law',
    hourlyRate: 350,
    avatar: 'RM'
  },
  {
    name: 'Aisha Patel',
    category: 'Technology',
    experience: 9,
    rating: 4.5,
    bio: 'Cybersecurity expert and ethical hacker. CISSP certified. Advisor to Fortune 500 companies.',
    specialization: 'Cybersecurity & Ethical Hacking',
    hourlyRate: 190,
    avatar: 'AP'
  },
  {
    name: 'Tom Anderson',
    category: 'Business',
    experience: 11,
    rating: 4.6,
    bio: 'Operations consultant with expertise in lean management and organizational transformation.',
    specialization: 'Operations & Lean Management',
    hourlyRate: 180,
    avatar: 'TA'
  },
  {
    name: 'Nina Kowalski',
    category: 'Design',
    experience: 6,
    rating: 4.4,
    bio: 'Brand identity designer and creative director. Worked with global brands across 20+ countries.',
    specialization: 'Brand Identity & Visual Design',
    hourlyRate: 120,
    avatar: 'NK'
  },
  {
    name: 'Samuel Okafor',
    category: 'Finance',
    experience: 13,
    rating: 4.7,
    bio: 'Investment banker turned financial coach. Specializes in personal finance and wealth building.',
    specialization: 'Personal Finance & Wealth',
    hourlyRate: 160,
    avatar: 'SO'
  }
];

const seed = async () => {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    await Expert.deleteMany({});
    console.log('Cleared existing experts');

    const expertsWithSlots = experts.map(e => ({
      ...e,
      availableSlots: generateSlots()
    }));

    await Expert.insertMany(expertsWithSlots);
    console.log(`Seeded ${experts.length} experts with slots`);

    mongoose.disconnect();
    console.log('Done!');
  } catch (err) {
    console.error('Seed error:', err);
    process.exit(1);
  }
};

seed();

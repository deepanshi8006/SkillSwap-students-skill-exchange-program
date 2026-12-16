// Temporary sample data used while the backend does not exist yet.
// ONLY files in src/services import this file. Pages and components never do.
// The shapes below are the contract the Spring Boot API will return later.

export const skills = [
  { id: 1, name: 'Python', category: 'Programming' },
  { id: 2, name: 'React', category: 'Programming' },
  { id: 3, name: 'Java', category: 'Programming' },
  { id: 4, name: 'SQL', category: 'Programming' },
  { id: 5, name: 'Guitar', category: 'Music' },
  { id: 6, name: 'Piano', category: 'Music' },
  { id: 7, name: 'UI/UX Design', category: 'Design' },
  { id: 8, name: 'Photoshop', category: 'Design' },
  { id: 9, name: 'Spanish', category: 'Languages' },
  { id: 10, name: 'French', category: 'Languages' },
  { id: 11, name: 'Public Speaking', category: 'Communication' },
  { id: 12, name: 'Video Editing', category: 'Media' },
  { id: 13, name: 'Data Analysis', category: 'Programming' },
  { id: 14, name: 'Calculus', category: 'Academics' },
]

const skillById = (id) => skills.find((skill) => skill.id === id)

// A skill attached to a student, with their level
const withLevel = (id, level) => ({ ...skillById(id), level })

// A small skill reference used inside exchange requests
const skillRef = (id) => {
  const skill = skillById(id)
  return { id: skill.id, name: skill.name }
}

// Public student profiles. Email is intentionally NOT included:
// contact details are only shared after a swap is accepted.
export const students = [
  {
    id: 2,
    name: 'Priya Verma',
    university: 'Greenfield Institute of Technology',
    major: 'B.Tech Computer Science',
    year: 3,
    bio: 'Backend enthusiast who loves explaining Python to beginners. Looking to finally learn guitar and get comfortable on stage.',
    rating: 4.9,
    reviewCount: 11,
    swapsCompleted: 9,
    createdAt: '2026-08-12T09:00:00Z',
    offeredSkills: [withLevel(1, 'ADVANCED'), withLevel(13, 'INTERMEDIATE')],
    wantedSkills: [withLevel(5, 'BEGINNER'), withLevel(11, 'BEGINNER')],
  },
  {
    id: 3,
    name: 'Rohan Mehta',
    university: 'Lakeside University',
    major: 'B.Des Interaction Design',
    year: 2,
    bio: 'Designer who sketches interfaces on every napkin. Happy to trade design feedback for help with front-end code.',
    rating: 4.7,
    reviewCount: 8,
    swapsCompleted: 7,
    createdAt: '2026-08-20T14:30:00Z',
    offeredSkills: [withLevel(7, 'ADVANCED'), withLevel(8, 'INTERMEDIATE')],
    wantedSkills: [withLevel(2, 'BEGINNER'), withLevel(1, 'BEGINNER')],
  },
  {
    id: 4,
    name: 'Sara Khan',
    university: 'Northbridge University',
    major: 'BA English Literature',
    year: 3,
    bio: 'Debate club captain and language nerd. I can help with French, Spanish and confident public speaking.',
    rating: 4.9,
    reviewCount: 14,
    swapsCompleted: 12,
    createdAt: '2026-07-30T11:15:00Z',
    offeredSkills: [
      withLevel(10, 'ADVANCED'),
      withLevel(9, 'INTERMEDIATE'),
      withLevel(11, 'ADVANCED'),
    ],
    wantedSkills: [withLevel(12, 'BEGINNER'), withLevel(7, 'BEGINNER')],
  },
  {
    id: 5,
    name: 'Karan Singh',
    university: 'Greenfield Institute of Technology',
    major: 'B.Tech Information Technology',
    year: 4,
    bio: 'Final-year student preparing for placements. Strong with Java and databases, and I want to learn piano before graduation.',
    rating: 4.6,
    reviewCount: 9,
    swapsCompleted: 8,
    createdAt: '2026-08-02T08:45:00Z',
    offeredSkills: [withLevel(3, 'ADVANCED'), withLevel(4, 'ADVANCED')],
    wantedSkills: [withLevel(6, 'BEGINNER'), withLevel(10, 'BEGINNER')],
  },
  {
    id: 6,
    name: 'Ananya Iyer',
    university: 'Lakeside University',
    major: 'BA Music',
    year: 3,
    bio: 'Guitarist and pianist. I teach by playing songs you actually like. Curious about coding and data.',
    rating: 4.8,
    reviewCount: 10,
    swapsCompleted: 9,
    createdAt: '2026-08-05T16:20:00Z',
    offeredSkills: [withLevel(5, 'ADVANCED'), withLevel(6, 'INTERMEDIATE')],
    wantedSkills: [withLevel(1, 'BEGINNER'), withLevel(4, 'BEGINNER')],
  },
  {
    id: 7,
    name: 'Dev Patel',
    university: 'Northbridge University',
    major: 'BBA Marketing',
    year: 2,
    bio: 'I edit videos for the campus media club. Want to pick up Python for marketing analytics and some Spanish for travel.',
    rating: 4.5,
    reviewCount: 4,
    swapsCompleted: 3,
    createdAt: '2026-09-10T10:00:00Z',
    offeredSkills: [withLevel(12, 'INTERMEDIATE'), withLevel(8, 'INTERMEDIATE')],
    wantedSkills: [withLevel(1, 'BEGINNER'), withLevel(9, 'BEGINNER')],
  },
  {
    id: 8,
    name: 'Meera Nair',
    university: 'Greenfield Institute of Technology',
    major: 'BSc Mathematics',
    year: 3,
    bio: 'Maths tutor who makes calculus feel less scary. Interested in learning web development and guitar.',
    rating: 4.8,
    reviewCount: 7,
    swapsCompleted: 6,
    createdAt: '2026-08-25T13:10:00Z',
    offeredSkills: [withLevel(14, 'ADVANCED'), withLevel(13, 'INTERMEDIATE')],
    wantedSkills: [withLevel(2, 'BEGINNER'), withLevel(5, 'BEGINNER')],
  },
  {
    id: 9,
    name: 'Arjun Rao',
    university: 'Lakeside University',
    major: 'B.Tech Electronics',
    year: 1,
    bio: 'First-year student building small web projects. Keen to learn Java and basic photo editing.',
    rating: 4.4,
    reviewCount: 3,
    swapsCompleted: 2,
    createdAt: '2026-10-01T09:30:00Z',
    offeredSkills: [withLevel(2, 'INTERMEDIATE'), withLevel(4, 'BEGINNER')],
    wantedSkills: [withLevel(3, 'BEGINNER'), withLevel(8, 'BEGINNER')],
  },
]

// The logged-in student (this is who "/users/me" returns)
export const currentUser = {
  id: 1,
  name: 'Aarav Sharma',
  email: 'aarav.sharma@greenfield.edu',
  university: 'Greenfield Institute of Technology',
  major: 'B.Tech Computer Science',
  year: 2,
  bio: 'Second-year CS student who enjoys building web apps. Happy to teach Python and React; hoping to learn guitar and design.',
  rating: 4.8,
  reviewCount: 6,
  swapsCompleted: 6,
  createdAt: '2026-08-01T10:00:00Z',
  offeredSkills: [withLevel(1, 'INTERMEDIATE'), withLevel(2, 'INTERMEDIATE')],
  wantedSkills: [
    withLevel(5, 'BEGINNER'),
    withLevel(7, 'BEGINNER'),
    withLevel(11, 'BEGINNER'),
  ],
}

// A small user reference used inside exchange requests
const studentRef = (id) => {
  const student = [currentUser, ...students].find((s) => s.id === id)
  return { id: student.id, name: student.name, university: student.university }
}

// Status values: PENDING, ACCEPTED, REJECTED, COMPLETED, CANCELLED
export const exchangeRequests = [
  {
    id: 101,
    requester: studentRef(6),
    receiver: studentRef(1),
    offeredSkill: skillRef(5),
    requestedSkill: skillRef(1),
    message:
      'Hi Aarav! I can teach you guitar basics in exchange for Python fundamentals. Weekends work best for me.',
    status: 'PENDING',
    createdAt: '2026-12-03T10:15:00Z',
    updatedAt: '2026-12-03T10:15:00Z',
  },
  {
    id: 102,
    requester: studentRef(3),
    receiver: studentRef(1),
    offeredSkill: skillRef(7),
    requestedSkill: skillRef(2),
    message:
      'I would love to learn React from you. In return I can review your project designs and teach UI/UX basics.',
    status: 'ACCEPTED',
    createdAt: '2026-11-28T09:40:00Z',
    updatedAt: '2026-11-29T12:00:00Z',
  },
  {
    id: 103,
    requester: studentRef(1),
    receiver: studentRef(4),
    offeredSkill: skillRef(1),
    requestedSkill: skillRef(11),
    message:
      'Hello Sara! I have an upcoming presentation and could use coaching. I can teach you Python in return.',
    status: 'PENDING',
    createdAt: '2026-12-04T17:05:00Z',
    updatedAt: '2026-12-04T17:05:00Z',
  },
  {
    id: 104,
    requester: studentRef(1),
    receiver: studentRef(8),
    offeredSkill: skillRef(2),
    requestedSkill: skillRef(14),
    message: 'Could you help me revise calculus before exams? I can walk you through React in return.',
    status: 'COMPLETED',
    createdAt: '2026-11-05T08:30:00Z',
    updatedAt: '2026-11-20T18:00:00Z',
  },
  {
    id: 105,
    requester: studentRef(7),
    receiver: studentRef(1),
    offeredSkill: skillRef(12),
    requestedSkill: skillRef(1),
    message: 'I can edit videos for your projects if you teach me Python basics.',
    status: 'REJECTED',
    createdAt: '2026-11-18T15:20:00Z',
    updatedAt: '2026-11-19T09:10:00Z',
  },
]
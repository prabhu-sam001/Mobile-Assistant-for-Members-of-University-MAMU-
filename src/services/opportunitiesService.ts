import {
  collection,
  doc,
  getDocs,
  addDoc,
  query,
  orderBy,
  where,
  onSnapshot,
  serverTimestamp,
} from 'firebase/firestore';
import { db } from './firebase';
import { Opportunity, OpportunityCategory } from '../types/opportunities';

const COLLECTION_NAME = 'opportunities';

/**
 * Curated initial opportunities for college campus students
 */
export const SAMPLE_OPPORTUNITIES: Omit<Opportunity, 'id'>[] = [
  {
    title: 'Google Summer of Code 2026',
    organization: 'Google Open Source',
    description:
      'Global online program focusing on bringing new contributors into open source software development under guidance of mentor organizations.',
    category: 'Internships',
    eligibility: 'All college students (18+), any branch',
    deadline: '02 Apr 2026',
    applicationLink: 'https://summerofcode.withgoogle.com',
    location: 'Remote',
    isStipendOrPrize: '$1,500 - $3,000 Stipend',
    tags: ['Open Source', 'Mentorship', 'Global'],
    featured: true,
  },
  {
    title: 'Smart India Hackathon 2026',
    organization: 'Ministry of Education & AICTE',
    description:
      "World's biggest open innovation model bringing college students together to solve pressing problems of ministries and industries.",
    category: 'Hackathons',
    eligibility: 'Undergraduate and postgraduate engineering students (Team of 6)',
    deadline: '15 May 2026',
    applicationLink: 'https://sih.gov.in',
    location: 'Hybrid / Nodal Centers',
    isStipendOrPrize: '₹1,00,000 Cash Prize',
    tags: ['Nationwide', 'Govt of India', 'Innovation'],
    featured: true,
  },
  {
    title: 'Amazon WOW - Software Development Intern',
    organization: 'Amazon',
    description:
      'Internship drive specifically designed for women in tech to gain hands-on cloud and distributed systems engineering experience.',
    category: 'Internships',
    eligibility: 'Female students currently enrolled in 2nd/3rd/4th year B.Tech/B.E.',
    deadline: '20 Jun 2026',
    applicationLink: 'https://amazon.jobs',
    location: 'Bengaluru / Hyderabad',
    isStipendOrPrize: '₹80,000 / month Stipend',
    tags: ['Big Tech', 'Women in Tech', 'PPO Opportunity'],
    featured: true,
  },
  {
    title: 'Generative AI & LLM Engineering Workshop',
    organization: 'Campus Developer Student Club (GDG)',
    description:
      'Hands-on masterclass building production RAG systems, function-calling agents, and fine-tuning models with Gemini API.',
    category: 'Workshops',
    eligibility: 'All students with basic Python knowledge',
    deadline: '28 May 2026',
    applicationLink: 'https://gdg.community.dev',
    location: 'Campus Auditorium A & Online',
    isStipendOrPrize: 'Certificate + Swag Kits',
    tags: ['AI', 'Gemini', 'Hands-on'],
    featured: false,
  },
  {
    title: 'ACM ICPC Regional Contest 2026',
    organization: 'International Collegiate Programming Contest',
    description:
      'The premier algorithmic programming competition for college students worldwide. Compete against top university teams.',
    category: 'Competitions',
    eligibility: 'Teams of 3 students from the same college',
    deadline: '10 Aug 2026',
    applicationLink: 'https://icpc.global',
    location: 'IIT Kanpur / Amritapuri',
    isStipendOrPrize: 'Medals + Global Finals Trip',
    tags: ['Algorithms', 'Competitive Programming', 'Prestige'],
    featured: false,
  },
  {
    title: 'Microsoft Engage Mentorship & Placement Drive',
    organization: 'Microsoft India',
    description:
      'Exclusive mentorship opportunity with Microsoft engineers involving real-world project challenges, mock interviews, and direct internship/FTE placement interviews.',
    category: 'Placement Drives',
    eligibility: 'Graduating batch 2026 & 2027 with CGPA > 7.0',
    deadline: '15 Jul 2026',
    applicationLink: 'https://careers.microsoft.com',
    location: 'Bengaluru / Noida',
    isStipendOrPrize: 'Full-time Package 20+ LPA',
    tags: ['Placements', 'Mentorship', 'MNC'],
    featured: true,
  },
  {
    title: 'Campus HackFest: Build for Sustainability',
    organization: 'IEEE Student Chapter',
    description:
      '36-hour hackathon focused on building IoT and AI solutions for green campuses, waste reduction, and smart energy grid monitoring.',
    category: 'Hackathons',
    eligibility: 'Inter-college teams (2-4 members)',
    deadline: '12 Sep 2026',
    applicationLink: 'https://ieee.org',
    location: 'Campus Tech Hub',
    isStipendOrPrize: '₹40,000 Prize Pool',
    tags: ['IoT', 'Sustainability', 'Campus'],
    featured: false,
  },
  {
    title: 'Linux Kernel & Systems Engineering Bootcamp',
    organization: 'FOSS Campus Collective',
    description:
      'Intensive weekend technical event exploring OS internals, eBPF tracing, system calls, and open source kernel contributions.',
    category: 'Technical Events',
    eligibility: 'All CS/IT/ECE students',
    deadline: '05 Oct 2026',
    applicationLink: 'https://kernel.org',
    location: 'Seminar Hall 2',
    isStipendOrPrize: 'Open Source Mentorship',
    tags: ['Systems', 'Linux', 'C/C++'],
    featured: false,
  },
];

/**
 * Seed sample opportunities into Firestore if collection is empty
 */
export async function seedOpportunitiesIfEmpty(): Promise<void> {
  try {
    const oppsCol = collection(db, COLLECTION_NAME);
    const snap = await getDocs(oppsCol);
    if (snap.empty) {
      console.log('Seeding initial campus opportunities...');
      for (const item of SAMPLE_OPPORTUNITIES) {
        await addDoc(oppsCol, {
          ...item,
          createdAt: serverTimestamp(),
        });
      }
    }
  } catch (error) {
    console.warn('Could not seed opportunities to Firestore:', error);
  }
}

/**
 * Subscribe to opportunities in real-time
 */
export function subscribeToOpportunities(
  onData: (opps: Opportunity[]) => void,
  categoryFilter?: OpportunityCategory
) {
  const oppsCol = collection(db, COLLECTION_NAME);
  let q = query(oppsCol, orderBy('createdAt', 'desc'));

  if (categoryFilter && categoryFilter !== 'All') {
    q = query(oppsCol, where('category', '==', categoryFilter), orderBy('createdAt', 'desc'));
  }

  return onSnapshot(
    q,
    (snapshot) => {
      if (snapshot.empty) {
        // Fallback to sample data if Firestore has not finished seeding yet
        const filtered =
          !categoryFilter || categoryFilter === 'All'
            ? SAMPLE_OPPORTUNITIES.map((o, idx) => ({ id: `sample-${idx}`, ...o } as Opportunity))
            : SAMPLE_OPPORTUNITIES.filter((o) => o.category === categoryFilter).map(
                (o, idx) => ({ id: `sample-${idx}`, ...o } as Opportunity)
              );
        onData(filtered);
        return;
      }

      const items: Opportunity[] = [];
      snapshot.forEach((docSnap) => {
        items.push({
          id: docSnap.id,
          ...docSnap.data(),
        } as Opportunity);
      });
      onData(items);
    },
    (error) => {
      console.warn('Realtime opportunities subscription error:', error);
      // Fallback gracefully to curated campus data
      const filtered =
        !categoryFilter || categoryFilter === 'All'
          ? SAMPLE_OPPORTUNITIES.map((o, idx) => ({ id: `sample-${idx}`, ...o } as Opportunity))
          : SAMPLE_OPPORTUNITIES.filter((o) => o.category === categoryFilter).map(
              (o, idx) => ({ id: `sample-${idx}`, ...o } as Opportunity)
            );
      onData(filtered);
    }
  );
}

/**
 * Add a new opportunity (admin-friendly data structure)
 */
export async function addOpportunity(opportunity: Omit<Opportunity, 'id' | 'createdAt'>) {
  const oppsCol = collection(db, COLLECTION_NAME);
  const docRef = await addDoc(oppsCol, {
    ...opportunity,
    createdAt: serverTimestamp(),
  });
  return docRef.id;
}

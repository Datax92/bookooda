// The agents shown on the search map and booking page, safe for customers to see.
// The listings in searchData.js are samples, so they get made-up personal names
// and are marked as samples. Replace this with the server's list once it is online.
import { agents } from '../Components/Search/searchData';
import { toPublicAgent } from '../utils/publicAgent';

const samplePersonNames = [
    'Ahmed Raza', 'Sana Khalid', 'Hamza Malik', 'Usman Tariq', 'Bilal Hussain',
    'Ayesha Noor', 'Faisal Iqbal', 'Abdul Rehman', 'Zain Abbas', 'Maria Yousaf',
    'Kashif Mehmood', 'Omar Farooq', 'Hira Saleem', 'Danish Akram', 'Nida Javed',
    'Imran Qureshi', 'Saad Bashir', 'Rabia Aslam', 'Tahir Nawaz', 'Mehwish Riaz',
];

export const publicAgents = agents.map((agent, i) => toPublicAgent({
    ...agent,
    personName: samplePersonNames[i % samplePersonNames.length],
    sample: true,
}));

export const findPublicAgent = (id) => publicAgents.find((a) => String(a.id) === String(id));

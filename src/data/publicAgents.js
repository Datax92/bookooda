// The agents shown on the search map, profile and booking page, safe for customers to see.
// All of these are samples: made-up people and numbers, marked as samples on every screen.
// Replace this with the server's list once it is online.
import { agents } from '../Components/Search/searchData';
import { toPublicAgent } from '../utils/publicAgent';

const UK = 'United Kingdom', UAE = 'United Arab Emirates', KSA = 'Saudi Arabia';
const VISA = ['Form filling', 'Document check', 'Cover letter', 'Appointment booking'];
const STUDY = ['University application', 'Document check', 'Visa form filling', 'Interview practice'];
const TRAVEL = ['Best fare search', 'Booking', 'Changes help'];
const INSURANCE = ['Plan comparison', 'Policy document', 'Claim help'];
const VISA_FEE = 'Embassy fee is separate';

// id: [name, type, area, lat, lng, completed, files by country, reply, on time %, languages, included, not included, ready in days]
const samples = {
    1: ['Ahmed Raza', 'agency', 'Gulberg', 31.512, 74.345, 940, { Germany: 260, [UK]: 210, Canada: 165 }, '1 hour', 95, 'Urdu, English, Punjabi', VISA, VISA_FEE, 5],
    2: ['Sana Khalid', 'agency', 'Blue Area', 33.7125, 73.06, 890, { Canada: 212, [UK]: 146, Australia: 98 }, '1 hour', 96, 'Urdu, English', STUDY, VISA_FEE, 7],
    3: ['Hamza Malik', 'agency', 'Clifton', 24.821, 67.032, 1320, {}, '30 min', 94, 'Urdu, English', TRAVEL, 'Fare is separate', 1],
    4: ['Usman Tariq', 'agency', 'Saddar', 33.596, 73.052, 420, { [UK]: 155, Ireland: 60 }, '2 hours', 92, 'Urdu, English', STUDY, VISA_FEE, 7],
    5: ['Bilal Hussain', 'agency', 'DHA', 31.472, 74.405, 1150, { [KSA]: 610 }, '45 min', 97, 'Urdu, Punjabi, Arabic', TRAVEL, 'Fare is separate', 2],
    6: ['Ayesha Noor', 'individual', '', null, null, 210, { Germany: 84, Italy: 61, France: 22 }, '20 min', 98, 'Urdu, English', VISA, VISA_FEE, 5],
    7: ['Faisal Iqbal', 'agency', 'Blue Area', 33.7235, 73.08, 760, { Canada: 430 }, '3 hours', 91, 'Urdu, English', VISA, VISA_FEE, 8],
    8: ['Abdul Rehman', 'agency', '', null, null, 1480, { [KSA]: 1190 }, '1 hour', 96, 'Urdu, Arabic', TRAVEL, 'Fare is separate', 2],
    9: ['Zain Abbas', 'agency', 'Shahrah-e-Faisal', 24.864, 67.079, 680, {}, '1 hour', 93, 'Urdu, English', TRAVEL, 'Fare is separate', 1],
    10: ['Maria Yousaf', 'agency', 'Johar Town', 31.468, 74.279, 390, { Australia: 240 }, '2 hours', 94, 'Urdu, English', STUDY, VISA_FEE, 8],
    11: ['Kashif Mehmood', 'individual', 'F-10', 33.6985, 73.0205, 310, {}, '20 min', 98, 'Urdu, English', INSURANCE, '', 1],
    12: ['Omar Farooq', 'agency', '', null, null, 520, { Turkey: 330 }, '1 hour', 93, 'Urdu, Pashto, English', VISA, VISA_FEE, 6],
    13: ['Hira Saleem', 'individual', '', null, null, 180, { Germany: 70, [UK]: 52 }, '30 min', 97, 'Urdu, English', STUDY, VISA_FEE, 7],
    14: ['Danish Akram', 'agency', 'Gulshan-e-Iqbal', 24.918, 67.095, 1610, {}, '2 hours', 90, 'Urdu, English', TRAVEL, 'Fare is separate', 1],
    15: ['Nida Javed', 'agency', 'Model Town', 31.485, 74.326, 730, { France: 220, Spain: 175, Germany: 90 }, '1 hour', 95, 'Urdu, English', VISA, VISA_FEE, 5],
    16: ['Imran Qureshi', 'agency', '', null, null, 340, { Iran: 190 }, '2 hours', 91, 'Urdu, Balochi, Persian', TRAVEL, 'Fare is separate', 2],
    17: ['Saad Bashir', 'individual', 'Satellite Town', 33.637, 73.07, 150, {}, '30 min', 97, 'Urdu, English', INSURANCE, '', 1],
    18: ['Rabia Aslam', 'individual', 'G-9', 33.6845, 73.035, 270, {}, '1 hour', 95, 'Urdu, English', TRAVEL, 'Hotel price is separate', 1],
    19: ['Tahir Nawaz', 'agency', '', null, null, 860, { [UAE]: 390, [KSA]: 260 }, '1 hour', 94, 'Urdu, Punjabi', VISA, VISA_FEE, 4],
    20: ['Mehwish Riaz', 'agency', 'Gulberg', 31.523, 74.356, 610, { Canada: 480 }, '2 hours', 93, 'Urdu, English', VISA, VISA_FEE, 8],
    21: ['Noman Shah', 'agency', 'Blue Area', 33.706, 73.0465, 410, { [UK]: 64, Malaysia: 120, [UAE]: 96 }, '2 hours', 94, 'Urdu, English', VISA, VISA_FEE, 5],
    22: ['Amna Rauf', 'agency', 'Blue Area', 33.718, 73.0705, 530, { [UK]: 88, Australia: 140, Canada: 122 }, '45 min', 97, 'Urdu, English', VISA, VISA_FEE, 6],
    23: ['Junaid Khan', 'agency', 'Blue Area', 33.7085, 73.053, 1450, { [UK]: 131, Turkey: 420, [UAE]: 390 }, '3 hours', 91, 'Urdu, English, Pashto', VISA, VISA_FEE, 5],
    24: ['Fahad Ali', 'individual', 'G-9', 33.689, 73.0275, 210, { [UK]: 88, France: 52, Canada: 38 }, '20 min', 98, 'Urdu, English, Punjabi', VISA, VISA_FEE, 4],
    25: ['Sadia Mir', 'individual', 'F-10', 33.7015, 73.008, 120, { [UK]: 41, Australia: 35, Canada: 26 }, '30 min', 97, 'Urdu, English', VISA, VISA_FEE, 4],
    26: ['Waqas Butt', 'agency', 'F-10', 33.689, 73.017, 640, { [UK]: 57, [UAE]: 210, Turkey: 150 }, '2 hours', 92, 'Urdu, English', VISA, VISA_FEE, 6],
    27: ['Kamran Dar', 'individual', 'I-8', 33.665, 73.08, 75, { [UK]: 18, [UAE]: 25, Malaysia: 18 }, '1 hour', 95, 'Urdu, English', VISA, VISA_FEE, 5],
    28: ['Rehan Zafar', 'agency', 'G-11', 33.67, 72.996, 380, { [UK]: 49, Canada: 92, [UAE]: 66 }, '1 hour', 95, 'Urdu, English', VISA, VISA_FEE, 6],
};

// More samples in Islamabad, so there are several agents to choose between: [rating, reviews, years, price, services]
const extra = {
    21: [4.6, 97, 7, 20000, ['UK Visa', 'Malaysia Visa', 'UAE Visa']],
    22: [4.8, 140, 9, 24000, ['UK Visa', 'Australia Visa', 'Canada Visa']],
    23: [4.7, 305, 20, 22000, ['UK Visa', 'Turkey Visa', 'UAE Visa']],
    24: [4.8, 64, 6, 18000, ['UK Visa', 'France Visa', 'Canada Visa']],
    25: [4.7, 38, 4, 17000, ['UK Visa', 'Australia Visa', 'Canada Visa']],
    26: [4.6, 112, 10, 21000, ['UK Visa', 'UAE Visa', 'Turkey Visa']],
    27: [4.4, 22, 3, 15000, ['UK Visa', 'UAE Visa', 'Malaysia Visa']],
    28: [4.6, 83, 8, 20000, ['UK Visa', 'Canada Visa', 'UAE Visa']],
};
const extraAgents = Object.entries(extra).map(([id, [rating, reviews, years, startingPrice, services]]) => ({
    id: Number(id), city: 'Islamabad', rating, reviews, experience: `${years} Years`, startingPrice, services, tags: ['Visa Expert'],
}));

export const publicAgents = [...agents, ...extraAgents].map((agent) => {
    const [personName, type, area, lat, lng, completed, files, replyTime, onTime, languages, included, notIncluded, readyDays] = samples[agent.id];
    return toPublicAgent({
        ...agent, personName, type, area, completed, files, replyTime, onTime, languages, included, notIncluded, readyDays,
        publicLocation: lat ? { lat, lng } : agent.coordinates,
        personPhoto: `/agents/sample-${agent.id}.svg`, // drawings, not real people
        sample: true,
    });
});

export const findPublicAgent = (id) => publicAgents.find((a) => String(a.id) === String(id));

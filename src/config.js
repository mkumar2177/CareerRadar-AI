export const profile = {
  gradYear: 2028,
  branch: /information technology|\bB\.?Tech\b.{0,40}\bIT\b/i,
  cgpa: null,      // set your real CGPA, e.g. 8.1
  skills: ['javascript','react','node','express','mongodb','python','sql','html','css',
           'machine learning','deep learning','data analytics','llm','generative ai'],
  locations: /delhi|noida|gurgaon|gurugram|bengaluru|bangalore|hyderabad|pune|mumbai|chennai|india|remote/i,
};

export const roles = /software|sde\b|full.?stack|back.?end|front.?end|web dev|data (scien|analy)|machine learning|\bML\b|\bAI\b|generative|research|graduate|trainee|\bSRE\b/i;

// Add only board IDs that have been verified against the source API.
export const sources = [
  { company: 'CRED', type: 'lever', id: 'cred' },
];

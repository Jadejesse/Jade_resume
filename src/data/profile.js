import { experience } from './experience.js';

export const profile = {
  name: 'Jade Chen',
  role: experience[0].role,
  location: experience[0].location,
  city: 'Melbourne',
  avatar: 'assets/images/avatar.jpg',
  summary: [
    'Cloud Infrastructure and Escalation Engineer focused on Azure Security, Microsoft Defender for Office 365, Azure Identity, and large-scale cloud reliability. I own complex, high-severity customer incidents end to end, using telemetry, KQL, log correlation, and distributed-system diagnostics to identify root cause and drive durable fixes.',
    'My background combines Microsoft security escalation work with hands-on AWS hyperscale infrastructure experience across compute, GPU, storage, and networking layers. I build Python and API-based automation, improve investigation runbooks, partner with engineering and Product Group teams, and care deeply about observability, incident response, and resilient cloud systems.',
  ],
  certificates: [
    {
      code: 'SC-900',
      issuer: 'Microsoft',
      name: 'Microsoft Certified: Security, Compliance, and Identity Fundamentals',
      url: 'https://learn.microsoft.com/en-us/credentials/certifications/security-compliance-and-identity-fundamentals/',
    },
  ],
  education: [
    {
      degree: 'Bachelor of Information Technology',
      school: 'Griffith University',
      location: 'Brisbane, QLD',
      year: '2018',
    },
  ],
  contact: {
    email: 'chosen1edwin@gmail.com',
    phone: '0455 750 352',
    linkedin: 'https://www.linkedin.com/in/jade-c-b1288417b/',
    github: 'https://github.com/Jadejesse',
  },
};

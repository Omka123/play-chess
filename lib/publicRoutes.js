import { LESSONS } from './lessons.js';
import { OPENING_FAMILIES } from './openingFamilies.js';
import { OPENING_STUDIES } from '../data/openingStudies.js';
export const PUBLIC_ROUTES = [
  '', '/learn', '/learn/start-here', '/training', '/analysis', '/about', '/editorial', '/contact', '/advertise', '/privacy', '/terms',
  ...LESSONS.map(row => `/learn/${row.slug}`),
  '/openings', ...OPENING_FAMILIES.map(row => `/openings/families/${row.id}`),
  ...OPENING_STUDIES.map(row => `/openings/${row.slug}`),
];

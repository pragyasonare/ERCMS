import { UserRole } from '../types';

export const USER_ROLES: { [key in UserRole]: string } = {
  Employee: 'Employee',
  HR: 'HR',
  'Compliance Officer': 'Compliance Officer',
  'Safety Officer': 'Safety Officer',
  'Vendor Manager': 'Vendor Manager',
  'Procurement Officer': 'Procurement Officer',
  Admin: 'Admin',
};

export const GRIEVANCE_CATEGORIES = [
  'Workplace Harassment',
  'Compensation',
  'Discrimination',
  'Management Conflict',
  'Working Conditions',
  'Other',
];

export const FRAUD_TYPES = [
  'Financial Embezzlement',
  'Bribery & Corruption',
  'Asset Misappropriation',
  'Data Theft',
  'Procurement Fraud',
  'Other',
];

export const INCIDENT_TYPES = [
  'Safety Hazard',
  'Physical Injury',
  'Security Breach',
  'Equipment Failure',
  'Environmental Spill',
  'Operational Disruption',
];

export const INCIDENT_SEVERITIES = ['Low', 'Medium', 'High', 'Critical'] as const;

export const CONFLICT_TYPES = [
  'Financial Interest',
  'Relationship with Vendor',
  'Outside Employment / Directorship',
  'Gifts & Hospitality',
  'Personal Relationship affecting Decisions',
];

export const VENDOR_TYPES = [
  'IT Services',
  'Logistics & Supply',
  'Consulting',
  'Hardware Supplier',
  'Facility Management',
  'Legal & Financial',
];

export const ROLE_BADGE_COLORS: Record<UserRole, { bg: string; text: string; border: string }> = {
  Admin: { bg: 'bg-purple-950/60', text: 'text-purple-300', border: 'border-purple-800' },
  HR: { bg: 'bg-pink-950/60', text: 'text-pink-300', border: 'border-pink-800' },
  'Compliance Officer': { bg: 'bg-blue-950/60', text: 'text-blue-300', border: 'border-blue-800' },
  'Safety Officer': { bg: 'bg-amber-950/60', text: 'text-amber-300', border: 'border-amber-800' },
  'Vendor Manager': { bg: 'bg-emerald-950/60', text: 'text-emerald-300', border: 'border-emerald-800' },
  'Procurement Officer': { bg: 'bg-cyan-950/60', text: 'text-cyan-300', border: 'border-cyan-800' },
  Employee: { bg: 'bg-slate-800/80', text: 'text-slate-300', border: 'border-slate-700' },
};

export type ApplicationStatus = 'Applied' | 'Interview' | 'Offer' | 'Rejected';

export const STATUS_COLORS: Record<
  ApplicationStatus,
  { bg: string; text: string; border: string }
> = {
  Applied: { bg: '#E8F0FE', text: '#1967D2', border: '#1967D2' },
  Interview: { bg: '#FEF7E0', text: '#B06000', border: '#E37400' },
  Offer: { bg: '#E6F4EA', text: '#137333', border: '#137333' },
  Rejected: { bg: '#FCE8E6', text: '#C5221F', border: '#C5221F' },
};
import { z } from 'zod';

const getTodayString = () => {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, '0')}-${String(
    now.getDate()
  ).padStart(2, '0')}`;
};

const wholeNumberString = (label: string) =>
  z
    .string()
    .trim()
    .regex(/^\d*$/, `${label} must be a whole number (digits only, no $ or commas).`);

export const applicationSchema = z
  .object({
    company: z
      .string()
      .trim()
      .min(1, 'Please enter the company name.'),

    jobTitle: z
      .string()
      .trim()
      .min(1, 'Please enter the job title.'),

    location: z
      .string()
      .trim()
      .min(1, 'Please enter a city or type "Remote".'),

    dateApplied: z
      .string()
      .trim()
      .min(1, 'Please enter the date you applied.')
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD (for example, 2026-11-29).'),

    status: z.enum(['Applied', 'Interview', 'Offer', 'Rejected'], {
      error: 'Please choose a status: Applied, Interview, Offer, or Rejected.',
    }),

    salaryMin: wholeNumberString('Minimum salary'),
    salaryMax: wholeNumberString('Maximum salary'),

    interviewDate: z
      .string()
      .trim()
      .regex(/^\d{4}-\d{2}-\d{2}$/, 'Use the format YYYY-MM-DD (for example, 2026-12-05).')
      .or(z.literal('')),

    offerAmount: wholeNumberString('Offer amount'),

    contactEmail: z
      .email('Enter a valid email address, or leave it empty.')
      .or(z.literal('')),

    notes: z
      .string()
      .max(500, 'Notes cannot be longer than 500 characters.'),
  })
  // Rule 1: The date applied cannot be in the future.
  .refine(
    (data) => data.dateApplied === '' || data.dateApplied <= getTodayString(),
    {
      message: 'Date applied cannot be in the future.',
      path: ['dateApplied'],
    }
  )
  // Rule 2: If both salaries are entered, the maximum must be at least the minimum.
  .refine(
    (data) =>
      data.salaryMin === '' ||
      data.salaryMax === '' ||
      Number(data.salaryMax) >= Number(data.salaryMin),
    {
      message: 'Maximum salary must be at least the minimum salary.',
      path: ['salaryMax'],
    }
  )
  // Rule 3: When the status is Interview, the interview date is required.
  .refine(
    (data) => data.status !== 'Interview' || data.interviewDate !== '',
    {
      message: 'Please enter the interview date when the status is Interview.',
      path: ['interviewDate'],
    }
  )
  // Rule 4: When an interview date is entered, it must be on or after the date applied.
  .refine(
    (data) =>
      data.interviewDate === '' ||
      data.dateApplied === '' ||
      data.interviewDate >= data.dateApplied,
    {
      message: 'Interview date must be on or after the date applied.',
      path: ['interviewDate'],
    }
  )
  // Rule 5: When the status is Offer, the offer amount is required and must be a whole number.
  .refine(
    (data) =>
      data.status !== 'Offer' ||
      (data.offerAmount !== '' && /^\d+$/.test(data.offerAmount)),
    {
      message: 'Please enter the offer amount as a whole number when the status is Offer.',
      path: ['offerAmount'],
    }
  )
  // Rule 6: When the status is not Offer, the offer amount must be left empty.
  .refine(
    (data) => data.status === 'Offer' || data.offerAmount === '',
    {
      message: 'Offer amount must be left empty unless the status is Offer.',
      path: ['offerAmount'],
    }
  );

export type ApplicationFormValues = z.infer<typeof applicationSchema>;
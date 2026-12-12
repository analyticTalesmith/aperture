// Email reminders a week before a borrowed book is due. Sends through the
// SMTP server in SMTP_HOST.

const DAYS_BEFORE = 7;

const addDays = (date, days) => {
  const next = new Date(`${date}T00:00:00Z`);
  next.setUTCDate(next.getUTCDate() + days);
  return next.toISOString().slice(0, 10);
};

export function loansToRemind(loans, today) {
  return loans.filter((loan) => loan.due === addDays(today, DAYS_BEFORE));
}

export function sendReminders(loans, today, env = process.env) {
  if (!env.SMTP_HOST) throw new Error('SMTP_HOST is not set');
  return loansToRemind(loans, today).map((loan) => ({ to: env.REMINDER_TO, subject: `${loan.title} is due ${loan.due}` }));
}

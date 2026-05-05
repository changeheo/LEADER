export const getLeadershipAdvice = async (issue: string) => {
  const response = await fetch('/api/consult', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ issue }),
  });
  
  if (!response.ok) throw new Error('Consultation failed');
  const data = await response.json();
  return data.advice;
};

export const getDailyAffirmation = async () => {
  const response = await fetch('/api/affirmation');
  if (!response.ok) throw new Error('Affirmation failed');
  const data = await response.json();
  return data.affirmation;
};

export const getConsultationHistory = async () => {
  const response = await fetch('/api/history');
  if (!response.ok) throw new Error('History fetch failed');
  return response.json();
};

export const rateConsultation = async (id: string, rating: number) => {
  const response = await fetch('/api/rate', {
    method: 'POST',
    headers: { 'Content-Type': 'application/json' },
    body: JSON.stringify({ id, rating }),
  });
  if (!response.ok) throw new Error('Rating failed');
  return response.json();
};

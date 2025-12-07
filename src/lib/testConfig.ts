export const TEST_QUESTION_COUNTS: Record<string, number> = {
  '550e8400-e29b-41d4-a716-446655440001': 50,
  '3eb6f0fa-6082-4f14-bd1f-551dee61d31f': 35,
};

export const getQuestionCount = (testId: string): number => {
  return TEST_QUESTION_COUNTS[testId] || 10;
};

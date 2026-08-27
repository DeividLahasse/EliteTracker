import type { $ZodIssue } from 'zod/v4/core';

export function biuldValidationErrorMassage(issues: $ZodIssue[]): string[] {
  const errors = issues.map((item) => `${item.path.join(' ')}: ${item.message}`);

  return errors;
}

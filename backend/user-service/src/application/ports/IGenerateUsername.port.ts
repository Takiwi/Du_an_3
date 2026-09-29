export const GENERATE_USERNAME = 'IGenerateUsername';

export interface IGenerateUsername {
  generate(email: string): string;
}

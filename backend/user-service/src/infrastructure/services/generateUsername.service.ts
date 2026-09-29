import { IGenerateUsername } from '@application/ports/IGenerateUsername.port';
import { Injectable } from '@nestjs/common';
import { randomBytes } from 'crypto';

@Injectable()
export class GenerateUsername implements IGenerateUsername {
  private static adjectives = ['Happy', 'Brave', 'Clever', 'Swift', 'Silent'];
  private static nouns = ['Panda', 'Tiger', 'Falcon', 'Coder', 'Fox'];

  generate(email: string): string {
    const baseName = email
      .split('@')[0]
      ?.toLocaleLowerCase()
      .replace(/[^a-z0-9]/g, '');

    if (!baseName) {
      const adj =
        GenerateUsername.adjectives[
          Math.floor(Math.random() * GenerateUsername.adjectives.length)
        ];

      const noun =
        GenerateUsername.nouns[
          Math.floor(Math.random() * GenerateUsername.nouns.length)
        ];

      const num = Math.floor(1000 + Math.random() * 9000);

      return `${adj}${noun}${num}`;
    }

    const generateSuffix = randomBytes(2).toString('hex');

    return baseName + '_' + generateSuffix;
  }
}

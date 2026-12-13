import fs from 'node:fs';
import path from 'node:path';
import type { IdentitySummary, ProvenanceTag } from './types.js';

const PROVENANCE_TAGS: ProvenanceTag[] = [
  'VERIFIED',
  'USER-PROVIDED',
  'SUGGESTED',
  'UNKNOWN',
];

const EXPECTED_IDENTITY_FILES = [
  'personal-profile.md',
  'career-objectives.md',
  'education.md',
  'experience.md',
  'achievements.md',
  'verified-facts.md',
];

export function inspectIdentityStore(rootDir: string): IdentitySummary {
  const identityDir = path.join(rootDir, 'identity');
  const counts: Record<ProvenanceTag, number> = {
    VERIFIED: 0,
    'USER-PROVIDED': 0,
    SUGGESTED: 0,
    UNKNOWN: 0,
  };
  const verifiedStatements: string[] = [];
  const unknownFields: string[] = [];
  const files: string[] = [];

  if (!fs.existsSync(identityDir)) {
    return { files, counts, verifiedStatements, unknownFields };
  }

  for (const fileName of EXPECTED_IDENTITY_FILES) {
    const filePath = path.join(identityDir, fileName);
    if (!fs.existsSync(filePath)) {
      continue;
    }
    files.push(fileName);
    const lines = fs.readFileSync(filePath, 'utf8').split(/\r?\n/);

    for (const line of lines) {
      for (const tag of PROVENANCE_TAGS) {
        const matches = line.match(new RegExp(`\`${tag}\``, 'g'));
        if (matches) {
          counts[tag] += matches.length;
        }
      }

      if (line.startsWith('|') && line.includes('`VERIFIED`')) {
        const cols = line
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols.length >= 3) {
          verifiedStatements.push(`${fileName}: ${cols.slice(0, 3).join(' — ')}`);
        }
      }

      if (line.startsWith('|') && line.includes('`UNKNOWN`')) {
        const cols = line
          .split('|')
          .map((c) => c.trim())
          .filter(Boolean);
        if (cols[0] && !cols[0].startsWith('[')) {
          unknownFields.push(`${fileName}: ${cols[0]}`);
        }
      }
    }
  }

  return {
    files,
    counts,
    verifiedStatements,
    unknownFields,
  };
}

export function validateNoSilentPromotion(
  previousTag: ProvenanceTag,
  nextTag: ProvenanceTag,
  hasExplicitUserConfirmation: boolean,
): { valid: boolean; reason: string } {
  if (nextTag === 'VERIFIED' && previousTag !== 'VERIFIED' && !hasExplicitUserConfirmation) {
    return {
      valid: false,
      reason: `Cannot promote provenance from ${previousTag} to VERIFIED without explicit user confirmation or verified primary evidence.`,
    };
  }
  return { valid: true, reason: 'Provenance transition allowed.' };
}

/**
 * The language of a piece of knowledge, for the two things that depend on it:
 * the full-text configuration (`arabic`, `french` or `english`, the generated
 * `knowledge_chunks.search` column) and the locale boost of retrieval.
 *
 * Script tells Arabic apart; function words tell French from English. A chunk is Arabic when at least {@link ARABIC_SHARE} of its letters are in
 * the Arabic blocks; a support article in Arabic quotes product names, URLs
 * and error codes in Latin script, so a simple majority would misfile it.
 */

export type KnowledgeLocale = 'en' | 'ar' | 'fr';

export const ARABIC_SHARE = 0.3;

// Arabic, Arabic Supplement, Arabic Extended-A, and both presentation-form blocks.
const ARABIC_LETTER = /[؀-ۿݐ-ݿࢠ-ࣿﭐ-﷿ﹰ-﻿]/u;
const LETTER = /\p{L}/u;

/** Function words that exist in one of the two languages and not in the other. */
const FRENCH_WORDS = new Set(
  'le la les des une du au aux et est sont pas ne que qui dans pour sur avec vous votre vos nous notre je mon ma mes ce cette ces il elle comment pourquoi où quel quelle bonjour merci ou plus peut être'.split(
    ' ',
  ),
);
const ENGLISH_WORDS = new Set(
  'the a an and is are was not that which in for on with you your we our i my this these it he she how why where what hello thanks or can be to of do does'.split(
    ' ',
  ),
);

const isFrench = (text: string): boolean => {
  let french = 0;
  let english = 0;
  for (const word of text.toLowerCase().match(/\p{L}+/gu) ?? []) {
    if (FRENCH_WORDS.has(word)) {
      french += 1;
    } else if (ENGLISH_WORDS.has(word)) {
      english += 1;
    }
  }
  return french > english;
};

export const detectLocale = (text: string): KnowledgeLocale => {
  let letters = 0;
  let arabic = 0;
  for (const character of text) {
    if (LETTER.test(character)) {
      letters += 1;
      if (ARABIC_LETTER.test(character)) {
        arabic += 1;
      }
    }
  }
  if (letters > 0 && arabic / letters >= ARABIC_SHARE) {
    return 'ar';
  }
  return isFrench(text) ? 'fr' : 'en';
};

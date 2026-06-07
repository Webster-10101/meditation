import type { PromptArc } from '../types';

/**
 * Al's own practice, structured as an arc.
 *  - `intro`  plays in order on the first bells (settling in)
 *  - `pool`   is drawn at random thereafter (the body of the sit)
 *  - `closing` shows on the end bell / complete screen
 *
 * Lightly polished for the floating display — edit freely.
 */
export const prompts: PromptArc = {
  intro: [
    'Checking in — how am I?\nThank you for coming, for being here.',
    'Where is the resistance?',
    'What is making me not want to be here?',
    'Any strong sensations — welcome them.',
    'What is the main sensation in my experience?',
  ],
  pool: [
    'Breath',
    'Heartbeat',
    'See, hear, feel',
    'Sounds',
    'Look for thoughts —\nlike birdwatching',
    'What will my next thought be?',
    'Body',
    'Who is aware of all this?',
    'What is here now,\nwhen there is nothing to solve?',
    'What is here if I\ndon’t try to do anything?',
    'Look for the one who is looking',
  ],
  closing: 'Thank you for taking the time.\nDid this feel nice — or not?',
};

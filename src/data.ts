export type PromptKind = 'question' | 'topic' | 'drill';

export interface Prompt {
  id: string;
  kind: PromptKind;
  category: string;
  text: string;
  hint: string;
}

export interface FrameworkSlot {
  key: string;
  label: string;
  placeholder: string;
}

export interface Framework {
  id: string;
  name: string;
  tagline: string;
  bestFor: string;
  slots: FrameworkSlot[];
}

export const CATEGORIES = ['Work', 'Ideas', 'Story', 'Debate', 'Social', 'Growth', 'Clarity'];

export const FRAMEWORKS: Framework[] = [
  {
    id: 'prep',
    name: 'PREP',
    tagline: 'Point → Reason → Example → Point',
    bestFor: 'Opinions & impromptu questions',
    slots: [
      { key: 'point', label: 'Point', placeholder: 'Your one-sentence answer. Land it first.' },
      { key: 'reason', label: 'Reason', placeholder: 'Why is this true? The strongest single reason.' },
      { key: 'example', label: 'Example', placeholder: 'A concrete story, number, or moment that proves it.' },
      { key: 'point2', label: 'Point (restate)', placeholder: 'Return to your point, now with weight behind it.' },
    ],
  },
  {
    id: 'wwh',
    name: 'What · Why · How',
    tagline: 'Define it, justify it, make it real',
    bestFor: 'Explaining ideas & concepts',
    slots: [
      { key: 'what', label: 'What', placeholder: 'Define the idea in plain words.' },
      { key: 'why', label: 'Why', placeholder: 'Why does it matter to your listener?' },
      { key: 'how', label: 'How', placeholder: 'How does it work in practice? Steps or mechanics.' },
    ],
  },
  {
    id: 'ppf',
    name: 'Past · Present · Future',
    tagline: 'A timeline that carries your listener',
    bestFor: 'Vision, change & status updates',
    slots: [
      { key: 'past', label: 'Past', placeholder: 'Where things were. The before picture.' },
      { key: 'present', label: 'Present', placeholder: 'Where things stand right now.' },
      { key: 'future', label: 'Future', placeholder: 'Where this is heading, and the ask.' },
    ],
  },
  {
    id: 'star',
    name: 'STAR',
    tagline: 'Situation → Task → Action → Result',
    bestFor: 'Interviews & experience stories',
    slots: [
      { key: 'situation', label: 'Situation', placeholder: 'Set the scene in one or two lines.' },
      { key: 'task', label: 'Task', placeholder: 'What was on your shoulders?' },
      { key: 'action', label: 'Action', placeholder: 'What you actually did — verbs, not adjectives.' },
      { key: 'result', label: 'Result', placeholder: 'The outcome. Numbers if you have them.' },
    ],
  },
];

export const PROMPTS: Prompt[] = [
  { id: 'q1', kind: 'question', category: 'Work', text: 'Tell me about a time you disagreed with your manager. What did you do?', hint: 'Use STAR. Keep the conflict factual, end on the outcome.' },
  { id: 'q2', kind: 'question', category: 'Work', text: 'Why should we hire you over the other candidates?', hint: 'PREP works here: one differentiator, one proof, restated.' },
  { id: 'q3', kind: 'question', category: 'Work', text: 'Describe a project that failed. What did you learn?', hint: 'Own the failure early — listeners trust honesty over spin.' },
  { id: 'q4', kind: 'question', category: 'Work', text: 'How do you prioritize when everything is urgent?', hint: 'Name your rule, then walk one real example through it.' },
  { id: 'q5', kind: 'question', category: 'Work', text: 'What would you do in your first 30 days in this role?', hint: 'Past-Present-Future maps neatly onto a 30-day answer.' },
  { id: 'q6', kind: 'question', category: 'Ideas', text: 'If you could change one thing about how people work, what would it be?', hint: 'Pick something specific. Vague answers lose the room.' },
  { id: 'q7', kind: 'question', category: 'Ideas', text: 'Explain the internet to someone from the year 1900.', hint: 'What-Why-How. Analogies beat jargon.' },
  { id: 'q8', kind: 'question', category: 'Ideas', text: 'Is social media a net positive for society?', hint: 'Take a side in sentence one. Fence-sitting is the trap.' },
  { id: 'q9', kind: 'question', category: 'Story', text: 'Tell us about a moment that changed how you see the world.', hint: 'One scene, sensory detail, then the shift in belief.' },
  { id: 'q10', kind: 'question', category: 'Story', text: 'Describe the best meal you have ever had.', hint: 'Slow down. Let the listener taste it — details are the story.' },
  { id: 'q11', kind: 'question', category: 'Story', text: 'Tell us about a time you were completely out of your depth.', hint: 'STAR, but let the emotion show. Vulnerability is engaging.' },
  { id: 'q12', kind: 'question', category: 'Debate', text: 'Should remote work be the default for office jobs?', hint: 'PREP. Steel-man the other side in one line, then rebut.' },
  { id: 'q13', kind: 'question', category: 'Debate', text: 'Is it better to be a specialist or a generalist?', hint: 'Define the terms first — the definition wins the debate.' },
  { id: 'q14', kind: 'question', category: 'Debate', text: 'Should AI-generated art be allowed in competitions?', hint: 'Separate the tool question from the fairness question.' },
  { id: 'q15', kind: 'question', category: 'Social', text: 'You meet someone interesting at a conference. Introduce yourself and start a conversation.', hint: 'Short. Warm. End with a question that invites them in.' },
  { id: 'q16', kind: 'question', category: 'Social', text: 'A friend asks how you really are. Answer honestly for 60 seconds.', hint: 'No framework needed — practice sincerity and pacing.' },
  { id: 'q17', kind: 'question', category: 'Social', text: 'Toast a colleague who is leaving the team.', hint: 'One story, one quality you admire, one wish for them.' },
  { id: 'q18', kind: 'question', category: 'Growth', text: 'What is a belief you held five years ago that you have since abandoned?', hint: 'Past-Present-Future: the old belief, the turn, the new one.' },
  { id: 'q19', kind: 'question', category: 'Growth', text: 'What skill are you working on right now, and why?', hint: 'Show the struggle, not just the highlight reel.' },
  { id: 'q20', kind: 'question', category: 'Growth', text: 'Describe your ideal ordinary Tuesday, ten years from now.', hint: 'Concrete images beat abstract ambitions.' },
  { id: 't1', kind: 'topic', category: 'Work', text: 'The meeting that could have been an email: why meetings fail and how to fix them.', hint: 'What-Why-How. End with one rule anyone can adopt tomorrow.' },
  { id: 't2', kind: 'topic', category: 'Work', text: 'Feedback is a gift — except when it is not. How to give feedback that lands.', hint: 'PREP with one vivid bad example and one good one.' },
  { id: 't3', kind: 'topic', category: 'Work', text: 'The first 90 seconds of a presentation decide everything. Defend or challenge this.', hint: 'Debate energy: claim, evidence, counter, verdict.' },
  { id: 't4', kind: 'topic', category: 'Ideas', text: 'Why simple ideas are harder to communicate than complex ones.', hint: 'Use one example of a simple idea everyone misunderstands.' },
  { id: 't5', kind: 'topic', category: 'Ideas', text: 'Attention is the scarcest resource of the decade. What should we do about it?', hint: 'Past-Present-Future: how we got here, the cost, the way out.' },
  { id: 't6', kind: 'topic', category: 'Ideas', text: 'Explain compound interest so a ten-year-old never forgets it.', hint: 'One analogy, carried all the way through. No formulas.' },
  { id: 't7', kind: 'topic', category: 'Story', text: 'The stranger who helped you: a two-minute story.', hint: 'Scene → tension → turn → meaning. Keep it under two minutes.' },
  { id: 't8', kind: 'topic', category: 'Story', text: 'A time a small decision had enormous consequences.', hint: 'Start at the moment of the decision, not the backstory.' },
  { id: 't9', kind: 'topic', category: 'Story', text: 'The story behind a scar, a souvenir, or a photograph you keep.', hint: 'Anchor the story in the object. Return to it at the end.' },
  { id: 't10', kind: 'topic', category: 'Debate', text: 'Grades measure compliance more than intelligence. Argue for or against.', hint: 'Concede one point to the other side — it buys credibility.' },
  { id: 't11', kind: 'topic', category: 'Debate', text: 'Cities should ban cars from their centers. Make the case.', hint: 'PREP, then preempt the strongest objection in one breath.' },
  { id: 't12', kind: 'topic', category: 'Debate', text: 'Is ambition a virtue or a trap?', hint: 'Define ambition on your terms before arguing about it.' },
  { id: 't13', kind: 'topic', category: 'Social', text: 'How to disagree with someone without losing them.', hint: 'What-Why-How with a script people can literally reuse.' },
  { id: 't14', kind: 'topic', category: 'Social', text: 'The lost art of small talk — and why it matters more than networking.', hint: 'Reframe small talk as curiosity. One anecdote carries it.' },
  { id: 't15', kind: 'topic', category: 'Social', text: 'Give a 90-second welcome speech to new members of a community you love.', hint: 'Warmth first, information second. End with an invitation.' },
  { id: 't16', kind: 'topic', category: 'Growth', text: 'Discipline beats motivation — or does it? A talk for your younger self.', hint: 'Personal voice. PREP with a story from your own life.' },
  { id: 't17', kind: 'topic', category: 'Growth', text: 'The habit that changed your life, explained so others can copy it.', hint: 'What-Why-How. Make step one laughably small.' },
  { id: 't18', kind: 'topic', category: 'Growth', text: 'What failure taught you that success never could.', hint: 'One failure, told honestly. The lesson in the final line.' },
  { id: 'd1', kind: 'drill', category: 'Clarity', text: 'I want a new job, but I am scared to leave, and I feel guilty about both.', hint: 'Name the real trade-off in one sentence. No hedging.' },
  { id: 'd2', kind: 'drill', category: 'Clarity', text: 'The meeting felt pointless but I cannot say why without sounding rude.', hint: 'Turn the feeling into a specific, sayable observation.' },
  { id: 'd3', kind: 'drill', category: 'Clarity', text: 'I like working from home and I miss people and both are true.', hint: 'One sentence that holds both truths without "but".' },
  { id: 'd4', kind: 'drill', category: 'Clarity', text: 'This project is late because everything kept changing, sort of.', hint: 'Replace "sort of" with the actual cause. One sentence.' },
  { id: 'd5', kind: 'drill', category: 'Clarity', text: 'I disagree with the plan but I do not have a better one yet.', hint: 'Say the disagreement honestly without pretending to have the answer.' },
  { id: 'd6', kind: 'drill', category: 'Clarity', text: 'I am tired in a way that sleep does not fix.', hint: 'Name what kind of tired it actually is. Be precise, not poetic.' },
  { id: 'd7', kind: 'drill', category: 'Clarity', text: 'The app is good but the onboarding is confusing, I think, maybe.', hint: 'Commit to the claim. One sentence, zero hedges.' },
  { id: 'd8', kind: 'drill', category: 'Clarity', text: 'I said yes when I meant no and now I am resentful.', hint: 'State the pattern and its cost in one clean sentence.' },
  { id: 'd9', kind: 'drill', category: 'Clarity', text: 'Remote work is great for focus and terrible for belonging, somehow.', hint: 'Drop "somehow". Explain the mechanism in one sentence.' },
  { id: 'd10', kind: 'drill', category: 'Clarity', text: 'I want to be promoted but I do not want to manage people.', hint: 'Name what you actually want instead. One sentence.' },
  { id: 'd11', kind: 'drill', category: 'Clarity', text: 'The feedback stung because part of it was right.', hint: 'Separate the sting from the truth in one sentence.' },
  { id: 'd12', kind: 'drill', category: 'Clarity', text: 'I keep starting things and the middle part loses me.', hint: 'Name the exact moment you quit and why. One sentence.' },
];

export const ONE_LINER: Framework = {
  id: 'drill',
  name: 'One-liner',
  tagline: 'One thought → one precise sentence',
  bestFor: 'Articulation drills',
  slots: [{ key: 'words', label: 'Your sentence', placeholder: 'The thought, said clearly.' }],
};

export const PHRASES: Record<string, Record<string, string[]>> = {
  prep: {
    point: ['My take:', 'The short answer:', 'I believe'],
    reason: ['because', 'The reason is simple:', 'What drives this is'],
    example: ['Picture this:', 'For instance,', 'Last month,'],
    point2: ['So, again:', 'Which is why', 'The point stands:'],
  },
  wwh: {
    what: ['In plain words:', 'Think of it as', 'Simply put,'],
    why: ['It matters because', 'Without this,', 'The payoff is'],
    how: ['Step one:', 'In practice,', 'Here is the mechanic:'],
  },
  ppf: {
    past: ['It used to be', 'Five years ago,', 'Before this,'],
    present: ['Today,', 'Right now,', 'As it stands,'],
    future: ['Next,', 'A year from now,', 'The direction is'],
  },
  star: {
    situation: ['The scene:', 'It started when', 'Context:'],
    task: ['My job was to', 'On my shoulders:', 'I owned'],
    action: ['So I', 'First… then…', 'The move was'],
    result: ['The outcome:', 'Numbers:', 'Because of that,'],
  },
  drill: {
    words: ['It comes down to', 'The real trade-off is', 'What I mean is'],
  },
};

export function phrasesFor(frameworkId: string, slotKey: string): string[] {
  return PHRASES[frameworkId]?.[slotKey] ?? ['In other words,', 'The key is', 'Put simply,'];
}

export function randomPrompt(kind: PromptKind | 'any', category?: string, excludeId?: string): Prompt {
  let pool = PROMPTS.filter((p) => (kind === 'any' ? p.kind !== 'drill' : p.kind === kind));
  if (category) pool = pool.filter((p) => p.category === category);
  if (excludeId && pool.length > 1) pool = pool.filter((p) => p.id !== excludeId);
  return pool[Math.floor(Math.random() * pool.length)];
}

export function frameworkById(id: string): Framework {
  if (id === 'drill') return ONE_LINER;
  return FRAMEWORKS.find((f) => f.id === id) ?? FRAMEWORKS[0];
}

export function promptById(id: string): Prompt | undefined {
  return PROMPTS.find((p) => p.id === id);
}
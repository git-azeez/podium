import { PromptKind } from './data';

export interface WorkedExample {
  frameworkId: string;
  kind: PromptKind;
  promptText: string;
  weak: string;
  dump?: string;
  slots: { key: string; text: string }[];
  spoken: string;
  cues: string[];
  why: string[];
}

export const EXAMPLES: WorkedExample[] = [
  {
    frameworkId: 'prep',
    kind: 'question',
    promptText: 'Should remote work be the default for office jobs?',
    weak: 'Well, it depends — there are pros and cons on both sides, and every company is different…',
    dump: 'focus better at home, commute is dead time, miss the team, juniors learn by osmosis, default = norm not mandate',
    slots: [
      { key: 'point', text: 'Remote-first, office-optional — yes, with one deliberate exception.' },
      { key: 'reason', text: 'The default should optimize for the work that actually fills the day: deep focus. Commutes and open offices tax exactly that.' },
      { key: 'example', text: 'My team shipped a rewrite in six weeks of remote-first work, then used two office days a month for design debates and onboarding. Output went up, and the juniors still got their osmosis — on purpose.' },
      { key: 'point2', text: 'So make remote the default and the office a tool you reach for — not the place you report to.' },
    ],
    spoken:
      'Remote-first, office-optional — yes, with one deliberate exception. Here is the reason: the default should optimize for the work that actually fills the day, and that work is deep focus. Commutes and open offices tax exactly that. Picture my team last spring: we shipped a full rewrite in six weeks of remote-first work, then used two office days a month for design debates and onboarding. Output went up — and the juniors still got their osmosis, because we scheduled it instead of hoping for it. That is the exception: early-career learning sometimes needs a room. So make remote the default and the office a tool you reach for — not the place you report to.',
    cues: [
      'Land the point in one breath, then pause a full second before the reason.',
      'Say "one deliberate exception" slowly — it buys curiosity.',
      'Let the numbers land: six weeks, two days a month.',
      'Restate the point slower than you first said it. Same idea, new image.',
    ],
    why: [
      'Point first — the listener knows your position in sentence one.',
      'One reason, not five. Depth beats a list.',
      'The example is concrete and admits the other side\'s best case (juniors).',
      'The restate adds a fresh image ("a tool you reach for") instead of repeating words.',
    ],
  },
  {
    frameworkId: 'star',
    kind: 'question',
    promptText: 'Describe a project that failed. What did you learn?',
    weak: 'We had a tough project and things didn\'t really go great, but we learned a lot as a team…',
    dump: 'launch slipped, error rates climbed, I hesitated on rollback, hid the risk too long, postmortem changed how we flag risk',
    slots: [
      { key: 'situation', text: 'Our payments migration went live on a Friday with a rollback plan nobody had rehearsed.' },
      { key: 'task', text: 'I was the lead. When error rates climbed, the call to roll back was mine — and I hesitated for forty minutes.' },
      { key: 'action', text: 'I called the rollback, wrote the timeline myself, and ran a blameless postmortem where I named my hesitation first. We turned "rehearse the rollback" into a launch checklist item.' },
      { key: 'result', text: 'We lost four hours of transactions, not four days. The next two migrations rolled back cleanly in drills — and the checklist caught a bad config before it shipped.' },
    ],
    spoken:
      'Our payments migration went live on a Friday with a rollback plan nobody had rehearsed. I was the lead, so when error rates started climbing, the call to roll back was mine — and I hesitated for forty minutes, hoping the numbers would turn. They did not. So I called the rollback, wrote the timeline myself, and ran a blameless postmortem where I named my hesitation first, out loud. We turned "rehearse the rollback" into a launch checklist item. The outcome: we lost four hours of transactions, not four days. The next two migrations rolled back cleanly in drills, and that checklist caught a bad config before it ever shipped. The failure taught me that the speed of recovery is the real metric — and hesitation is a bug you can design out.',
    cues: [
      'Own the failure in the first sentence. No "we were unlucky".',
      'Pause before "forty minutes". Let the number do the work.',
      'Verbs in the action: called, wrote, ran, named. The listener should be able to replay them.',
      'End on the system you built, not the apology.',
    ],
    why: [
      'Honesty early buys trust for the rest of the story.',
      'The task names the exact pressure — a decision, not a job description.',
      'Actions are sequenced verbs, so the story is replayable.',
      'The result has numbers and a durable change: failure converted into an asset.',
    ],
  },
  {
    frameworkId: 'wwh',
    kind: 'topic',
    promptText: 'The meeting that could have been an email: why meetings fail and how to fix them.',
    weak: 'Meetings are bad and everyone knows it, so yeah, we should probably fix them somehow…',
    dump: 'no agenda, status theater, 8 people 1 hour, decision vs update, written pre-read, memo style',
    slots: [
      { key: 'what', text: 'A meeting is a decision machine. If no decision is on the table, it is a status update wearing a costume.' },
      { key: 'why', text: 'Eight people in a room for an hour is a full workday burned. Status can be read in two minutes; decisions need the room.' },
      { key: 'how', text: 'Rule one: every invite names the decision. Rule two: context goes in a pre-read, sent a day ahead. Rule three: no pre-read, no meeting — it becomes an email with a comments thread.' },
    ],
    spoken:
      'A meeting is a decision machine. If no decision is on the table, it is a status update wearing a costume. And that matters, because eight people in a room for an hour is a full workday burned — while the same status could be read in two minutes. Decisions need the room; updates do not. So here is the fix, three rules. Rule one: every invite names the decision it exists to make. Rule two: context goes in a pre-read, sent a day ahead — the meeting starts at the disagreement, not the download. Rule three: no pre-read, no meeting; it becomes an email with a comments thread. Run those three for a month and your calendar stops being a scoreboard and starts being a tool.',
    cues: [
      'State the definition like a law — then let yourself smile at "costume".',
      'Let "a full workday burned" sit for a beat before moving on.',
      'Count the three rules out loud. Numbered steps are easy to follow and remember.',
      'The last line is the takeaway: slow down and land it.',
    ],
    why: [
      'The "what" redefines a familiar thing — instant attention.',
      'The "why" converts the abstract into a cost the listener feels: a whole workday.',
      'The "how" is three rules anyone can use tomorrow. Specific beats inspirational.',
      'The arc defines, justifies, then arms the listener.',
    ],
  },
  {
    frameworkId: 'ppf',
    kind: 'question',
    promptText: 'What is a belief you held five years ago that you have since abandoned?',
    weak: 'I used to think differently about things, and now I think better, and it has been a journey…',
    dump: 'busy = important, said yes to everything, burnout, shallow work, now protect two empty hours, depth over availability',
    slots: [
      { key: 'past', text: 'Five years ago I believed a full calendar was a scoreboard. If every hour was booked, I must be important.' },
      { key: 'present', text: 'Today I can see what that cost: shallow work, slow decisions, and a body that kept the score. The busiest season of my life produced my least useful work.' },
      { key: 'future', text: 'So now I defend two empty hours a day like appointments with my best client. The belief I am building: availability is not contribution — depth is.' },
    ],
    spoken:
      'Five years ago I believed a full calendar was a scoreboard. If every hour was booked, I must be important — and I said yes to everything to keep the score climbing. Today I can see what that cost: shallow work, slow decisions, and a body that kept the score better than I did. The busiest season of my life produced my least useful work. That was the turn. So now I defend two empty hours a day like appointments with my best client, and I let the calendar look a little embarrassing. The belief I am building is simple: availability is not contribution — depth is. If your calendar is your scoreboard, try keeping score on what actually shipped.',
    cues: [
      'Past tense, slightly faster — let the old belief sound almost charming.',
      'Drop your pace at "Today". The turn is the talk.',
      'Pause after "busiest season… least useful work". That is the hinge.',
      'Say the new belief last, slowly, like you are handing it over.',
    ],
    why: [
      'The timeline gives the listener a seat — everyone has a "before".',
      'The present names a real cost, not a vague lesson.',
      'The future is a practice, not a slogan: two empty hours is checkable.',
      'One belief, one arc. No subplot.',
    ],
  },
  {
    frameworkId: 'drill',
    kind: 'drill',
    promptText: 'I want a new job, but I am scared to leave, and I feel guilty about both.',
    weak: 'I guess I want to leave, but it is complicated and I feel bad about it, maybe?',
    slots: [],
    spoken: 'I have outgrown the role, not the people — and only one of those is a reason to stay.',
    cues: [
      'One sentence, one breath. If you need two, the thought is not untangled yet.',
      'Emphasize "role" and "people" — the distinction is the payload.',
      'No "but", no "maybe". The sentence commits.',
    ],
    why: [
      'It splits the tangle into two facts — role versus people — and ranks them.',
      'It names the real trade-off instead of describing the feeling.',
      'Zero hedges: every word earns its place.',
    ],
  },
];

export function exampleFor(frameworkId: string): WorkedExample {
  return EXAMPLES.find((e) => e.frameworkId === frameworkId) ?? EXAMPLES[0];
}
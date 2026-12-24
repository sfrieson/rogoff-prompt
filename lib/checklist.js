// All question wording, tips and thresholds live here.

export const MODEL = 'jev-1.16.0';
export const YES = 0.7;
export const NO = 0.3;

export const PARTS = [
  {
    id: 'want',
    title: 'What you want and why',
    checks: [
      {
        id: 'outcome',
        label: 'A concrete outcome',
        question: 'Does `prompt` say specifically what the writer wants made or done?',
        tip: 'Name the real thing you need, not just the topic.',
      },
      {
        id: 'why',
        label: 'Why it matters',
        question: 'Does `prompt` explain why the writer wants this, such as the purpose it serves?',
        tip: 'Add what this is for and why it matters to you.',
      },
      {
        id: 'number',
        label: 'A real number',
        question: 'Does `prompt` state a numeric target or limit that the result has to meet, such as a sales goal, a budget or a deadline?',
        false: 'No numeric target is given. Numbers that only name the format, such as "a one-page site", or say how often to review do not count.',
        tip: 'Put a figure on it: how many, how big, by when, or what result.',
      },
    ],
  },
  {
    id: 'quality',
    title: 'Quality bar',
    checks: [
      {
        id: 'excellent',
        label: 'Excellent, described vividly',
        question: 'Does `prompt` describe in specific detail what an excellent result would look, feel or read like?',
        false: 'It says nothing about quality, or only uses general words such as "good", "nice" or "professional".',
        tip: 'Describe what excellent looks like so vividly that a stranger could judge it. References help.',
      },
    ],
  },
  {
    id: 'tools',
    title: 'Tools',
    checks: [
      {
        id: 'named',
        label: 'Names tools you have',
        question: 'Does `prompt` name particular tools, skills, services or software for the assistant to use?',
        false: 'No tool is named for doing the work. A service mentioned only as the place to publish or deliver the result does not count.',
        tip: 'Name the tools, skills and services that already exist for this job.',
      },
      {
        id: 'find',
        label: 'Asks Claude to find more',
        question: 'Does `prompt` ask the assistant to look for additional tools or resources beyond those already named?',
        tip: 'Invite Claude to search out other resources that could help.',
      },
    ],
  },
  {
    id: 'freedom',
    title: 'Creative freedom',
    checks: [
      {
        id: 'change',
        label: 'May change the plan',
        question: 'Does `prompt` explicitly say the assistant is allowed to change the plan or depart from the writer\'s suggestions?',
        false: 'No permission to change anything is stated. Asking the assistant to work alone or not to ask questions is not such permission, and neither is leaving details out.',
        tip: 'Say that Claude is allowed to change the plan.',
      },
      {
        id: 'choose',
        label: 'Gets to make the choices',
        question: 'Does `prompt` explicitly say that the assistant gets to make the choices or decisions?',
        false: 'The prompt never says who decides. Permission to change the plan, on its own, does not say so. Asking the assistant to work alone or not to ask questions does not say so, and neither does leaving details out.',
        tip: 'Say that the choices are Claude\'s to make.',
      },
    ],
  },
  {
    id: 'selfcheck',
    title: 'Checking its work',
    checks: [
      {
        id: 'thrice',
        label: 'At least three review passes',
        question: 'Does `prompt` tell the assistant to review its own work three or more times?',
        false: 'No review is asked for, or only one or two passes, or no number of passes is given.',
        tip: 'Require three or more review passes before anything is handed over.',
      },
    ],
  },
  {
    id: 'delivery',
    title: 'Delivery',
    checks: [
      {
        id: 'where',
        label: 'Where it goes',
        question: 'Does `prompt` say where the finished work should be put or published?',
        tip: 'Say where the finished thing goes: a folder, a site, a repo, an inbox.',
      },
      {
        id: 'back',
        label: 'What comes back to you',
        question: 'Does `prompt` ask the assistant to give the writer a link or a file when the work is finished?',
        tip: 'Say what link or file you expect back.',
      },
    ],
  },
  {
    id: 'closer',
    title: 'Closing line',
    checks: [
      {
        id: 'restate',
        label: 'Restates the goal',
        question: 'Do the closing sentences of `prompt` repeat the main goal that was stated earlier in it?',
        false: 'The goal appears only once, or the ending is about something else.',
        tip: 'End with one sentence that says the goal again.',
      },
      {
        id: 'autonomous',
        label: 'Work alone until done',
        question: 'Does `prompt` tell the assistant to work on its own and not ask the writer for anything until it has finished?',
        tip: 'Close by telling Claude to carry it through on its own, without checking in until it is finished.',
      },
    ],
  },
];

/* Four gentle game-control questions for the guided tutorial only.
   Deliberately separate from BAR_DATA so they never enter SRS, daily sets, or exam packs. */
(function (root) {
  'use strict';
  var guide = 'https://github.com/tomotakacho-boop/docket-dash-ny/blob/main/docs/18-home-and-tutorial.md';
  var questions = [
    {
      id: 'tut-steering', t: 'tutorial', topic: 'Driving controls',
      q: 'Which controls steer the car?', a: 'Left and right arrows (or A and D)',
      d: ['Space and Shift', 'Up and down arrows only', 'The 1 and 2 keys'],
      x: ['Those keys use items and drift.', 'The down arrow brakes; up is not needed for auto-acceleration.', 'Number keys answer questions.'],
      why: 'Steer with ←/→, or A/D on a keyboard.', src: 'Docket Dash tutorial controls', url: guide, lvl: 1
    },
    {
      id: 'tut-drift-release', t: 'tutorial', topic: 'Drifting',
      q: 'What can releasing a charged drift give you?', a: 'A mini-turbo boost',
      d: ['A shield every time', 'An automatic correct answer', 'A longer countdown'],
      x: ['A shield is a separate item.', 'Drifting does not answer docket questions.', 'The tutorial begins with a rolling start.'],
      why: 'Hold Shift or Z while turning; release for a mini-turbo.', src: 'Docket Dash tutorial controls', url: guide, lvl: 1
    },
    {
      id: 'tut-docket-item', t: 'tutorial', topic: 'Docket boxes',
      q: 'How do you earn an item at a docket box?', a: 'Answer the question correctly',
      d: ['Drive through without answering', 'Press Space before the question', 'Finish the lap first'],
      x: ['Crossing the box opens the question.', 'Space uses an item you already hold.', 'The item is earned at the box.'],
      why: 'A correct answer earns the item; a wrong answer gives another chance later.', src: 'Docket Dash item rule', url: guide, lvl: 1
    },
    {
      id: 'tut-use-item', t: 'tutorial', topic: 'Using items',
      q: 'Which key uses a held item?', a: 'Space',
      d: ['H', 'Shift', 'The right arrow'],
      x: ['H hides or shows the controls hint.', 'Shift starts a drift.', 'The right arrow steers right.'],
      why: 'Press Space when your item slot is ready.', src: 'Docket Dash tutorial controls', url: guide, lvl: 1
    }
  ];
  root.DDTutorialQuestions = questions;
  if (typeof module !== 'undefined' && module.exports) module.exports = questions;
})(typeof window !== 'undefined' ? window : globalThis);

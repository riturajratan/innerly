/* Know Your Mind — shared content + scoring.
   Every visible string here is verbatim from knowyourmind.ai (see copy.js for all page copy).
   Designs may regroup and restyle, never add or reword text. */
(function () {
  // name/caption/colour: live report "areaDesign"; short: live report nav; full: live questionnaire dimension.
  // everyday = the homepage "What's on your mind today?" chips that sit closest to each area (design grouping only).
  const AREAS = [
    { id: 'self',     name: 'Self-awareness',      short: 'Self-awareness', full: 'Self-Awareness & Self-Understanding',
      blurb: 'Understanding what is happening within.',      color: '#6284d7', light: '#edf2fd', everyday: ['Feelings', 'Memories'] },
    { id: 'thinking', name: 'Thinking patterns',   short: 'Thoughts',       full: 'Thinking Patterns & Mental Flexibility',
      blurb: 'The stories your mind returns to.',            color: '#9a7cd4', light: '#f3eefb', everyday: ['Overthinking'] },
    { id: 'emotion',  name: 'Emotional balance',   short: 'Emotions',       full: 'Emotional Balance & Response Management',
      blurb: 'Making room between feeling and reacting.',    color: '#4d9e9a', light: '#eaf6f3', everyday: ['Stress', 'Focus'] },
    { id: 'decide',   name: 'Decision-making',     short: 'Decisions',      full: 'Decision-Making & Behavioural Control',
      blurb: 'Moving forward with intention.',               color: '#cd9450', light: '#fcf3e5', everyday: ['Decisions', 'Work', 'Hopes'] },
    { id: 'relate',   name: 'Relationships',       short: 'Relationships',  full: 'Relationships & Social Behaviour',
      blurb: 'Connecting while staying true to yourself.',   color: '#cd8298', light: '#fcf0f4', everyday: ['Relationships'] },
    { id: 'resil',    name: 'Resilience & growth', short: 'Resilience',     full: 'Stress Coping, Resilience & Personal Growth',
      blurb: 'Finding your footing when life shifts.',       color: '#548fa7', light: '#eaf4f8', everyday: ['Rest'] },
  ];

  // [text (live v2 copy), live short label, reverse-worded?]
  const Q = [
    ['When my feelings change, I can usually understand what caused the change.', 'Noticing emotions', 0],
    ['When making a decision, I can tell what influences me more — my feelings or the facts.', 'Feelings & facts', 0],
    ["When I react strongly to something, I often don't understand why.", 'Understanding reactions', 1],
    ['I can recognise when a past experience affects how I react today.', 'Past experiences', 0],
    ['After an argument, I think about what I could have done differently.', 'Reflecting after conflict', 0],
    ['Before jumping to conclusions, I try to understand what actually happened.', 'Checking assumptions', 0],

    ['I keep thinking about past mistakes, even though I know I cannot change them.', 'Returning to the past', 1],
    ["When things don't go as expected, I try to look at the situation differently.", 'Seeing another angle', 0],
    ['When I make a mistake, I keep blaming myself and thinking negatively about it.', 'Self-blame', 1],
    ['I am willing to change my opinion when I learn something new.', 'Revisiting an opinion', 0],
    ["When I'm unsure about what will happen, I often expect the worst.", 'Expecting the worst', 1],
    ['If my first attempt to solve a problem fails, I try another way.', 'Trying another approach', 0],

    ['When I get angry, I try to calm down before reacting.', 'Pausing before reacting', 0],
    ["When I'm upset, I sometimes say or do things I later regret.", 'Regretting a reaction', 1],
    ["When I feel worried or upset, I don't feel the need to fix everything right away.", 'Making room for feelings', 0],
    ['When something upsets me, I find it hard to focus on my daily activities.', 'Refocusing after upset', 1],
    ["When I'm stressed or upset, I do things that help me feel calmer.", 'Finding calm', 0],
    ['When someone upsets me, I can express my feelings without shouting or blaming them.', 'Expressing feelings', 0],

    ['Before making an important decision, I think about how it may affect me and others.', 'Considering the impact', 0],
    ['I make quick decisions and sometimes regret them later.', 'Deciding too quickly', 1],
    ["I put off important decisions because I'm afraid of making the wrong choice.", 'Putting decisions off', 1],
    ["I keep working toward my goals, even when I'm unsure of the result.", 'Acting with uncertainty', 0],
    ['I find it hard to change my decision, even when I think it may be wrong.', 'Changing course', 1],
    ['My daily decisions usually reflect what matters most to me.', 'Following your values', 0],

    ['When I disagree with someone, I try to understand their point of view.', 'Understanding differences', 0],
    ['When someone points out my mistake, I try to defend myself before listening.', 'Listening to feedback', 1],
    ['I can tell others what I need, even when I feel uncomfortable doing so.', 'Expressing your needs', 0],
    ['I often guess why someone acted a certain way without asking them.', 'Checking intentions', 1],
    ["When I realise I've hurt someone, I can admit my mistake.", 'Acknowledging hurt', 0],
    ['I can say no when someone asks me to do something that makes me uncomfortable.', 'Setting boundaries', 0],

    ['When I face a difficult problem, I can usually find a way forward.', 'Finding a next step', 0],
    ['I keep worrying about things, even when I know I cannot control them.', 'Worry outside your control', 1],
    ["When things don't go as planned, I can adjust and move forward.", 'Adapting to change', 0],
    ["When I'm stressed, I find it hard to take care of myself.", 'Caring for yourself', 1],
    ['When I face a difficult situation, I feel comfortable asking for help.', 'Asking for help', 0],
    ['When something goes wrong, I try to learn from it.', 'Learning from setbacks', 0],
  ];

  // reflection = the live "YOUR NEXT REFLECTION" prompt; challenge = live label used when the answer reads as room to grow.
  const REFLECT = [["What happened just before a recent change in how you felt?"], ["Think of one decision. Which feelings and facts influenced it?"], ["Recall a strong reaction. What might have been behind it?", "Difficulty understanding strong reactions"], ["Did a past experience shape a recent response?"], ["After a disagreement, what would you keep or change next time?"], ["What could you ask before reaching a conclusion?"], ["Which thought keeps returning? Is there something you can act on now?"], ["What is one other way to understand a recent disappointment?"], ["What would you say to a friend who made the same mistake?"], ["What new information might change your view?"], ["Which parts of an uncertain situation are facts, and which are predictions?"], ["If your first approach does not work, what else could you try?"], ["What could help you pause during a difficult conversation?"], ["What did you notice just before a reaction you later regretted?"], ["Can you name a feeling without deciding what to do about it yet?"], ["What helps you return to one everyday task after feeling upset?", "Difficulty refocusing after an upset"], ["What has helped you feel calmer in a difficult moment?"], ["How would you describe a feeling using “I feel…”?"], ["Who might be affected by a decision you are considering?"], ["What information would you want before a similar decision?"], ["What is one small part of a delayed decision you could clarify?"], ["What manageable step could you take without knowing every outcome?"], ["What would help you reconsider a choice that no longer fits?", "Difficulty changing course"], ["What matters most to you in your next decision?"], ["What question could help you understand the other person’s view?"], ["What could you ask before responding to feedback?", "Defending yourself before hearing feedback"], ["What is one need you would like to put into words?"], ["Is there an assumption you could check by asking the person?", "Assuming what someone meant"], ["What would taking responsibility sound like in a recent disagreement?"], ["What is a respectful way to say no to something uncomfortable?"], ["Which part of a current challenge feels manageable?"], ["What is within your control today, and what is outside it?"], ["What alternative could you explore when a plan changes?"], ["Which everyday need would you like to make room for today?", "Difficulty with self-care under stress"], ["Who could you ask for a specific kind of help?"], ["What is one thing a difficult experience taught you?"]];
  const QUESTIONS = Q.map((q, i) => ({
    n: i + 1, text: q[0], label: q[1], reverse: !!q[2],
    area: Math.floor(i / 6), slot: i % 6,
    reflection: REFLECT[i][0], challenge: REFLECT[i][1] || null,
  }));

  const SCALE = ['Never', 'Rarely', 'Sometimes', 'Often', 'Almost Always'];
  const SKIP = 'Not Applicable / Prefer to Skip';

  // 0 Never · 1 Rarely · 2 Sometimes · 3 Often · 4 Almost Always
  // Live fictional samples (sample-report.mjs). "everyday" = the live homepage preview (20 / 10 / 6).
  // No visible names: the live site only calls these "Fictional sample".
  const SAMPLES = {
    everyday:  { v: [0,1,2,3,4,2, 3,2,1,4,1,3, 2,3,1,2,4,3, 4,1,2,3,2,4, 3,1,2,2,4,3, 2,3,4,1,3,4] },
    sometimes: { v: [2,2,1,2,3,2, 2,2,1,2,3,2, 2,2,1,2,3,2, 2,2,1,2,3,2, 2,2,1,2,3,2, 2,2,1,2,3,2] },
    varied:    { v: [4,0,3,1,4,0, 0,4,1,3,0,4, 4,1,0,3,1,4, 1,4,0,4,3,0, 4,0,4,1,0,3, 0,4,1,4,0,3] },
  };

  // strength | sometimes | grow
  function classify(qIndex, v) {
    if (v == null || v === 'skip') return null;
    if (v === 2) return 'sometimes';
    const high = v >= 3;
    const good = QUESTIONS[qIndex].reverse ? !high : high;
    return good ? 'strength' : 'grow';
  }

  function summarize(values) {
    const out = { strength: 0, sometimes: 0, grow: 0 };
    values.forEach((v, i) => { const c = classify(i, v); if (c) out[c]++; });
    return out;
  }

  // The most intense "room to grow" answer picks the live "YOUR NEXT REFLECTION" prompt.
  // Returns { q, area, label, reflection } (title/a kept as aliases for older callers).
  function nextStep(values) {
    let best = null, bestIntensity = -1;
    values.forEach((v, i) => {
      if (classify(i, v) !== 'grow') return;
      const intensity = QUESTIONS[i].reverse ? v : 4 - v;
      if (intensity > bestIntensity) { best = i; bestIntensity = intensity; }
    });
    if (best == null) best = values.findIndex((v, i) => classify(i, v) === 'sometimes');
    if (best == null || best < 0) best = 0;
    const q = QUESTIONS[best];
    const label = classify(best, values[best]) === 'grow' && q.challenge ? q.challenge : q.label;
    return { q: best, area: q.area, label, reflection: q.reflection, title: label, a: q.reflection };
  }

  /* Geometry: six petals × six dots. Slot 0 sits nearest the centre, slots 1–2 in the
     middle row, slots 3–5 on the outer row — each area reads as one petal. */
  function wheelPoint(qIndex, R) {
    const q = QUESTIONS[qIndex];
    const base = -90 + q.area * 60;
    const rows = [[0.36, [0]], [0.6, [-10.5, 10.5]], [0.86, [-15, 0, 15]]];
    const row = q.slot === 0 ? 0 : q.slot < 3 ? 1 : 2;
    const idx = q.slot === 0 ? 0 : q.slot < 3 ? q.slot - 1 : q.slot - 3;
    const r = rows[row][0] * R;
    const a = (base + rows[row][1][idx]) * Math.PI / 180;
    return { x: Math.cos(a) * r, y: Math.sin(a) * r };
  }
  function areaLabelPoint(areaIndex, R) {
    const a = (-90 + areaIndex * 60) * Math.PI / 180;
    return { x: Math.cos(a) * R, y: Math.sin(a) * R, angle: -90 + areaIndex * 60 };
  }

  // Storage that never throws (private mode, blocked storage, previews).
  const store = {
    get(k) { try { return JSON.parse(localStorage.getItem(k)); } catch (e) { return null; } },
    set(k, v) { try { localStorage.setItem(k, JSON.stringify(v)); } catch (e) {} },
    del(k) { try { localStorage.removeItem(k); } catch (e) {} },
  };

  window.KYM = { AREAS, QUESTIONS, SCALE, SKIP, SAMPLES, classify, summarize, nextStep, wheelPoint, areaLabelPoint, store };
})();

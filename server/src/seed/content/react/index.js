// React Curriculum Master Assembly
// Exports { subject, topics } matching the HttpTechNex schema

const roadmapOverview = require('./roadmapOverview');
const phase0_part1 = require('./phase0_part1');
const phase0_part2 = require('./phase0_part2');
const phase1_part1 = require('./phase1_part1');
const phase1_part2 = require('./phase1_part2');
const phasesPreview = require('./phasesPreview');

const subject = {
  name: 'React',
  description: 'Master React 18 and 19 from JavaScript prerequisites to concurrent features, modern hooks, ecosystem architecture, and interview machine-coding mastery.',
  icon: 'globe',
  color: '#61DAFB',
  order: 4,
  hasRoadmap: true,
  hasCheatsheet: true,
};

// Combine all structured topics sequentially
const topics = [
  roadmapOverview,
  ...phase0_part1,
  ...phase0_part2,
  ...phase1_part1,
  ...phase1_part2,
  ...phasesPreview,
];

// Re-assign accurate sequential order to topics
topics.forEach((topic, idx) => {
  topic.order = idx + 1;
});

module.exports = {
  subject,
  topics,
};


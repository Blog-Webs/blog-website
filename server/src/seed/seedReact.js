/**
 * Dedicated React Subject & React Roadmap Seeder
 * Upserts React Subject tree (Topics, Tracks, Chapters) and React Roadmap DomainConfig in MongoDB.
 * Safe & Idempotent: supports --dry-run mode.
 * Run: node server/src/seed/seedReact.js [--dry-run]
 */

require('dotenv').config({ path: require('path').join(__dirname, '../../.env') });
const mongoose = require('mongoose');
const connectDB = require('../config/db');
const { mkSlug, extractHeadings } = require('./helpers');
const { Subject, Chapter } = require('../models');
const DomainConfig = require('../modules/roadmap/models/DomainConfig');

const reactContent = require('./content/react');

const REACT_ROADMAP_DOMAIN = {
  key: 'engineering.react_developer',
  displayName: 'Frontend & React Developer',
  parentDomain: 'engineering',
  icon: '⚛️',
  sortOrder: 4,
  careerGoals: [
    { key: 'frontend_developer', label: 'Frontend / React Developer', roadmapType: 'placement', prioritySkills: ['javascript_es6', 'react_fundamentals', 'react_hooks', 'state_management', 'performance'] },
    { key: 'fullstack_react', label: 'Full-Stack React Engineer', roadmapType: 'skill', prioritySkills: ['react_fundamentals', 'nextjs', 'node_express', 'mongodb', 'rest_apis'] },
    { key: 'meta_frontend_certified', label: 'Meta Certified Frontend Specialist', roadmapType: 'certification', prioritySkills: ['react_fundamentals', 'ui_ux', 'testing', 'version_control'] },
  ],
  requiredSkills: [
    { key: 'javascript_es6', label: 'Modern JavaScript (ES6+)', category: 'core', assessable: true, proficiencyThreshold: 75 },
    { key: 'react_fundamentals', label: 'React Fundamentals (JSX, Props, State, Keys)', category: 'core', assessable: true, proficiencyThreshold: 75 },
    { key: 'react_hooks', label: 'React Hooks (useState, useEffect, custom)', category: 'core', assessable: true, proficiencyThreshold: 70 },
    { key: 'state_management', label: 'State Management (Context, Redux, Zustand)', category: 'core', assessable: true, proficiencyThreshold: 65 },
    { key: 'routing', label: 'Client-Side Routing (React Router)', category: 'core', assessable: true, proficiencyThreshold: 65 },
    { key: 'performance', label: 'React Performance Optimization & Memoization', category: 'advanced', assessable: true, proficiencyThreshold: 60 },
  ],
  certifications: ['Meta Front-End Developer Professional Certificate', 'OpenJS Node.js Application Developer'],
  industryKeywords: ['React', 'Next.js', 'Redux', 'Hooks', 'TypeScript', 'Tailwind', 'Frontend'],
};

async function seedReact() {
  const isDryRun = process.argv.includes('--dry-run');

  if (isDryRun) {
    console.log('🔍 [DRY RUN] Simulating React Subject & Roadmap Seeding...\n');
  } else {
    await connectDB();
    console.log('🌱 Seeding React Subject & React Roadmap into MongoDB...\n');
  }

  // 1. Seed Subject
  const slug = mkSlug(reactContent.subject.name); // 'react'
  console.log(`📌 Subject Slug: "${slug}"`);

  let subjectId = null;
  if (!isDryRun) {
    const subject = await Subject.findOneAndUpdate(
      { slug },
      { ...reactContent.subject, slug },
      { upsert: true, new: true }
    );
    subjectId = subject._id;
    console.log(`✅ Subject Upserted: ${subject.name} (ID: ${subject._id})`);

    // Clean existing chapters for this subject to ensure fresh numbers
    await Chapter.deleteMany({ subject: subject._id });
  } else {
    console.log(`[DRY RUN] Would upsert Subject: ${reactContent.subject.name} with slug: ${slug}`);
  }

  let chapterCount = 0;
  for (const topicData of reactContent.topics) {
    console.log(`  └─ Topic: ${topicData.name}`);
    for (const trackData of topicData.tracks) {
      for (const chapData of trackData.chapters) {
        chapterCount++;
        const chapSlug = mkSlug(chapData.title);

        if (!isDryRun) {
          await Chapter.create({
            subject: subjectId,
            chapterNumber: chapterCount,
            title: chapData.title,
            slug: chapSlug,
            content: chapData.content,
            headings: extractHeadings(chapData.content),
            codeSnippets: chapData.codeSnippets || [],
            isFreePreview: !!chapData.isFreePreview,
            estimatedMinutes: chapData.estimatedMinutes || 15,
            order: chapterCount - 1,
            externalLinks: chapData.externalLinks || [],
          });
        }
        console.log(`     [Ch ${chapterCount}] ${chapData.title} -> /learn/${slug}/${chapSlug}`);
      }
    }
  }

  console.log(`\n✅ ${isDryRun ? 'Simulated' : 'Created'} ${chapterCount} React Chapters.`);

  // 2. Seed React Roadmap DomainConfig
  if (!isDryRun) {
    const domain = await DomainConfig.findOneAndUpdate(
      { key: REACT_ROADMAP_DOMAIN.key },
      { $set: REACT_ROADMAP_DOMAIN },
      { upsert: true, new: true }
    );
    console.log(`✅ React Roadmap Domain Config Upserted: ${domain.displayName} (${domain.key})`);
    console.log('\n🎉 React Content & Roadmap seeding complete!');
    await mongoose.disconnect();
    process.exit(0);
  } else {
    console.log(`[DRY RUN] Would upsert DomainConfig: ${REACT_ROADMAP_DOMAIN.displayName}`);
    console.log('\n🎉 Dry-run validation passed without errors!');
  }
}

if (require.main === module) {
  seedReact().catch((err) => {
    console.error('❌ Seeding failed:', err);
    process.exit(1);
  });
}

module.exports = seedReact;


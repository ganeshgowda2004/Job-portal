#!/usr/bin/env node

const fs = require('fs');
const path = require('path');
const mongoose = require('mongoose');
const dotenv = require('dotenv');

dotenv.config({ path: path.join(__dirname, '..', '.env') });

// Manage our own DB connection instead of using app's connectDB
const User = require('../src/models/user');
const Job = require('../src/models/job');
const Application = require('../src/models/application');

function csvEscape(value) {
  if (value === null || value === undefined) return '';
  const str = String(value);
  if (/[",\n]/.test(str)) {
    return '"' + str.replace(/"/g, '""') + '"';
  }
  return str;
}

function toCSV(rows) {
  return rows.map(row => row.map(csvEscape).join(',')).join('\n');
}

async function generateUsersCSV() {
  const users = await User.find().lean();
  const header = ['id', 'username', 'email', 'role'];
  const rows = [header];
  for (const u of users) {
    rows.push([u._id, u.username, u.email, u.role]);
  }
  return toCSV(rows);
}

async function generateJobsCSV() {
  const jobs = await Job.find().populate('postedBy', 'username email').lean();
  const header = ['id', 'title', 'company', 'location', 'jobType', 'postedByUsername', 'postedByEmail', 'createdAt', 'updatedAt'];
  const rows = [header];
  for (const j of jobs) {
    rows.push([
      j._id,
      j.title,
      j.company,
      j.location,
      j.jobType,
      j.postedBy?.username || '',
      j.postedBy?.email || '',
      j.createdAt || '',
      j.updatedAt || '',
    ]);
  }
  return toCSV(rows);
}

async function generateApplicationsCSV() {
  const apps = await Application.find()
    .populate('applicant', 'username email')
    .populate('job', 'title company location jobType postedBy')
    .lean();

  const header = [
    'id',
    'jobId',
    'jobTitle',
    'company',
    'location',
    'jobType',
    'applicantUsername',
    'applicantEmail',
    'status',
    'appliedAt',
    'resumeUrl',
  ];
  const rows = [header];
  for (const a of apps) {
    rows.push([
      a._id,
      a.job?._id || '',
      a.job?.title || '',
      a.job?.company || '',
      a.job?.location || '',
      a.job?.jobType || '',
      a.applicant?.username || '',
      a.applicant?.email || '',
      a.status,
      a.appliedAt,
      a.resumeUrl || '',
    ]);
  }
  return toCSV(rows);
}

async function main() {
  const headersOnly = process.argv.includes('--headers-only');
  const outDir = path.join(__dirname, '..', 'reports');
  if (!fs.existsSync(outDir)) fs.mkdirSync(outDir, { recursive: true });

  if (!headersOnly) {
    const mongoUri = process.env.MONGO_URI;
    if (!mongoUri) {
      throw new Error('MONGO_URI is not set. Provide it via backend/.env');
    }
    await mongoose.connect(mongoUri, { useNewUrlParser: true, useUnifiedTopology: true });
  }

  const timestamp = new Date().toISOString().replace(/[:.]/g, '-');

  let files;
  if (headersOnly) {
    const usersHeader = ['id', 'username', 'email', 'role'];
    const jobsHeader = ['id', 'title', 'company', 'location', 'jobType', 'postedByUsername', 'postedByEmail', 'createdAt', 'updatedAt'];
    const appsHeader = ['id', 'jobId', 'jobTitle', 'company', 'location', 'jobType', 'applicantUsername', 'applicantEmail', 'status', 'appliedAt', 'resumeUrl'];
    files = [
      { name: `users-${timestamp}.csv`, content: toCSV([usersHeader]) },
      { name: `jobs-${timestamp}.csv`, content: toCSV([jobsHeader]) },
      { name: `applications-${timestamp}.csv`, content: toCSV([appsHeader]) },
    ];
  } else {
    files = [
      { name: `users-${timestamp}.csv`, content: await generateUsersCSV() },
      { name: `jobs-${timestamp}.csv`, content: await generateJobsCSV() },
      { name: `applications-${timestamp}.csv`, content: await generateApplicationsCSV() },
    ];
  }

  for (const f of files) {
    const fp = path.join(outDir, f.name);
    fs.writeFileSync(fp, f.content, 'utf8');
    console.log(`Wrote ${fp}`);
  }

  if (!headersOnly) {
    await mongoose.connection.close();
  }
}

main().catch(async (err) => {
  console.error('Report generation failed:', err);
  try { await mongoose.connection.close(); } catch {}
  process.exit(1);
});

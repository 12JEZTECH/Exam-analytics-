import {bootstrap} from './bootstrap.js';
import {mountSchool} from './school.js';
import {consolidate,improvement,bestSeven} from './assessment.js';
import {readFile} from 'node:fs/promises';
import express from 'express';import helmet from 'helmet';import pg from 'pg';import {percentage,rubric} from './grading.js';
const app=express();app.use(helmet());app.use(express.json({limit:'16kb'}));app.use(express.static('public'));
const pool=process.env.DATABASE_URL?new pg.Pool({connectionString:process.env.DATABASE_URL}):null;
app.get('/api/health',async(req,res)=>{try{if(!pool)return res.status(503).json({status:'database not configured'});await pool.query('SELECT 1');res.json({status:'ok'})}catch{res.status(503).json({status:'database unavailable'})}});
app.post('/api/demo/grade',(req,res)=>{try{const p=percentage(req.body.score,req.body.max);res.json({percentage:p,rubric:rubric(p),policy:'Illustrative, not verified KNEC policy'})}catch{res.status(400).json({error:'Invalid score or maximum'})}});
app.post('/api/demo/consolidate',(req,res)=>{try{res.json({percentage:consolidate(req.body.parts)})}catch{res.status(400).json({error:'Invalid components'})}});
app.post('/api/demo/improvement',(req,res)=>{const {current,previous}=req.body;if(![current,previous].every(x=>Number.isFinite(x)&&x>=0&&x<=100))return res.status(400).json({error:'Invalid percentages'});res.json({change:improvement(current,previous)})});
app.post('/api/demo/best-seven',(req,res)=>{try{res.json({points:bestSeven(req.body.points),policy:'Generic calculation, not official KCSE grading'})}catch{res.status(400).json({error:'Seven valid subject points required'})}});
mountSchool(app,pool);
if(pool){const client=await pool.connect();try{await client.query('BEGIN');await client.query('SELECT pg_advisory_xact_lock(7348201)');await client.query(await readFile(new URL('./db/001_core.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/002_analytics.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/003_auth.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/004_academic.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/005_assessments.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/006_international.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/007_submission.sql',import.meta.url),'utf8'));await client.query(await readFile(new URL('./db/008_review.sql',import.meta.url),'utf8'));await client.query('COMMIT');console.log('Core migration applied')}catch(e){await client.query('ROLLBACK');throw e}finally{client.release()}}
if(pool)await bootstrap(pool);
app.listen(process.env.PORT||4000,'0.0.0.0');
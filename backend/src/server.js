require('dotenv').config();
const express=require('express'), cors=require('cors'), helmet=require('helmet'), bcrypt=require('bcryptjs'), jwt=require('jsonwebtoken');
const {z}=require('zod'); const {pool,query}=require('./db'); const {auth,tenant,allow}=require('./middleware');
const app=express(); app.use(helmet()); app.use(cors({origin:process.env.CORS_ORIGIN?.split(',')||'http://localhost:3001'})); app.use(express.json({limit:'1mb'}));
const asyncRoute=fn=>(req,res,next)=>Promise.resolve(fn(req,res,next)).catch(next);
app.get('/api/v1/health',asyncRoute(async(req,res)=>{await query('SELECT 1');res.json({status:'ok',database:'connected'});}));
app.post('/api/v1/auth/register',asyncRoute(async(req,res)=>{
 const s=z.object({name:z.string().min(2),email:z.string().email(),password:z.string().min(10),organization:z.string().min(2)}).parse(req.body);
 const email=s.email.toLowerCase(); const exists=await query('SELECT id FROM users WHERE email=$1',[email]); if(exists.rowCount) return res.status(409).json({error:'Email already registered'});
 const client=await pool.connect(); try { await client.query('BEGIN');
 const u=await client.query('INSERT INTO users(name,email,password_hash) VALUES($1,$2,$3) RETURNING id,name,email',[s.name,email,await bcrypt.hash(s.password,12)]);
 const o=await client.query('INSERT INTO organizations(name,slug) VALUES($1,$2) RETURNING id,name',[s.organization,s.organization.toLowerCase().replace(/[^a-z0-9]+/g,'-')+'-'+Date.now()]);
 await client.query('INSERT INTO memberships(user_id,organization_id,role) VALUES($1,$2,$3)',[u.rows[0].id,o.rows[0].id,'owner']);
 await client.query('COMMIT'); const token=jwt.sign({userId:u.rows[0].id,email,orgId:o.rows[0].id,role:'owner'},process.env.JWT_SECRET,{expiresIn:'2h'});
 res.status(201).json({token,user:u.rows[0],organization:o.rows[0]});
 } catch(e){await client.query('ROLLBACK');throw e;} finally{client.release();}
}));
app.post('/api/v1/auth/login',asyncRoute(async(req,res)=>{
 const s=z.object({email:z.string().email(),password:z.string()}).parse(req.body);
 const r=await query('SELECT u.id,u.name,u.email,u.password_hash,m.organization_id,m.role FROM users u JOIN memberships m ON m.user_id=u.id WHERE u.email=$1 ORDER BY m.created_at LIMIT 1',[s.email.toLowerCase()]);
 if(!r.rowCount || !(await bcrypt.compare(s.password,r.rows[0].password_hash))) return res.status(401).json({error:'Invalid credentials'});
 const u=r.rows[0], token=jwt.sign({userId:u.id,email:u.email,orgId:u.organization_id,role:u.role},process.env.JWT_SECRET,{expiresIn:'2h'});
 res.json({token,user:{id:u.id,name:u.name,email:u.email,role:u.role},organizationId:u.organization_id});
}));
app.use('/api/v1',auth,tenant);
app.get('/api/v1/me',(req,res)=>res.json({user:req.user}));
app.get('/api/v1/projects',asyncRoute(async(req,res)=>{const r=await query('SELECT * FROM projects WHERE organization_id=$1 ORDER BY created_at DESC',[req.orgId]);res.json(r.rows);}));
app.post('/api/v1/projects',allow('owner','admin','manager'),asyncRoute(async(req,res)=>{
 const s=z.object({name:z.string().min(2),description:z.string().optional()}).parse(req.body);
 const r=await query('INSERT INTO projects(name,description,status,organization_id) VALUES($1,$2,$3,$4) RETURNING *',[s.name,s.description||'', 'active',req.orgId]);res.status(201).json(r.rows[0]);
}));
app.get('/api/v1/tasks',asyncRoute(async(req,res)=>{const r=await query('SELECT * FROM tasks WHERE organization_id=$1 ORDER BY created_at DESC LIMIT 200',[req.orgId]);res.json(r.rows);}));
app.post('/api/v1/tasks',allow('owner','admin','manager','member'),asyncRoute(async(req,res)=>{
 const s=z.object({title:z.string().min(2),description:z.string().optional(),project_id:z.coerce.number().int().positive().optional(),priority:z.enum(['low','medium','high','urgent']).default('medium')}).parse(req.body);
 if(s.project_id){const p=await query('SELECT id FROM projects WHERE id=$1 AND organization_id=$2',[s.project_id,req.orgId]);if(!p.rowCount)return res.status(404).json({error:'Project not found'});}
 const r=await query('INSERT INTO tasks(title,description,project_id,priority,completed,done,organization_id) VALUES($1,$2,$3,$4,false,false,$5) RETURNING *',[s.title,s.description||'',s.project_id||null,s.priority,req.orgId]);res.status(201).json(r.rows[0]);
}));
app.patch('/api/v1/tasks/:id',asyncRoute(async(req,res)=>{
 const s=z.object({title:z.string().min(2).optional(),completed:z.boolean().optional(),priority:z.enum(['low','medium','high','urgent']).optional()}).refine(x=>Object.keys(x).length>0).parse(req.body);
 const r=await query('UPDATE tasks SET title=COALESCE($1,title),completed=COALESCE($2,completed),done=COALESCE($2,done),priority=COALESCE($3,priority) WHERE id=$4 AND organization_id=$5 RETURNING *',[s.title??null,s.completed??null,s.priority??null,req.params.id,req.orgId]);
 if(!r.rowCount)return res.status(404).json({error:'Task not found'}); res.json(r.rows[0]);
}));
app.delete('/api/v1/tasks/:id',allow('owner','admin','manager'),asyncRoute(async(req,res)=>{const r=await query('DELETE FROM tasks WHERE id=$1 AND organization_id=$2 RETURNING id',[req.params.id,req.orgId]);if(!r.rowCount)return res.status(404).json({error:'Task not found'});res.status(204).end();}));
app.get('/api/v1/members',asyncRoute(async(req,res)=>{const r=await query('SELECT u.id,u.name,u.email,m.role FROM memberships m JOIN users u ON u.id=m.user_id WHERE m.organization_id=$1',[req.orgId]);res.json(r.rows);}));
app.post('/api/v1/invitations',allow('owner','admin'),asyncRoute(async(req,res)=>{const s=z.object({email:z.string().email(),role:z.enum(['admin','manager','member']).default('member')}).parse(req.body);const r=await query('INSERT INTO invitations(organization_id,email,role,token,expires_at) VALUES($1,$2,$3,encode(gen_random_bytes(24),\'hex\'),now()+interval \'7 days\') RETURNING id,email,role,expires_at',[req.orgId,s.email,s.role]);res.status(201).json(r.rows[0]);}));
app.get('/api/v1/activity',asyncRoute(async(req,res)=>{const r=await query('SELECT * FROM activity_logs WHERE organization_id=$1 ORDER BY created_at DESC LIMIT 100',[req.orgId]);res.json(r.rows);}));
app.use((err,req,res,next)=>{if(err instanceof z.ZodError)return res.status(400).json({error:'Validation failed',details:err.errors});console.error(err);res.status(500).json({error:'Internal server error'});});
const port=process.env.PORT||5000; app.listen(port,()=>console.log(`WorkSphere API listening on ${port}`));

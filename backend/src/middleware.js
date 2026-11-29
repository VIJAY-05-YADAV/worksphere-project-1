const jwt = require('jsonwebtoken');
function auth(req,res,next) {
  const token = (req.headers.authorization || '').replace(/^Bearer\s+/i,'');
  if (!token) return res.status(401).json({error:'Authentication required'});
  try { req.user = jwt.verify(token, process.env.JWT_SECRET); next(); }
  catch { return res.status(401).json({error:'Invalid or expired token'}); }
}
function tenant(req,res,next) {
  const orgId = req.headers['x-organization-id'] || req.user.orgId;
  if (!orgId || String(orgId) !== String(req.user.orgId)) return res.status(403).json({error:'Organization access denied'});
  req.orgId = orgId; next();
}
function allow(...roles) { return (req,res,next) => roles.includes(req.user.role) ? next() : res.status(403).json({error:'Insufficient role'}); }
module.exports = {auth,tenant,allow};

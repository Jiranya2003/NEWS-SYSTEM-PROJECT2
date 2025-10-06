const jwt = require('jsonwebtoken');

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  // authHeader จะเป็นรูปแบบ "Bearer tokenstring"
  const token = authHeader && authHeader.split(' ')[1];

  if (!token) return res.status(401).json({ message: 'Access token missing' });

  jwt.verify(token, process.env.JWT_SECRET, (err, user) => {
    if (err) return res.status(403).json({ message: 'Invalid token' });
    req.user = user;    // user จะมี userId, username, roleId ตามที่เราระบุตอน sign token
    next();
  });
}

module.exports = authenticateToken;
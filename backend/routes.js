const express = require('express');
const router = express.Router();
const jwt = require('jsonwebtoken');
const bcrypt = require('bcryptjs');
const { User, Failure, Report, Log, EmailSettings, EmailTemplate, Otp } = require('./models');
const nodemailer = require('nodemailer');

const JWT_SECRET = process.env.JWT_SECRET || 'secret_key_change_me';

// --- Helper Functions ---
const generateOtp = () => Math.floor(100000 + Math.random() * 900000).toString(); // 6 digit OTP

const sendEmail = async (to, subject, html) => {
  const settings = await EmailSettings.findOne();
  if (!settings) return false;
  
  if (settings.demoMode) return { demo: true };

  try {
    const transporter = nodemailer.createTransport({
      host: settings.host,
      port: settings.port,
      secure: settings.secure,
      auth: { user: settings.user, pass: settings.pass }
    });
    await transporter.sendMail({ from: "no-reply@dotli.me", to:to, subject:subject,html: html });
    return { success: true };
  } catch (e) {
    console.error("SMTP Error", e);
    return { error: e.message };
  }
};

// --- Middleware ---
const auth = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (!token) return res.status(401).json({ message: 'No token' });
  try {
    const decoded = jwt.verify(token, JWT_SECRET);
    req.user = await User.findById(decoded.id);
    if (!req.user || req.user.status === 'banned') throw new Error();
    next();
  } catch (e) {
    res.status(401).json({ message: 'Invalid token' });
  }
};

// Allows guests, but attaches user if token is valid
const softAuth = async (req, res, next) => {
  const token = req.headers['authorization']?.split(' ')[1];
  if (token) {
    try {
      const decoded = jwt.verify(token, JWT_SECRET);
      req.user = await User.findById(decoded.id);
    } catch (e) {
      // Invalid token, treat as guest
    }
  }
  next();
};

const admin = (req, res, next) => {
  if (req.user && req.user.role === 'admin') next();
  else res.status(403).json({ message: 'Admin access required' });
};

const logAction = async (action, user, details, type = 'info') => {
  await Log.create({ action, user, details, type });
};

// --- AUTH ROUTES ---

router.post('/auth/login', async (req, res) => {
  const { username, password } = req.body;
  const user = await User.findOne({ $or: [{ username }, { email: username }] });
  
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(400).json({ message: 'Invalid credentials' });
  }
  if (user.status === 'banned') return res.status(403).json({ message: 'Account banned' });
  
  const token = jwt.sign({ id: user._id }, JWT_SECRET, { expiresIn: '7d' });
  await logAction('User Login', user.username, 'Logged in successfully', 'success');
  res.json({ token, success: true });
});

router.post('/auth/signup-otp', async (req, res) => {
  const { email } = req.body;
  
  // Clean up old OTPs for this email
  await Otp.deleteMany({ email });

  const otpCode = generateOtp();
  await Otp.create({ email, otp: otpCode });

  const result = await sendEmail(email,"Signing up OTP", `<!doctype html><html> <body style=" font-family: Arial, sans-serif; background: #0d1117; padding: 32px; color: #e5e7eb; "> <div style=" max-width: 420px; margin: auto; background: #111827; padding: 28px; border-radius: 12px; border: 1px solid #1f2937; box-shadow: 0 0 20px rgba(0,0,0,0.4); " > <h2 style=" margin: 0 0 10px 0; font-size: 28px; color: #d1d5db; text-align:center; "> Dot<span style="color:#a3ff2f">Lime</span> </h2> <p style="color: #9ca3af; line-height: 1.5; margin: 0 0 18px 0;"> Use the OTP below to Sign up. </p> <div style=" font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px 0; border-radius: 8px; background: #0f172a; color: #a3ff2f; /* lime accent */ border: 1px solid #1a2a3a; ">  ${otpCode} </div> <p style=" color: #6b7280; font-size: 13px; margin-top: 20px; "> If you did not request this, please ignore this email. </p> </div> </body></html>`);
  
  if (result && result.demo) {
    return res.json({ success: true, message: `DEMO MODE: OTP is ${otpCode}`, demo: true });
  }
  
  if (result && result.error) {
    return res.status(500).json({ message: 'Failed to send email. SMTP Error.' });
  }

  // Fallback if no settings (treat as demo or success depending on requirement, usually success if testing)
  // If result is false (no settings), we return success with OTP for testing
  if (result === false) {
     return res.json({ success: true, message: `OTP Generated (No SMTP): ${otpCode}`, demo: true });
  }
  
  res.json({ success: true, message: 'Code sent to email' });
});

router.post('/auth/signup-verify', async (req, res) => {
  const { email, otp, username, password } = req.body;
  
  const otpRecord = await Otp.findOne({ email, otp });
  if (!otpRecord) return res.status(400).json({ message: 'Invalid or expired OTP' });
  
  const exists = await User.findOne({ $or: [{email}, {username}] });
  if(exists) return res.status(400).json({ message: 'User exists' });

  const hashedPassword = await bcrypt.hash(password, 10);
  const newUser = await User.create({ username, email, password: hashedPassword });
  
  await Otp.deleteMany({ email }); // Clear OTPs
  
  const token = jwt.sign({ id: newUser._id }, JWT_SECRET, { expiresIn: '7d' });
  await logAction('User Signup', username, 'New account created', 'success');
  res.json({ success: true, token });
});

router.post('/auth/check-username', async (req, res) => {
  const exists = await User.findOne({ username: req.body.username });
  res.json({ available: !exists });
});

router.post('/auth/forgot-password', async (req, res) => {
  const { identifier } = req.body;
  const user = await User.findOne({ $or: [{email: identifier}, {username: identifier}] });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  // Clean up old OTPs
  await Otp.deleteMany({ email: user.email });

  const otpCode = generateOtp();
  await Otp.create({ email: user.email, otp: otpCode });

  const result = await sendEmail(user.email, "Password Reset OTP",`<!doctype html><html> <body style=" font-family: Arial, sans-serif; background: #0d1117; padding: 32px; color: #e5e7eb; "> <div style=" max-width: 420px; margin: auto; background: #111827; padding: 28px; border-radius: 12px; border: 1px solid #1f2937; box-shadow: 0 0 20px rgba(0,0,0,0.4); " > <h2 style=" margin: 0 0 10px 0; font-size: 28px; color: #d1d5db; text-align:center; "> Dot<span style="color:#a3ff2f">Lime</span> </h2> <p style="color: #9ca3af; line-height: 1.5; margin: 0 0 18px 0;"> Use the OTP below to Reset password. </p> <div style=" font-size: 32px; font-weight: bold; letter-spacing: 6px; text-align: center; padding: 16px 0; border-radius: 8px; background: #0f172a; color: #a3ff2f; /* lime accent */ border: 1px solid #1a2a3a; ">  ${otpCode} </div> <p style=" color: #6b7280; font-size: 13px; margin-top: 20px; "> If you did not request this, please ignore this email. </p> </div> </body></html>`);

  if (result && result.demo) {
     return res.json({ success: true, message: `DEMO MODE: OTP is ${otpCode}`, demo: true });
  }

  if (result === false) {
     return res.json({ success: true, message: `OTP Generated (No SMTP): ${otpCode}`, demo: true });
  }

  res.json({ success: true, message: "OTP sent to email" });
});

router.post('/auth/forgot-username', async (req, res) => {
  const { email } = req.body;
  const user = await User.findOne({ email });
  if (!user) return res.status(404).json({ success: false, message: "Email not found" });
  
  res.json({ success: true, username: user.username });
});

router.post('/auth/reset-password', async (req, res) => {
  const { identifier, otp, newPassword } = req.body;
  
  const user = await User.findOne({ $or: [{email: identifier}, {username: identifier}] });
  if (!user) return res.status(404).json({ success: false, message: "User not found" });

  const otpRecord = await Otp.findOne({ email: user.email, otp });
  if (!otpRecord) return res.status(400).json({ success: false, message: "Invalid or expired OTP" });
  
  const serverHash = await bcrypt.hash(newPassword, 10);
  user.password = serverHash;
  await user.save();
  
  await Otp.deleteMany({ email: user.email });

  await logAction('Password Reset', user.username, 'User reset their password', 'warning');
  res.json({ success: true, message: "Password updated" });
});

router.get('/auth/me', auth, (req, res) => {
  const unread = req.user.notifications ? req.user.notifications.filter(n => !n.read).length : 0;
  res.json({ 
    username: req.user.username, 
    role: req.user.role, 
    theme: req.user.theme,
    notifications: unread 
  });
});

router.post('/auth/theme', auth, async (req, res) => {
  req.user.theme = req.user.theme === 'dark' ? 'light' : 'dark';
  await req.user.save();
  res.json({ success: true });
});

// --- CONTENT ROUTES ---

router.get('/failures', async (req, res) => {
  const { offset = 0, search, filter } = req.query;
  const query = {};
  if (filter) query.field = filter;
  if (search) {
    const regex = new RegExp(search, 'i');
    query.$or = [
      { title: regex },
      { tags: regex },
      { originalGoal: regex }
    ];
  }

  const total = await Failure.countDocuments(query);
  const items = await Failure.find(query)
    .sort({ date: -1 })
    .skip(Number(offset))
    .limit(10)
    .select('title content originalGoal timeTaken costTaken thanksCount field author anonymous date isLocked'); 
  
  const formatted = items.map(i => ({
    id: i._id,
    title: i.title,
    originalGoal: i.originalGoal,
    // Increased snippet length to 500 chars (~100 words)
    snippet: i.content ? i.content.substring(0, 500).replace(/<[^>]*>?/gm, '') + '...' : '',
    timeSaved: i.timeTaken,
    costSaved: i.costTaken,
    thanksCount: i.thanksCount,
    field: i.field,
    author: i.anonymous ? 'Anonymous' : i.author,
    date: i.date,
    isLocked: i.isLocked
  }));

  res.json({ items: formatted, total });
});

router.get('/failures/:id', softAuth, async (req, res) => {
  const post = await Failure.findById(req.params.id);
  if (!post) return res.status(404).json({ message: 'Not found' });

  const userId = req.user ? req.user._id.toString() : null;
  const isAuthor = userId && post.authorId && post.authorId.toString() === userId;
  const isAdmin = req.user && req.user.role === 'admin';
  // Check if unlocked for user
  const isUnlocked = userId && post.unlockedFor && post.unlockedFor.some(uid => uid.toString() === userId);
  
  const hasAccess = !post.isLocked || isAuthor || isAdmin || isUnlocked;
  const hasThanked = req.user ? post.thanksGivenBy.includes(req.user.username) : false;

  const responseData = {
    id: post._id,
    title: post.title,
    field: post.field,
    author: post.anonymous ? 'Anonymous' : post.author,
    date: post.date,
    timeSaved: post.timeTaken,
    costSaved: post.costTaken,
    thanksCount: post.thanksCount,
    tags: post.tags,
    isLocked: !hasAccess,
    struct: { timeUnit: 'units', costCurrency: 'currency' },
    stats: { thanks: post.thanksCount, savedTimeCount: 0, savedMoneyCount: 0 },
    hasThanked: hasThanked
  };

  if (hasAccess) {
    responseData.content = post.content;
    responseData.originalGoal = post.originalGoal;
    responseData.solutions = post.solutions;
    responseData.resources = post.resources;
  } else {
    responseData.content = "";
    responseData.originalGoal = "";
    responseData.solutions = "";
    responseData.resources = [];
  }

  res.json(responseData);
});

router.post('/failures', auth, async (req, res) => {
  try {
    const failure = await Failure.create({
      ...req.body,
      author: req.user.username,
      authorId: req.user._id,
      isLocked: req.body.options.lockPost,
      openForDiscussion: req.body.options.openForDiscussion,
      anonymous: req.body.options.anonymous
    });
    await logAction('Post Created', req.user.username, `Created post ${failure.title}`, 'success');
    res.json({ success: true, id: failure._id });
  } catch (e) { res.status(500).json({ success: false }); }
});

router.post('/failures/:id/thanks', auth, async (req, res) => {
  const post = await Failure.findById(req.params.id);
  if (post.thanksGivenBy.includes(req.user.username)) return res.json({ success: false, message: 'Already thanked' });
  
  post.thanksCount++;
  post.thanksGivenBy.push(req.user.username);
  await post.save();
  
  const author = await User.findById(post.authorId);
  if(author && author.username !== req.user.username) {
    author.notifications.push({
      type: 'like',
      title: 'New Thanks',
      message: `${req.user.username} thanked you for your post.`,
      link: `/failures/${post._id}`
    });
    await author.save();
  }
  
  res.json({ success: true, message: author?.thanksMessage || "Thanks!", newCount: post.thanksCount });
});

router.post('/failures/:id/save-resource', auth, async (req, res) => {
  const { type, amount } = req.body;
  const post = await Failure.findById(req.params.id);
  if (!post) return res.status(404).json({ success: false });

  const author = await User.findById(post.authorId);
  if (author && author.username !== req.user.username) {
    author.notifications.push({
      type: 'saved_resource',
      title: 'Impact Alert!',
      message: `${req.user.username} saved ${amount} ${type} thanks to your post!`,
      link: `/failures/${post._id}`
    });
    await author.save();
  }
  
  res.json({ success: true, message: author?.thanksMessage || "Glad it helped!" });
});

router.post('/failures/:id/comments', auth, async (req, res) => {
  const post = await Failure.findById(req.params.id);
  const comment = { author: req.user.username, text: req.body.text, date: new Date() };
  post.comments.unshift(comment);
  await post.save();
  
  const author = await User.findById(post.authorId);
  if(author && author.username !== req.user.username) {
    author.notifications.push({
      type: 'comment',
      title: 'New Comment',
      message: `${req.user.username} commented on your post.`,
      link: `/failures/${post._id}`
    });
    await author.save();
  }

  res.json({ success: true, comment: { ...comment, id: 'new' } });
});

router.get('/failures/:id/comments', async (req, res) => {
  const post = await Failure.findById(req.params.id);
  res.json(post ? post.comments.map(c => ({...c.toObject(), id: c._id})) : []);
});

router.post('/failures/:id/unlock-request', auth, async (req, res) => {
  const post = await Failure.findById(req.params.id);
  const author = await User.findById(post.authorId);
  if(author) {
    author.notifications.push({
      type: 'unlock_request',
      title: 'Unlock Request',
      message: `${req.user.username} wants to read your locked post: "${post.title}"`,
      requestMessage: req.body.message,
      relatedId: post._id, 
      requesterId: req.user._id,
      link: `/failures/${post._id}`
    });
    await author.save();
  }
  res.json({ success: true });
});

router.post('/failures/:id/report', auth, async (req, res) => {
  await Report.create({
    targetId: req.params.id,
    targetType: req.body.type,
    link: `/failures/${req.params.id}`,
    reporter: req.user.username,
    reason: req.body.reason
  });
  await logAction('Report Filed', req.user.username, `Reported failure ${req.params.id}`, 'warning');
  res.json({ success: true });
});

// --- USER ROUTES ---

router.get('/users/profile/me', auth, async (req, res) => {
  const posts = await Failure.find({ authorId: req.user._id });
  const failuresPosted = posts.length;
  const thanksReceived = posts.reduce((acc, curr) => acc + curr.thanksCount, 0);
  
  const timeSavedOthers = `${failuresPosted * 5} hours`; 
  const moneySavedOthers = `$${failuresPosted * 150}`;

  res.json({
    username: req.user.username,
    email: req.user.email,
    bio: req.user.bio,
    joinDate: req.user.joinDate,
    thanksMessage: req.user.thanksMessage,
    stats: { failuresPosted, thanksReceived, timeSavedOthers, moneySavedOthers }
  });
});

router.put('/users/settings', auth, async (req, res) => {
  req.user.bio = req.body.bio;
  req.user.email = req.body.email;
  req.user.thanksMessage = req.body.thanksMessage;
  
  if (req.body.password) {
     const hashedPassword = await bcrypt.hash(req.body.password, 10);
     req.user.password = hashedPassword;
  }

  await req.user.save();
  res.json({ success: true });
});

router.get('/users/:username', async (req, res) => {
  const user = await User.findOne({ username: req.params.username });
  if(!user) return res.status(404).json({});
  
  const posts = await Failure.find({ authorId: user._id });
  const failuresPosted = posts.length;
  const thanksReceived = posts.reduce((acc, curr) => acc + curr.thanksCount, 0);

  res.json({
    username: user.username,
    bio: user.bio,
    joinDate: user.joinDate,
    stats: { failuresPosted, thanksReceived, timeSavedOthers: "N/A", moneySavedOthers: "N/A" }
  });
});

router.get('/users/:username/failures', async (req, res) => {
  const posts = await Failure.find({ author: req.params.username, anonymous: false });
  const formatted = posts.map(i => ({
    id: i._id,
    title: i.title,
    snippet: i.content ? i.content.substring(0, 50) + '...' : '',
    timeSaved: i.timeTaken,
    costSaved: i.costTaken,
    thanksCount: i.thanksCount,
    field: i.field,
    author: i.author,
    date: i.date,
    isLocked: i.isLocked
  }));
  res.json(formatted);
});

router.get('/notifications', auth, (req, res) => {
  const mapped = req.user.notifications ? req.user.notifications.map(n => ({
    id: n._id,
    type: n.type,
    title: n.title,
    message: n.message,
    date: n.date,
    read: n.read,
    link: n.link,
    requestMessage: n.requestMessage
  })) : [];
  res.json(mapped);
});

router.post('/notifications/read-all', auth, async (req, res) => {
  if (req.user.notifications) {
      req.user.notifications.forEach(n => n.read = true);
      await req.user.save();
  }
  res.json({ success: true });
});

router.post('/notifications/:id/respond-unlock', auth, async (req, res) => {
    const notification = req.user.notifications.id(req.params.id);
    const { approved } = req.body;

    if (notification) {
        notification.read = true;
        const failure = await Failure.findById(notification.relatedId);
        const requester = await User.findById(notification.requesterId);

        if (failure && requester) {
           if (approved) {
              if (!failure.unlockedFor.includes(requester._id)) {
                 failure.unlockedFor.push(requester._id);
                 await failure.save();
              }
              requester.notifications.push({
                 type: 'unlock_approved',
                 title: 'Request Approved!',
                 message: `${req.user.username} approved your request to read "${failure.title}"`,
                 link: `/failures/${failure._id}`
              });
           } else {
              requester.notifications.push({
                 type: 'unlock_declined',
                 title: 'Request Declined',
                 message: `${req.user.username} declined your request to read "${failure.title}"`,
                 link: `/failures/${failure._id}`
              });
           }
           await requester.save();
        }
        await req.user.save();
    }
    res.json({ success: true });
});

// --- ADMIN ROUTES ---

router.get('/admin/stats', auth, admin, async (req, res) => {
  const totalUsers = await User.countDocuments();
  const totalPosts = await Failure.countDocuments();
  res.json({
    totalUsers,
    totalPosts,
    totalTimeSaved: `${totalPosts * 10} hours`, 
    totalMoneySaved: `$${totalPosts * 200}`
  });
});

router.get('/admin/users', auth, admin, async (req, res) => {
  const users = await User.find({}, '-password');
  res.json(users.map(u => ({ id: u._id, username: u.username, email: u.email, role: u.role, status: u.status })));
});

router.post('/admin/users', auth, admin, async (req, res) => {
  const tempPass = await bcrypt.hash('password123', 10);
  await User.create({ ...req.body, password: tempPass });
  await logAction('Admin Add User', req.user.username, `Added user ${req.body.username}`, 'info');
  res.json({ success: true, message: 'User created (Pass: password123)' });
});

router.post('/admin/users/:id/:action', auth, admin, async (req, res) => {
  const { id, action } = req.params;
  if(action === 'delete') {
    await User.findByIdAndDelete(id);
    return res.json({ success: true, message: 'Deleted' });
  }
  const user = await User.findById(id);
  
  if (action === 'password') {
     if (req.body.newPassword) {
        user.password = await bcrypt.hash(req.body.newPassword, 10);
        await user.save();
        return res.json({ success: true, message: 'Password updated' });
     }
  }

  if(action === 'block') user.status = 'banned';
  if(action === 'promote') user.role = 'admin';
  await user.save();
  res.json({ success: true, message: `User ${action}ed` });
});

router.post('/admin/users/:id/notify', auth, admin, async (req, res) => {
  const user = await User.findById(req.params.id);
  user.notifications.push({
    type: 'system',
    title: 'Admin Message',
    message: req.body.message
  });
  await user.save();
  res.json({ success: true, message: 'Sent' });
});

router.get('/admin/reports', auth, admin, async (req, res) => {
  const reports = await Report.find();
  res.json(reports.map(r => ({ id: r._id, ...r.toObject() })));
});

router.post('/admin/reports/:id/resolve', auth, admin, async (req, res) => {
  const { action } = req.body;
  const report = await Report.findById(req.params.id);
  if(action === 'delete_content') {
    if(report.targetType === 'post') await Failure.findByIdAndDelete(report.targetId);
  }
  await Report.findByIdAndDelete(req.params.id);
  await logAction('Report Resolved', req.user.username, `Resolved report ${req.params.id}`, 'info');
  res.json({ success: true, message: 'Resolved' });
});

router.get('/admin/logs', auth, admin, async (req, res) => {
  const logs = await Log.find().sort({ date: -1 }).limit(50);
  res.json(logs.map(l => ({ id: l._id, ...l.toObject() })));
});

router.get('/admin/email/settings', auth, admin, async (req, res) => {
  const settings = await EmailSettings.findOne();
  res.json(settings || {});
});

router.post('/admin/email/settings', auth, admin, async (req, res) => {
  await EmailSettings.deleteMany({});
  await EmailSettings.create(req.body);
  res.json({ success: true, message: 'Saved' });
});

router.get('/admin/email/templates', auth, admin, async (req, res) => {
  const tpls = await EmailTemplate.find();
  res.json(tpls);
});

router.put('/admin/email/templates/:id', auth, admin, async (req, res) => {
  await EmailTemplate.findOneAndUpdate({ id: req.params.id }, req.body, { upsert: true });
  res.json({ success: true, message: 'Updated' });
});

router.post('/admin/email/send', auth, admin, async (req, res) => {
  const { target, subject, body } = req.body;
  const settings = await EmailSettings.findOne();
  if(!settings) return res.status(400).json({ message: 'No SMTP settings' });

  const transporter = nodemailer.createTransport({
    host: settings.host,
    port: settings.port,
    secure: settings.secure,
    auth: { user: settings.user, pass: settings.pass }
  });

  const query = target === 'all' ? {} : { username: target };
  const users = await User.find(query);
  
  for(const u of users) {
    try {
      await transporter.sendMail({
        from: `"Dotlime Admin" <${settings.user}>`,
        to: u.email,
        subject,
        html: body
      });
    } catch(e) { console.error('Email failed', e); }
  }

  await logAction('Email Sent', req.user.username, `Sent email to ${target}`, 'info');
  res.json({ success: true, message: 'Sent', count: users.length });
});

module.exports = router;
const mongoose = require('mongoose');

const UserSchema = new mongoose.Schema({
  username: { type: String, required: true, unique: true },
  email: { type: String, required: true, unique: true },
  password: { type: String, required: true },
  role: { type: String, enum: ['user', 'admin'], default: 'user' },
  status: { type: String, enum: ['active', 'banned'], default: 'active' },
  joinDate: { type: Date, default: Date.now },
  bio: String,
  thanksMessage: String,
  theme: { type: String, default: 'dark' },
  notifications: [{
    type: { type: String }, 
    title: String,
    message: String,
    date: { type: Date, default: Date.now },
    read: { type: Boolean, default: false },
    link: String,
    requestMessage: String,
    relatedId: String, 
    requesterId: String 
  }]
});

const FailureSchema = new mongoose.Schema({
  title: { type: String, required: true },
  originalGoal: String,
  field: String,
  content: String,
  solutions: String,
  author: { type: String, required: true },
  authorId: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  date: { type: Date, default: Date.now },
  tags: [String],
  
  // Stats
  timeTaken: String,
  costTaken: String,
  thanksCount: { type: Number, default: 0 },
  
  // Options
  isLocked: { type: Boolean, default: false },
  unlockedFor: [{ type: mongoose.Schema.Types.ObjectId, ref: 'User' }], 
  openForDiscussion: { type: Boolean, default: true },
  anonymous: { type: Boolean, default: false },
  
  resources: [{ link: String, topic: String }],
  
  comments: [{
    author: String,
    text: String,
    date: { type: Date, default: Date.now }
  }],

  thanksGivenBy: [String] 
});

const ReportSchema = new mongoose.Schema({
  targetId: String,
  targetType: { type: String, enum: ['post', 'comment'] },
  link: String,
  reporter: String,
  reason: String,
  status: { type: String, default: 'pending' }, 
  date: { type: Date, default: Date.now }
});

const LogSchema = new mongoose.Schema({
  action: String,
  user: String,
  details: String,
  type: String, 
  date: { type: Date, default: Date.now }
});

const EmailSettingsSchema = new mongoose.Schema({
  host: String,
  port: Number,
  user: String,
  pass: String,
  secure: Boolean,
  demoMode: { type: Boolean, default: true }
});

const EmailTemplateSchema = new mongoose.Schema({
  id: String, 
  name: String,
  subject: String,
  body: String
});

const OtpSchema = new mongoose.Schema({
  email: { type: String, required: true },
  otp: { type: String, required: true },
  createdAt: { type: Date, default: Date.now, expires: 600 } // Expires in 10 minutes
});

module.exports = {
  User: mongoose.model('User', UserSchema),
  Failure: mongoose.model('Failure', FailureSchema),
  Report: mongoose.model('Report', ReportSchema),
  Log: mongoose.model('Log', LogSchema),
  EmailSettings: mongoose.model('EmailSettings', EmailSettingsSchema),
  EmailTemplate: mongoose.model('EmailTemplate', EmailTemplateSchema),
  Otp: mongoose.model('Otp', OtpSchema)
};
const mongoose = require('mongoose');

const claimSchema = new mongoose.Schema({
  // User reference
  user: {
    type: mongoose.Schema.Types.ObjectId,
    ref: 'User',
    required: true
  },

  // Policy Information
  policyNumber: {
    type: String,
    required: [true, 'Policy number is required'],
    trim: true
  },
  policyholderName: {
    type: String,
    required: [true, 'Policyholder name is required'],
    trim: true
  },
  effectiveDates: {
    type: String,
    trim: true
  },

  // Incident Information
  incidentDate: {
    type: Date,
    required: [true, 'Incident date is required']
  },
  incidentTime: {
    type: String,
    trim: true
  },
  incidentLocation: {
    type: String,
    required: [true, 'Incident location is required'],
    trim: true
  },
  incidentDescription: {
    type: String,
    required: [true, 'Incident description is required']
  },

  // Involved Parties
  claimant: {
    name: String,
    contactDetails: String
  },
  thirdParties: [{
    name: String,
    contactDetails: String
  }],

  // Asset Details
  assetType: {
    type: String,
    enum: ['vehicle', 'property', 'other'],
    default: 'vehicle'
  },
  assetId: {
    type: String,
    trim: true
  },
  estimatedDamage: {
    type: Number,
    required: [true, 'Estimated damage amount is required'],
    min: [0, 'Estimated damage cannot be negative']
  },

  // Claim Processing
  claimType: {
    type: String,
    enum: ['auto', 'property', 'liability', 'other'],
    default: 'auto'
  },
  status: {
    type: String,
    enum: ['pending', 'fast-track', 'manual-review', 'investigation', 'approved', 'rejected'],
    default: 'pending'
  },
  priority: {
    type: String,
    enum: ['low', 'medium', 'high', 'urgent'],
    default: 'medium'
  },

  // Routing Information
  recommendedRoute: {
    type: String,
    enum: ['fast-track', 'manual-review', 'specialist-queue', 'investigation'],
    required: true
  },
  routingReason: {
    type: String,
    required: true
  },

  // Validation
  missingFields: [{
    type: String
  }],
  inconsistentData: [{
    field: String,
    issue: String
  }],

  // Attachments
  attachments: [{
    filename: String,
    path: String,
    uploadDate: {
      type: Date,
      default: Date.now
    }
  }],

  // Processing metadata
  processedAt: {
    type: Date,
    default: Date.now
  },
  lastUpdated: {
    type: Date,
    default: Date.now
  },
  notes: [{
    author: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User'
    },
    content: String,
    createdAt: {
      type: Date,
      default: Date.now
    }
  }]
}, {
  timestamps: true
});

// Index for faster queries
claimSchema.index({ policyNumber: 1 });
claimSchema.index({ status: 1 });
claimSchema.index({ user: 1 });
claimSchema.index({ incidentDate: -1 });

// Update lastUpdated on save
claimSchema.pre('save', function(next) {
  this.lastUpdated = Date.now();
  next();
});

module.exports = mongoose.model('Claim', claimSchema);

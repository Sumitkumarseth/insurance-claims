const Claim = require('../models/Claim');
const documentParser = require('../utils/documentParser');
const fs = require('fs');

// @desc    Process FNOL document
// @route   POST /api/claims/process
// @access  Private
exports.processClaim = async (req, res, next) => {
  try {
    if (!req.file) {
      return res.status(400).json({
        success: false,
        error: 'Please upload a FNOL document (PDF or TXT)'
      });
    }

    // Parse document
    const extractedFields = await documentParser.parseDocument(req.file.path);

    // Validate extracted fields
    const validation = documentParser.validateFields(extractedFields);

    // Route claim
    const routing = documentParser.routeClaim(extractedFields, validation);

    // Create claim in database
    const claim = await Claim.create({
      user: req.user.id,
      policyNumber: extractedFields.policyNumber || 'PENDING',
      policyholderName: extractedFields.policyholderName || 'Unknown',
      effectiveDates: extractedFields.effectiveDates,
      incidentDate: extractedFields.incidentDate || new Date(),
      incidentTime: extractedFields.incidentTime,
      incidentLocation: extractedFields.incidentLocation || 'Unknown',
      incidentDescription: extractedFields.incidentDescription || 'Pending review',
      claimant: extractedFields.claimant,
      thirdParties: extractedFields.thirdParties,
      assetType: extractedFields.assetType,
      assetId: extractedFields.assetId,
      estimatedDamage: extractedFields.estimatedDamage || 0,
      claimType: extractedFields.claimType,
      recommendedRoute: routing.route,
      routingReason: routing.reason,
      status: routing.route === 'fast-track' ? 'fast-track' : 'pending',
      missingFields: validation.missingFields,
      inconsistentData: validation.inconsistentData,
      attachments: [{
        filename: req.file.originalname,
        path: req.file.path
      }]
    });

    res.status(201).json({
      success: true,
      data: {
        claim,
        extractedFields,
        validation,
        routing
      }
    });
  } catch (error) {
    // Clean up uploaded file on error
    if (req.file) {
      fs.unlink(req.file.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    }
    next(error);
  }
};

// @desc    Get all claims
// @route   GET /api/claims
// @access  Private
exports.getClaims = async (req, res, next) => {
  try {
    const filter = req.user.role === 'admin' ? {} : { user: req.user.id };
    
    const claims = await Claim.find(filter)
      .populate('user', 'name email')
      .sort('-createdAt');

    res.status(200).json({
      success: true,
      count: claims.length,
      data: claims
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get single claim
// @route   GET /api/claims/:id
// @access  Private
exports.getClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id).populate('user', 'name email');

    if (!claim) {
      return res.status(404).json({
        success: false,
        error: 'Claim not found'
      });
    }

    // Make sure user is claim owner or admin
    if (claim.user._id.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to access this claim'
      });
    }

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Update claim
// @route   PUT /api/claims/:id
// @access  Private
exports.updateClaim = async (req, res, next) => {
  try {
    let claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        error: 'Claim not found'
      });
    }

    // Make sure user is claim owner or admin
    if (claim.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to update this claim'
      });
    }

    claim = await Claim.findByIdAndUpdate(req.params.id, req.body, {
      new: true,
      runValidators: true
    });

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Delete claim
// @route   DELETE /api/claims/:id
// @access  Private
exports.deleteClaim = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        error: 'Claim not found'
      });
    }

    // Make sure user is claim owner or admin
    if (claim.user.toString() !== req.user.id && req.user.role !== 'admin') {
      return res.status(403).json({
        success: false,
        error: 'Not authorized to delete this claim'
      });
    }

    // Delete associated files
    claim.attachments.forEach(attachment => {
      fs.unlink(attachment.path, (err) => {
        if (err) console.error('Error deleting file:', err);
      });
    });

    await claim.deleteOne();

    res.status(200).json({
      success: true,
      data: {}
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Add note to claim
// @route   POST /api/claims/:id/notes
// @access  Private
exports.addNote = async (req, res, next) => {
  try {
    const claim = await Claim.findById(req.params.id);

    if (!claim) {
      return res.status(404).json({
        success: false,
        error: 'Claim not found'
      });
    }

    claim.notes.push({
      author: req.user.id,
      content: req.body.content
    });

    await claim.save();

    res.status(200).json({
      success: true,
      data: claim
    });
  } catch (error) {
    next(error);
  }
};

// @desc    Get claims statistics
// @route   GET /api/claims/stats
// @access  Private (Admin only)
exports.getStats = async (req, res, next) => {
  try {
    const stats = await Claim.aggregate([
      {
        $group: {
          _id: '$status',
          count: { $sum: 1 },
          totalDamage: { $sum: '$estimatedDamage' }
        }
      }
    ]);

    const routingStats = await Claim.aggregate([
      {
        $group: {
          _id: '$recommendedRoute',
          count: { $sum: 1 }
        }
      }
    ]);

    res.status(200).json({
      success: true,
      data: {
        statusStats: stats,
        routingStats
      }
    });
  } catch (error) {
    next(error);
  }
};

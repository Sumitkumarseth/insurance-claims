const fs = require('fs');
const pdf = require('pdf-parse');

/**
 * Parse FNOL (First Notice of Loss) documents
 * Extracts key fields from PDF or TXT files
 */
class DocumentParser {
  
  /**
   * Parse document and extract fields
   * @param {String} filePath - Path to the document file
   * @returns {Object} Extracted fields
   */
  async parseDocument(filePath) {
    const fileExtension = filePath.split('.').pop().toLowerCase();
    let text = '';

    try {
      if (fileExtension === 'pdf') {
        text = await this.parsePDF(filePath);
      } else if (fileExtension === 'txt') {
        text = await this.parseTXT(filePath);
      } else {
        throw new Error('Unsupported file format');
      }

      return this.extractFields(text);
    } catch (error) {
      console.error('Error parsing document:', error);
      throw error;
    }
  }

  /**
   * Parse PDF file
   */
  async parsePDF(filePath) {
    const dataBuffer = fs.readFileSync(filePath);
    const data = await pdf(dataBuffer);
    return data.text;
  }

  /**
   * Parse TXT file
   */
  async parseTXT(filePath) {
    return fs.readFileSync(filePath, 'utf8');
  }

  /**
   * Extract fields from text using pattern matching
   */
  extractFields(text) {
    const fields = {
      policyNumber: this.extractPolicyNumber(text),
      policyholderName: this.extractPolicyholderName(text),
      effectiveDates: this.extractEffectiveDates(text),
      incidentDate: this.extractIncidentDate(text),
      incidentTime: this.extractIncidentTime(text),
      incidentLocation: this.extractIncidentLocation(text),
      incidentDescription: this.extractIncidentDescription(text),
      claimant: this.extractClaimant(text),
      thirdParties: this.extractThirdParties(text),
      assetType: this.extractAssetType(text),
      assetId: this.extractAssetId(text),
      estimatedDamage: this.extractEstimatedDamage(text),
      claimType: this.extractClaimType(text)
    };

    return fields;
  }

  extractPolicyNumber(text) {
    const patterns = [
      /POLICY\s*NUMBER[:\s]*([A-Z0-9-]+)/i,
      /Policy\s*#[:\s]*([A-Z0-9-]+)/i,
      /POL[:\s]*([A-Z0-9-]+)/i
    ];
    return this.findPattern(text, patterns);
  }

  extractPolicyholderName(text) {
    const patterns = [
      /POLICYHOLDER[:\s]*NAME[:\s]*([A-Z\s]+)/i,
      /INSURED[:\s]*NAME[:\s]*([A-Z\s]+)/i,
      /NAME\s*OF\s*INSURED[:\s]*([A-Z\s]+)/i
    ];
    return this.findPattern(text, patterns);
  }

  extractEffectiveDates(text) {
    const patterns = [
      /EFFECTIVE\s*DATES?[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /POLICY\s*PERIOD[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i
    ];
    return this.findPattern(text, patterns);
  }

  extractIncidentDate(text) {
    const patterns = [
      /(?:DATE\s*OF\s*LOSS|INCIDENT\s*DATE|LOSS\s*DATE)[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i,
      /OCCURRED\s*ON[:\s]*(\d{1,2}[\/\-]\d{1,2}[\/\-]\d{2,4})/i
    ];
    const dateStr = this.findPattern(text, patterns);
    return dateStr ? new Date(dateStr) : null;
  }

  extractIncidentTime(text) {
    const patterns = [
      /(?:TIME|OCCURRED\s*AT)[:\s]*(\d{1,2}:\d{2}\s*(?:AM|PM)?)/i,
      /(\d{1,2}:\d{2}\s*(?:AM|PM))/i
    ];
    return this.findPattern(text, patterns);
  }

  extractIncidentLocation(text) {
    const patterns = [
      /LOCATION\s*OF\s*LOSS[:\s]*([^\n]+)/i,
      /(?:STREET|ADDRESS)[:\s]*([^\n]+)/i,
      /ACCIDENT\s*LOCATION[:\s]*([^\n]+)/i
    ];
    return this.findPattern(text, patterns);
  }

  extractIncidentDescription(text) {
    const patterns = [
      /DESCRIPTION\s*OF\s*(?:ACCIDENT|LOSS)[:\s]*([^\n]{10,})/i,
      /WHAT\s*HAPPENED[:\s]*([^\n]{10,})/i,
      /REMARKS[:\s]*([^\n]{10,})/i
    ];
    return this.findPattern(text, patterns);
  }

  extractClaimant(text) {
    const patterns = [
      /CLAIMANT[:\s]*NAME[:\s]*([A-Z\s]+)/i,
      /REPORTED\s*BY[:\s]*([A-Z\s]+)/i
    ];
    const name = this.findPattern(text, patterns);
    return name ? { name, contactDetails: '' } : null;
  }

  extractThirdParties(text) {
    // Simple extraction - can be enhanced
    const pattern = /THIRD\s*PART(?:Y|IES)[:\s]*([^\n]+)/i;
    const match = text.match(pattern);
    if (match && match[1]) {
      return [{ name: match[1].trim(), contactDetails: '' }];
    }
    return [];
  }

  extractAssetType(text) {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('vehicle') || lowerText.includes('auto') || lowerText.includes('car')) {
      return 'vehicle';
    } else if (lowerText.includes('property') || lowerText.includes('home')) {
      return 'property';
    }
    return 'other';
  }

  extractAssetId(text) {
    const patterns = [
      /(?:VIN|VEHICLE\s*ID)[:\s]*([A-Z0-9]+)/i,
      /PLATE\s*NUMBER[:\s]*([A-Z0-9-]+)/i,
      /ASSET\s*ID[:\s]*([A-Z0-9-]+)/i
    ];
    return this.findPattern(text, patterns);
  }

  extractEstimatedDamage(text) {
    const patterns = [
      /ESTIMATE(?:D)?\s*(?:DAMAGE|AMOUNT|LOSS)[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
      /DAMAGE[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i,
      /LOSS\s*AMOUNT[:\s]*\$?\s*([\d,]+(?:\.\d{2})?)/i
    ];
    const amountStr = this.findPattern(text, patterns);
    if (amountStr) {
      return parseFloat(amountStr.replace(/,/g, ''));
    }
    return 0;
  }

  extractClaimType(text) {
    const lowerText = text.toLowerCase();
    if (lowerText.includes('auto') || lowerText.includes('vehicle') || lowerText.includes('collision')) {
      return 'auto';
    } else if (lowerText.includes('property') || lowerText.includes('home')) {
      return 'property';
    } else if (lowerText.includes('liability')) {
      return 'liability';
    }
    return 'other';
  }

  /**
   * Helper method to find pattern in text
   */
  findPattern(text, patterns) {
    for (const pattern of patterns) {
      const match = text.match(pattern);
      if (match && match[1]) {
        return match[1].trim();
      }
    }
    return null;
  }

  /**
   * Identify missing or inconsistent fields
   */
  validateFields(fields) {
    const requiredFields = [
      'policyNumber',
      'policyholderName',
      'incidentDate',
      'incidentLocation',
      'incidentDescription',
      'estimatedDamage'
    ];

    const missingFields = [];
    const inconsistentData = [];

    // Check for missing fields
    for (const field of requiredFields) {
      if (!fields[field] || fields[field] === '' || fields[field] === 0) {
        missingFields.push(field);
      }
    }

    // Check for inconsistent data
    if (fields.estimatedDamage && fields.estimatedDamage < 0) {
      inconsistentData.push({
        field: 'estimatedDamage',
        issue: 'Estimated damage cannot be negative'
      });
    }

    if (fields.incidentDate && fields.incidentDate > new Date()) {
      inconsistentData.push({
        field: 'incidentDate',
        issue: 'Incident date cannot be in the future'
      });
    }

    // Check for fraud indicators
    const fraudKeywords = ['fraud', 'inconsistent', 'staged', 'suspicious'];
    if (fields.incidentDescription) {
      const desc = fields.incidentDescription.toLowerCase();
      for (const keyword of fraudKeywords) {
        if (desc.includes(keyword)) {
          inconsistentData.push({
            field: 'incidentDescription',
            issue: `Contains potential fraud indicator: ${keyword}`
          });
        }
      }
    }

    return {
      missingFields,
      inconsistentData,
      isValid: missingFields.length === 0 && inconsistentData.length === 0
    };
  }

  /**
   * Route claim based on business rules
   */
  routeClaim(fields, validation) {
    const { estimatedDamage, claimType } = fields;
    const { missingFields, inconsistentData } = validation;
    
    const fastTrackThreshold = parseFloat(process.env.FAST_TRACK_THRESHOLD) || 25000;

    // Investigation required if fraud indicators
    if (inconsistentData.some(item => item.issue.includes('fraud'))) {
      return {
        route: 'investigation',
        reason: 'Potential fraud indicators detected in claim description'
      };
    }

    // Manual review if missing fields
    if (missingFields.length > 0) {
      return {
        route: 'manual-review',
        reason: `Missing required fields: ${missingFields.join(', ')}`
      };
    }

    // Fast-track for low-value claims
    if (estimatedDamage < fastTrackThreshold) {
      return {
        route: 'fast-track',
        reason: `Estimated damage (₹${estimatedDamage}) is below fast-track threshold (₹${fastTrackThreshold})`
      };
    }

    // Specialist queue for injury claims
    if (claimType === 'liability' || 
        (fields.incidentDescription && fields.incidentDescription.toLowerCase().includes('injury'))) {
      return {
        route: 'specialist-queue',
        reason: 'Claim involves injury or liability'
      };
    }

    // Manual review for high-value claims
    return {
      route: 'manual-review',
      reason: `High-value claim (₹${estimatedDamage}) requires manual review`
    };
  }
}

module.exports = new DocumentParser();

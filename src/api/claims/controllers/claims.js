'use strict';

/**
 * Claims controller
 */

const PDFDocument = require('pdfkit');

module.exports = {
  /**
   * Get all claims
   * GET /api/claims
   */
  async find(ctx) {
    try {
      const { status, claim_type, policy_id, member_id, provider_id } = ctx.query;
      
      const filters = {};
      
      // Build filters
      if (status) {
        filters.claim_status = { $eq: status };
      }
      
      if (claim_type) {
        filters.claim_type = { $eq: claim_type };
      }
      
      if (policy_id) {
        filters.policy_id = { $eq: policy_id };
      }

      if (member_id) {
        filters.member_id = { $eq: member_id };
      }

      if (provider_id) {
        filters.provider_id = { $eq: provider_id };
      }
      
      const claims = await strapi.entityService.findMany('api::claims.claim', {
        filters,
        sort: { createdAt: 'desc' }
      });
      
      ctx.body = {
        data: claims,
        meta: {
          pagination: {
            page: 1,
            pageSize: claims.length,
            pageCount: 1,
            total: claims.length
          }
        }
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Get one claim by ID
   * GET /api/claims/:id
   */
  async findOne(ctx) {
    try {
      const { id } = ctx.params;
      const claim = await strapi.entityService.findOne('api::claims.claim', id);
      
      if (!claim) {
        return ctx.throw(404, 'Claim not found');
      }
      
      ctx.body = {
        data: claim
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Create a new claim
   * POST /api/claims
   */
  async create(ctx) {
    try {
      const claimData = ctx.request.body;
      
      // Use service to create claim (handles auto-generation of claim_number)
      const newClaim = await strapi.service('api::claims.claim').create(claimData);
      
      ctx.body = {
        data: newClaim,
        message: 'Claim created successfully'
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Update a claim
   * PUT /api/claims/:id
   */
  async update(ctx) {
    try {
      const { id } = ctx.params;
      const updateData = ctx.request.body;
      
      // Use service to update claim
      const updatedClaim = await strapi.service('api::claims.claim').update(id, updateData);
      
      if (!updatedClaim) {
        return ctx.throw(404, 'Claim not found');
      }
      
      ctx.body = {
        data: updatedClaim,
        message: 'Claim updated successfully'
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Delete a claim
   * DELETE /api/claims/:id
   */
  async delete(ctx) {
    try {
      const { id } = ctx.params;
      
      const deletedClaim = await strapi.entityService.delete('api::claims.claim', id);
      
      if (!deletedClaim) {
        return ctx.throw(404, 'Claim not found');
      }
      
      ctx.body = {
        data: deletedClaim,
        message: 'Claim deleted successfully'
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Get claim statistics
   * GET /api/claims/stats
   */
  async getStats(ctx) {
    try {
      const stats = await strapi.service('api::claims.claim').getStatistics();
      
      ctx.body = {
        data: stats
      };
    } catch (err) {
      ctx.throw(500, err);
    }
  },

  /**
   * Download claim PDF
   * GET /api/claims/:id/download
   */
  async downloadClaimPDF(ctx) {
    try {
      const { id } = ctx.params;

      // Fetch the specific claim
      const claim = await strapi.entityService.findOne('api::claims.claim', id);

      if (!claim) {
        return ctx.throw(404, 'Claim not found');
      }

      const claims = [claim];

      // Create PDF document
      const doc = new PDFDocument({ margin: 50, size: 'A4' });

      // Set response headers
      ctx.set('Content-Type', 'application/pdf');
      ctx.set('Content-Disposition', `attachment; filename=claim-${claim.claim_number}.pdf`);

      // Pipe PDF to response
      ctx.body = doc;

      // Helper function to format currency
      const formatCurrency = (amount, currency) => {
        if (!amount) return '0.00';
        return `${currency} ${parseFloat(amount).toLocaleString('en-US', { minimumFractionDigits: 2, maximumFractionDigits: 2 })}`;
      };

      // Helper function to format date
      const formatDate = (date) => {
        if (!date) return 'N/A';
        return new Date(date).toLocaleDateString('en-US', { year: 'numeric', month: 'long', day: 'numeric' });
      };

      // PDF Header
      doc.fontSize(24).font('Helvetica-Bold').text('Claim Report', { align: 'center' });
      doc.moveDown(0.5);
      doc.fontSize(12).font('Helvetica').text(`Claim Number: ${claim.claim_number}`, { align: 'center' });
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica').text(`Generated on: ${formatDate(new Date())}`, { align: 'center' });
      doc.moveDown(1);

      // Patient Details
      doc.fontSize(14).font('Helvetica-Bold').text('Patient Details', { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Member ID: ${claim.member_id}`);
      doc.text(`Customer ID: ${claim.customer_id}`);
      doc.text(`Policy ID: ${claim.policy_id}`);
      doc.moveDown(1.5);

      // Claim Details
      doc.fontSize(14).font('Helvetica-Bold').text('Claim Details', { underline: true });
      doc.moveDown(0.5);

      // Claim Basic Info
      doc.fontSize(10).font('Helvetica-Bold').text('Claim Information:');
      doc.fontSize(10).font('Helvetica');
      doc.text(`Claim ID: ${claim.id}`);
      doc.text(`Claim Number: ${claim.claim_number}`);
      doc.text(`Claim Type: ${claim.claim_type}`);
      doc.text(`Status: ${claim.claim_status}`);
      doc.text(`Priority: ${claim.priority_level || 'N/A'}`);
      doc.text(`Incident Date: ${formatDate(claim.incident_date)}`);
      doc.text(`Service Period: ${formatDate(claim.service_date_start)} - ${formatDate(claim.service_date_end)}`);
      doc.text(`Provider ID: ${claim.provider_id}`);
      doc.text(`Submitted By: ${claim.submitted_by}`);
      doc.moveDown(0.5);

      // Incident Description
      if (claim.incident_description) {
        doc.fontSize(10).font('Helvetica-Bold').text('Description:');
        doc.fontSize(10).font('Helvetica').text(claim.incident_description, { width: 500 });
        doc.moveDown(0.5);
      }

      // Financial Details
      doc.fontSize(12).font('Helvetica-Bold').text('Financial Details', { underline: true });
      doc.moveDown(0.3);
      doc.fontSize(10).font('Helvetica');
      doc.text(`Amount Claimed: ${formatCurrency(claim.total_claimed_amount, claim.currency)}`);
      doc.text(`Eligible Amount: ${formatCurrency(claim.eligible_amount, claim.currency)}`);
      doc.text(`Co-payment: ${formatCurrency(claim.co_payment_amount, claim.currency)}`);
      doc.text(`Deductible: ${formatCurrency(claim.deductible_amount, claim.currency)}`);
      doc.text(`Amount Approved: ${formatCurrency(claim.amount_approved, claim.currency)}`);
      doc.text(`Amount Paid: ${formatCurrency(claim.amount_paid, claim.currency)}`);
      if (claim.payment_date) {
        doc.text(`Payment Date: ${formatDate(claim.payment_date)}`);
      }
      doc.moveDown(1);

      // Medical Details
      if (claim.diagnosis_codes && claim.diagnosis_codes.length > 0) {
        doc.fontSize(12).font('Helvetica-Bold').text('Medical Information', { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica-Bold').text('Diagnosis Codes:');
        doc.fontSize(10).font('Helvetica').text(claim.diagnosis_codes.join(', '));
        doc.moveDown(0.3);
      }

      if (claim.procedure_codes && claim.procedure_codes.length > 0) {
        doc.fontSize(10).font('Helvetica-Bold').text('Procedure Codes:');
        doc.fontSize(10).font('Helvetica').text(claim.procedure_codes.join(', '));
        doc.moveDown(0.3);
      }

      if (claim.treatment_type) {
        doc.fontSize(10).font('Helvetica-Bold').text('Treatment Type:');
        doc.fontSize(10).font('Helvetica').text(claim.treatment_type);
        doc.moveDown(1);
      }

      // Documents
      if (claim.documents && claim.documents.length > 0) {
        doc.fontSize(12).font('Helvetica-Bold').text('Attached Documents', { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica');
        claim.documents.forEach((doc_item, docIndex) => {
          doc.text(`${docIndex + 1}. ${doc_item.document_type} - Uploaded: ${formatDate(doc_item.uploaded_at)}`);
        });
        doc.moveDown(1);
      }

      // Approval/Rejection Info
      if (claim.claim_status === 'approved' || claim.claim_status === 'paid') {
        doc.fontSize(12).font('Helvetica-Bold').text('Approval Details', { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica');
        if (claim.reviewed_by) doc.text(`Reviewed By: ${claim.reviewed_by}`);
        if (claim.reviewed_at) doc.text(`Reviewed At: ${formatDate(claim.reviewed_at)}`);
        if (claim.approved_by) doc.text(`Approved By: ${claim.approved_by}`);
        if (claim.approved_at) doc.text(`Approved At: ${formatDate(claim.approved_at)}`);
      } else if (claim.claim_status === 'rejected') {
        doc.fontSize(12).font('Helvetica-Bold').text('Rejection Details', { underline: true });
        doc.moveDown(0.3);
        doc.fontSize(10).font('Helvetica');
        if (claim.rejected_by) doc.text(`Rejected By: ${claim.rejected_by}`);
        if (claim.rejection_reason) doc.text(`Reason: ${claim.rejection_reason}`);
      }

      // Finalize PDF
      doc.end();

    } catch (err) {
      strapi.log.error('Error generating claim PDF:', err);
      ctx.throw(500, err);
    }
  }
};

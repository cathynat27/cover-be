'use strict';

/**
 * Claims service
 */

const { createCoreService } = require('@strapi/strapi').factories;

module.exports = createCoreService('api::claims.claim', ({ strapi }) => ({
  /**
   * Get all claims with filters and pagination
   */
  async find(params) {
    const { results, pagination } = await strapi.entityService.findPage('api::claims.claim', params);
    
    return {
      results,
      pagination
    };
  },

  /**
   * Get one claim by ID
   */
  async findOne(id, params) {
    return await strapi.entityService.findOne('api::claims.claim', id, params);
  },

  /**
   * Create a new claim
   */
  async create(data) {
    // Auto-generate claim number if not provided
    if (!data.claim_number) {
      data.claim_number = await this.generateClaimNumber();
    }

    // Set initial status if not provided
    if (!data.claim_status) {
      data.claim_status = 'submitted';
    }

    // Calculate remaining limit if benefit limits provided
    if (data.benefit_limit_before && data.eligible_amount) {
      data.benefit_limit_after = data.benefit_limit_before - data.eligible_amount;
      data.remaining_limit = data.benefit_limit_after;
    }

    return await strapi.entityService.create('api::claims.claim', { data });
  },

  /**
   * Update a claim
   */
  async update(id, data) {
    // Recalculate remaining limit if amounts changed
    const existingClaim = await strapi.entityService.findOne('api::claims.claim', id);
    
    if (data.eligible_amount && existingClaim.benefit_limit_before) {
      data.benefit_limit_after = existingClaim.benefit_limit_before - data.eligible_amount;
      data.remaining_limit = data.benefit_limit_after;
    }

    // Set approval/rejection metadata
    if (data.claim_status === 'approved' && !existingClaim.approved_at) {
      data.approved_at = new Date();
    }

    if (data.claim_status === 'rejected' && !existingClaim.rejected_by) {
      // rejection_reason should be provided by caller
    }

    if (data.claim_status === 'paid' && !data.payment_date) {
      data.payment_date = new Date();
    }

    return await strapi.entityService.update('api::claims.claim', id, { data });
  },

  /**
   * Delete a claim
   */
  async delete(id) {
    return await strapi.entityService.delete('api::claims.claim', id);
  },

  /**
   * Get claim statistics
   */
  async getStatistics(filters = {}) {
    const claims = await strapi.entityService.findMany('api::claims.claim', {
      filters,
      fields: ['claim_status', 'claim_type', 'total_claimed_amount', 'amount_approved', 'amount_paid']
    });

    const stats = {
      total_claims: claims.length,
      by_status: {},
      by_type: {},
      total_claimed: 0,
      total_approved: 0,
      total_paid: 0
    };

    claims.forEach(claim => {
      // Count by status
      stats.by_status[claim.claim_status] = (stats.by_status[claim.claim_status] || 0) + 1;
      
      // Count by type
      stats.by_type[claim.claim_type] = (stats.by_type[claim.claim_type] || 0) + 1;
      
      // Sum amounts
      stats.total_claimed += parseFloat(claim.total_claimed_amount || 0);
      stats.total_approved += parseFloat(claim.amount_approved || 0);
      stats.total_paid += parseFloat(claim.amount_paid || 0);
    });

    return stats;
  },

  /**
   * Generate a unique claim number
   */
  async generateClaimNumber() {
    const year = new Date().getFullYear();
    const count = await strapi.entityService.count('api::claims.claim');
    const nextNumber = String(count + 1).padStart(6, '0');
    
    return `CLM-${year}-${nextNumber}`;
  },

  /**
   * Get claims by policy
   */
  async findByPolicy(policyId, params = {}) {
    return await strapi.entityService.findMany('api::claims.claim', {
      ...params,
      filters: {
        ...params.filters,
        policy_id: policyId
      }
    });
  },

  /**
   * Get claims by member
   */
  async findByMember(memberId, params = {}) {
    return await strapi.entityService.findMany('api::claims.claim', {
      ...params,
      filters: {
        ...params.filters,
        member_id: memberId
      }
    });
  },

  /**
   * Get claims by provider
   */
  async findByProvider(providerId, params = {}) {
    return await strapi.entityService.findMany('api::claims.claim', {
      ...params,
      filters: {
        ...params.filters,
        provider_id: providerId
      }
    });
  },

  /**
   * Approve a claim
   */
  async approveClaim(id, approvedBy, amountApproved) {
    const claim = await strapi.entityService.findOne('api::claims.claim', id);
    
    if (!claim) {
      throw new Error('Claim not found');
    }

    if (claim.claim_status === 'approved') {
      throw new Error('Claim is already approved');
    }

    return await strapi.entityService.update('api::claims.claim', id, {
      data: {
        claim_status: 'approved',
        amount_approved: amountApproved || claim.eligible_amount,
        approved_by: approvedBy,
        approved_at: new Date()
      }
    });
  },

  /**
   * Reject a claim
   */
  async rejectClaim(id, rejectedBy, rejectionReason) {
    const claim = await strapi.entityService.findOne('api::claims.claim', id);
    
    if (!claim) {
      throw new Error('Claim not found');
    }

    if (claim.claim_status === 'rejected') {
      throw new Error('Claim is already rejected');
    }

    return await strapi.entityService.update('api::claims.claim', id, {
      data: {
        claim_status: 'rejected',
        rejected_by: rejectedBy,
        rejection_reason: rejectionReason,
        amount_approved: 0
      }
    });
  },

  /**
   * Mark claim as paid
   */
  async markAsPaid(id, amountPaid) {
    const claim = await strapi.entityService.findOne('api::claims.claim', id);
    
    if (!claim) {
      throw new Error('Claim not found');
    }

    if (claim.claim_status !== 'approved') {
      throw new Error('Only approved claims can be marked as paid');
    }

    return await strapi.entityService.update('api::claims.claim', id, {
      data: {
        claim_status: 'paid',
        amount_paid: amountPaid || claim.amount_approved,
        payment_date: new Date()
      }
    });
  }
}));

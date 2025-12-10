'use strict';

/**
 * Claims controller
 */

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
  }
};

'use strict';

/**
 * Claims router
 */

module.exports = {
  routes: [
    {
      method: 'GET',
      path: '/claims',
      handler: 'claims.find',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/claims/stats',
      handler: 'claims.getStats',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/claims/:id/download',
      handler: 'claims.downloadClaimPDF',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'GET',
      path: '/claims/:id',
      handler: 'claims.findOne',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'POST',
      path: '/claims',
      handler: 'claims.create',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'PUT',
      path: '/claims/:id',
      handler: 'claims.update',
      config: {
        policies: [],
        middlewares: [],
      },
    },
    {
      method: 'DELETE',
      path: '/claims/:id',
      handler: 'claims.delete',
      config: {
        policies: [],
        middlewares: [],
      },
    },
  ],
};

'use strict';

/**
 * Claims API index
 */

const controllers = require('./controllers/claims');
const routes = require('./routes/claims');
const services = require('./services/claims');

module.exports = {
  controllers,
  routes,
  services,
};

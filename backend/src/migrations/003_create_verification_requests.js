exports.up = function(knex) {
  return knex.schema.createTable('verification_requests', function(table) {
    table.increments('id').primary();
    table.string('request_id').unique().notNullable();
    table.string('requester_address').notNullable();
    table.string('subject_did').notNullable();
    table.json('requested_credentials').notNullable();
    table.text('purpose').notNullable();
    table.string('callback_url');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('expires_at').notNullable();
    table.string('status').defaultTo('pending');
    table.text('response_data');
    table.string('transaction_id');
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.index(['request_id']);
    table.index(['requester_address']);
    table.index(['subject_did']);
    table.index(['status']);
    table.index(['created_at']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('verification_requests');
};
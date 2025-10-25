exports.up = function(knex) {
  return knex.schema.createTable('credentials', function(table) {
    table.increments('id').primary();
    table.string('credential_id').unique().notNullable();
    table.string('issuer_did').notNullable();
    table.string('subject_did').notNullable();
    table.string('credential_type').notNullable();
    table.string('credential_hash').notNullable();
    table.text('signature').notNullable();
    table.timestamp('issued_at').defaultTo(knex.fn.now());
    table.timestamp('expires_at');
    table.string('status').defaultTo('active');
    table.string('metadata_uri');
    table.string('transaction_id');
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.index(['credential_id']);
    table.index(['issuer_did']);
    table.index(['subject_did']);
    table.index(['credential_type']);
    table.index(['status']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('credentials');
};
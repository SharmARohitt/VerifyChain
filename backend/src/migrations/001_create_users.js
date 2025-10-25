exports.up = function(knex) {
  return knex.schema.createTable('users', function(table) {
    table.increments('id').primary();
    table.string('address').unique().notNullable();
    table.string('public_key').notNullable();
    table.string('did').unique();
    table.timestamp('created_at').defaultTo(knex.fn.now());
    table.timestamp('updated_at').defaultTo(knex.fn.now());
    
    table.index(['address']);
    table.index(['did']);
  });
};

exports.down = function(knex) {
  return knex.schema.dropTable('users');
};
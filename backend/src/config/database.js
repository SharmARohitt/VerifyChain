// Simple database configuration for development
// In production, you would use a proper database connection

class MockDatabase {
  constructor() {
    this.data = {
      users: [],
      credentials: [],
      verification_requests: []
    };
  }

  // Mock database methods
  async query(sql, params = []) {
    console.log('Mock DB Query:', sql, params);
    return { rows: [] };
  }

  async insert(table, data) {
    console.log('Mock DB Insert:', table, data);
    if (!this.data[table]) {
      this.data[table] = [];
    }
    const id = this.data[table].length + 1;
    const record = { id, ...data, created_at: new Date() };
    this.data[table].push(record);
    return record;
  }

  async select(table, where = {}) {
    console.log('Mock DB Select:', table, where);
    if (!this.data[table]) {
      return [];
    }
    return this.data[table].filter(record => {
      return Object.keys(where).every(key => record[key] === where[key]);
    });
  }

  async update(table, where, data) {
    console.log('Mock DB Update:', table, where, data);
    if (!this.data[table]) {
      return null;
    }
    const records = this.data[table];
    for (let i = 0; i < records.length; i++) {
      const record = records[i];
      const matches = Object.keys(where).every(key => record[key] === where[key]);
      if (matches) {
        records[i] = { ...record, ...data, updated_at: new Date() };
        return records[i];
      }
    }
    return null;
  }

  async delete(table, where) {
    console.log('Mock DB Delete:', table, where);
    if (!this.data[table]) {
      return false;
    }
    const initialLength = this.data[table].length;
    this.data[table] = this.data[table].filter(record => {
      return !Object.keys(where).every(key => record[key] === where[key]);
    });
    return this.data[table].length < initialLength;
  }
}

const db = new MockDatabase();

module.exports = db;
const migration = {
  id: '005_products_notifications',
  description: 'Tabla de productos para marketplace y notificaciones básicas',
  up: async (db) => {
    await db.query(`
      CREATE TABLE IF NOT EXISTS products (
        id UUID PRIMARY KEY,
        merchant_id UUID REFERENCES bnpl_merchants(id) ON DELETE SET NULL,
        name TEXT NOT NULL,
        price NUMERIC(18,2) NOT NULL,
        currency TEXT NOT NULL DEFAULT 'DOP',
        status TEXT NOT NULL DEFAULT 'active',
        metadata JSONB NOT NULL DEFAULT '{}'::jsonb,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.query(`
      CREATE TABLE IF NOT EXISTS notifications (
        id UUID PRIMARY KEY,
        user_id UUID NOT NULL REFERENCES users(id) ON DELETE CASCADE,
        channel TEXT NOT NULL,
        template TEXT NOT NULL,
        payload JSONB NOT NULL DEFAULT '{}'::jsonb,
        status TEXT NOT NULL DEFAULT 'pending',
        sent_at TIMESTAMPTZ,
        created_at TIMESTAMPTZ NOT NULL DEFAULT NOW()
      );
    `);

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_products_merchant_status
      ON products (merchant_id, status);
    `);

    await db.query(`
      CREATE INDEX IF NOT EXISTS idx_notifications_user_status
      ON notifications (user_id, status, created_at);
    `);
  }
};

export default migration;

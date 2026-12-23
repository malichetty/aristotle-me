-- Plain totals, such as how many people liked or copied the Work Wrapped skill
CREATE TABLE IF NOT EXISTS counts (
  name TEXT PRIMARY KEY,
  total INTEGER NOT NULL DEFAULT 0
);

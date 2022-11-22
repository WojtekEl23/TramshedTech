CREATE Table if not exists `Spaces` (
  `ID` INTEGER NOT NULL PRIMARY KEY AUTOINCREMENT,
  `name` TEXT,
  `photo` TEXT,
  `extraPhotos` TEXT,
  `description` TEXT,
  `website` TEXT,
  `email` TEXT,
  `number` NUMERIC,
  `times` TEXT,
  `instructions` TEXT
);

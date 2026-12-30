-- Seed SQLite read-model for ls-krds-ui-tests.
-- Compiled into a .sqlite artifact by docker/scripts/data-bridge-stub/server.mjs
-- and uploaded to floci (local S3) so ls-keeper-data-api loads deterministic test data.

CREATE TABLE Holding (
    Id TEXT PRIMARY KEY,
    Cph TEXT NOT NULL UNIQUE,
    FeatureName TEXT,
    CphType TEXT,
    StartDate INTEGER,
    EndDate INTEGER,
    Udprn INTEGER,
    SaonDescription TEXT,
    SaonStartNumber TEXT,
    SaonStartNumberSuffix TEXT,
    SaonEndNumber TEXT,
    SaonEndNumberSuffix TEXT,
    PaonDescription TEXT,
    PaonStartNumber TEXT,
    PaonStartNumberSuffix TEXT,
    PaonEndNumber TEXT,
    PaonEndNumberSuffix TEXT,
    Street TEXT,
    Town TEXT,
    Locality TEXT,
    Postcode TEXT,
    UkInternalCode TEXT,
    Easting INTEGER,
    Northing INTEGER,
    OsMapReference TEXT
);

CREATE TABLE Party (
    Id TEXT PRIMARY KEY,
    SourcePartyId TEXT NOT NULL UNIQUE,
    PersonTitle TEXT,
    GivenName TEXT,
    Initials TEXT,
    FamilyName TEXT,
    OrganisationName TEXT,
    Email TEXT,
    Mobile TEXT,
    Telephone TEXT,
    AddressLine1 TEXT,
    AddressStreet TEXT,
    AddressTown TEXT,
    AddressLocality TEXT,
    AddressNation TEXT,
    AddressPostcode TEXT,
    AddressCountryCode TEXT
);

CREATE TABLE Herd (
    Id TEXT PRIMARY KEY,
    HoldingId TEXT NOT NULL,
    Herdmark TEXT NOT NULL,
    AnimalGroupFromDate INTEGER,
    AnimalGroupToDate INTEGER,
    AnimalSpeciesCode TEXT NOT NULL
);

CREATE TABLE PartyRole (
    Id TEXT PRIMARY KEY,
    PartyId TEXT NOT NULL,
    HoldingId TEXT NOT NULL,
    HerdId TEXT,
    Role TEXT NOT NULL
);

CREATE TABLE HoldingAnimalProfile (
    Id TEXT PRIMARY KEY,
    HoldingId TEXT NOT NULL,
    AnimalSpeciesCode TEXT NOT NULL
);

CREATE TABLE PartyContact (
    PartyId TEXT NOT NULL,
    Type TEXT NOT NULL,
    Value TEXT NOT NULL,
    Ordinal INTEGER NOT NULL,
    PRIMARY KEY (PartyId, Type, Value)
);
CREATE INDEX ix_party_contact_type_value ON PartyContact (Type, Value);

-- Seeded CPH holder: cph-holder@example.com -> 15/001/0001 (Meadow View Farm)
INSERT INTO Holding (
    Id, Cph, FeatureName, CphType, StartDate,
    PaonDescription, Street, Town, Locality, Postcode, UkInternalCode
) VALUES (
    'holding-15-001-0001',
    '15/001/0001',
    'Meadow View Farm',
    'permanent',
    1609459200,
    'Meadow View',
    'High Street',
    'CHELMSFORD',
    'Broomfield',
    'CM1 7XX',
    'England'
);

INSERT INTO Party (
    Id, SourcePartyId, PersonTitle, GivenName, FamilyName, Email
) VALUES (
    'party-cph-holder-1',
    'C150010001',
    'Mr',
    'Sam',
    'Holder',
    'cph-holder@example.com'
);

INSERT INTO PartyRole (
    Id, PartyId, HoldingId, Role
) VALUES (
    'pr-cph-holder-1',
    'party-cph-holder-1',
    'holding-15-001-0001',
    'holder'
);

INSERT INTO PartyContact (
    PartyId, Type, Value, Ordinal
) VALUES (
    'party-cph-holder-1',
    'email',
    'cph-holder@example.com',
    1
);

-- Seeded multi-holding CPH holder: multi-holder@example.com -> 15/002/0001 (Oakwood Farm) & 15/002/0002 (Riverbank Farm)
INSERT INTO Holding (
    Id, Cph, FeatureName, CphType, StartDate,
    PaonDescription, Street, Town, Locality, Postcode, UkInternalCode
) VALUES
(
    'holding-15-002-0001',
    '15/002/0001',
    'Oakwood Farm',
    'permanent',
    1609459200,
    'Oakwood',
    'Mill Lane',
    'CHELMSFORD',
    'Writtle',
    'CM1 3AA',
    'England'
),
(
    'holding-15-002-0002',
    '15/002/0002',
    'Riverbank Farm',
    'permanent',
    1609459200,
    'Riverbank',
    'Church Road',
    'CHELMSFORD',
    'Writtle',
    'CM1 3AB',
    'England'
);

INSERT INTO Party (
    Id, SourcePartyId, PersonTitle, GivenName, FamilyName, Email
) VALUES (
    'party-multi-holder-1',
    'C150020001',
    'Ms',
    'Pat',
    'Green',
    'multi-holder@example.com'
);

INSERT INTO PartyRole (
    Id, PartyId, HoldingId, Role
) VALUES
(
    'pr-multi-holder-1',
    'party-multi-holder-1',
    'holding-15-002-0001',
    'holder'
),
(
    'pr-multi-holder-2',
    'party-multi-holder-1',
    'holding-15-002-0002',
    'holder'
);

INSERT INTO PartyContact (
    PartyId, Type, Value, Ordinal
) VALUES (
    'party-multi-holder-1',
    'email',
    'multi-holder@example.com',
    1
);

-- Seeded CPH holder for LKPR-436 People with access tests: no-delegates-holder@example.com -> 15/003/0001 (Green Valley Farm)
INSERT INTO Holding (
    Id, Cph, FeatureName, CphType, StartDate,
    PaonDescription, Street, Town, Locality, Postcode, UkInternalCode
) VALUES (
    'holding-15-003-0001',
    '15/003/0001',
    'Green Valley Farm',
    'permanent',
    1609459200,
    'Green Valley',
    'Station Road',
    'CHELMSFORD',
    'Great Baddow',
    'CM2 7AA',
    'England'
);

INSERT INTO Party (
    Id, SourcePartyId, PersonTitle, GivenName, FamilyName, OrganisationName, Email
) VALUES (
    'party-no-delegates-holder-1',
    'C150030001',
    'Mr',
    'Alex',
    'Turner',
    'Green Valley Farms Ltd',
    'no-delegates-holder@example.com'
);

INSERT INTO PartyRole (
    Id, PartyId, HoldingId, Role
) VALUES (
    'pr-no-delegates-holder-1',
    'party-no-delegates-holder-1',
    'holding-15-003-0001',
    'holder'
);

INSERT INTO PartyContact (
    PartyId, Type, Value, Ordinal
) VALUES (
    'party-no-delegates-holder-1',
    'email',
    'no-delegates-holder@example.com',
    1
);

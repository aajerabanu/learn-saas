-- V3 uses the V2 record store. One installation per catalog, including isolated demos.
create unique index if not exists cloudpath_curriculum_version
on cloudpath.records(owner, (data->>'version')) where kind='installation';
create index if not exists cloudpath_learning_path
on cloudpath.records(owner,kind,(data->>'path'));

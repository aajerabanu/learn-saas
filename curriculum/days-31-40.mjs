export const fourthTen = [
  {
    focus: '3.5 · Follow an IPv4 packet',
    theory:
      'A route table matches destination addresses to targets. The most specific matching route wins. Public subnets have a direct route to an internet gateway. An instance also needs a public IPv4 address and permitted traffic for direct IPv4 internet access. A private worker can instead send outbound requests through a public NAT gateway.',
    architect:
      'For independent outbound paths, place a public NAT gateway in each used Availability Zone and route workers to their local gateway.',
    developer:
      'Separate DNS failures from connection timeouts. Record the resolved address before tracing routes and traffic rules.',
    lab: 'Draw a worker at 10.0.2.8, a public NAT gateway and an internet gateway. Label both default routes. Trace an update request and its response in different colors.',
    challenge:
      'The worker reaches the internet. Can a vendor initiate a new connection through that NAT gateway?',
    solution:
      'No. NAT tracks outbound connections and maps their replies. A new inbound connection has no matching entry.',
    task: 'Submit a two-subnet diagram and predict what happens if the public subnet loses its default route.',
    rubric:
      'Show both route targets, address translation and why external updates fail while local traffic still works.',
    facts: [
      [
        'Internet gateway',
        'A public subnet needs a direct VPC attachment for internet traffic.',
        'The internet gateway connects the VPC to the internet.',
      ],
      [
        'Public NAT gateway',
        'Private IPv4 workers need outbound internet updates without accepting unsolicited inbound sessions.',
        'Public NAT translates outbound traffic and maps replies.',
      ],
      [
        'Local route',
        'Two subnets communicate within the same VPC CIDR using its default internal path.',
        'The local route covers the VPC address range.',
      ],
      [
        '0.0.0.0/0',
        'A route needs a destination matching any IPv4 address when no more specific entry applies.',
        'A zero-length prefix matches every IPv4 address.',
      ],
      [
        'Subnet route table',
        'An engineer must inspect which target receives traffic for a given destination prefix.',
        'The associated table lists destination and target pairs.',
      ],
    ],
  },
  {
    focus: '3.5 · Traffic rules and return paths',
    theory:
      'Security groups apply to network interfaces and track connections. They contain allow rules. Network ACLs operate at subnet boundaries and evaluate numbered allow and deny rules in ascending order. Each direction is checked independently. For HTTPS the client usually chooses a temporary source port while the server listens on 443.',
    architect:
      'Limit database access to the application security group. Document any subnet restrictions separately.',
    developer:
      'Read a connection as two address and port pairs. Reverse both pairs to predict the reply.',
    lab: 'On paper send a request from client port 52000 to server port 443 across subnets. Write the inbound and outbound ACL checks at the server subnet.',
    challenge:
      'The server ACL permits inbound 443 and outbound 443 only. Why does the client wait?',
    solution:
      'The reply targets client port 52000. Permit the appropriate client port range and destination in the outbound ACL.',
    task: 'Submit a request and response table with a proposed rule for each direction and the expected result.',
    rubric:
      'Include both port pairs, rule order and the difference between tracked replies and independent ACL checks.',
    facts: [
      [
        'Security group',
        'An instance needs stateful filtering with automatic reply traffic.',
        'Connection tracking permits responses to allowed requests.',
      ],
      [
        'Network ACL',
        'A team needs an explicit deny at a subnet boundary.',
        'Subnet ACLs support both allow and deny entries.',
      ],
      [
        'Rule 90 denies',
        'ACL rule 90 denies a source and rule 110 allows it. Both match and no earlier rule matches.',
        'The first matching ACL entry decides the result.',
      ],
      [
        'Destination port 52000',
        'A server replies to a client that opened HTTPS from port 52000. Identify the reply destination port.',
        'The client source port becomes the reply destination.',
      ],
      [
        'Destination port 443',
        'A client sends its initial request to a standard HTTPS listener. Identify the server destination port.',
        'The HTTPS listener receives the request on 443.',
      ],
    ],
  },
  {
    focus: '3.5 · Deliver a global application',
    theory:
      'DNS resolves a name before the client connects. CloudFront can serve cached content near viewers and fetch missing content from an origin. Global Accelerator routes traffic over the AWS network to healthy regional endpoints through static addresses. API Gateway exposes managed APIs with request controls.',
    architect:
      'Separate public assets from personalized routes. Disable shared caching for account responses unless isolation is explicitly designed and tested.',
    developer:
      'Publish changed assets under versioned names so clients can request the new version immediately.',
    lab: 'Sketch a shop with a public logo and private order history. Trace a first logo request, a cache hit and two signed-in requests.',
    challenge:
      'Why might the origin receive one logo request but two order requests?',
    solution:
      'The second logo request can reuse a fresh cached copy. Each private request passes through for authorization and a user-specific response.',
    task: 'Submit a delivery diagram for a shop whose partners also need fixed entry IP addresses for a separate TCP service.',
    rubric:
      'Identify DNS, cache behavior, API controls and the static TCP entry point. Explain how private responses remain isolated.',
    facts: [
      [
        'Amazon Route 53',
        'A shop needs a public hosted zone with an alias record pointing its root domain to a CloudFront distribution.',
        'Route 53 hosts DNS zones and answers record queries.',
      ],
      [
        'Amazon CloudFront',
        'Viewers repeatedly fetch the same images and need edge caching.',
        'CloudFront serves cached copies from edge locations.',
      ],
      [
        'AWS Global Accelerator',
        'A global TCP application needs fixed anycast IP addresses and healthy regional targets.',
        'The accelerator directs connections to healthy endpoints.',
      ],
      [
        'Amazon API Gateway',
        'A team wants managed REST routes with throttling and authorization.',
        'API Gateway manages API requests and access controls.',
      ],
      [
        'Versioned asset names',
        'A publisher wants a changed logo to use a new cache key without waiting for expiry.',
        'Changing the object path distinguishes the new asset.',
      ],
    ],
  },
  {
    focus: '3.5 · Private and hybrid connectivity',
    theory:
      'A Site-to-Site VPN uses encrypted tunnels, commonly over the internet. Direct Connect provides a dedicated network connection and requires separate planning for encryption. VPC endpoints connect workloads to supported services. Gateway endpoints use routes for S3 or DynamoDB. Interface endpoints use private addresses on network interfaces.',
    architect:
      'Choose connectivity by destination, bandwidth, encryption and failure tolerance. Plan a backup path for office connectivity.',
    developer:
      'Check DNS resolution, endpoint policy and identity permissions independently when a private service call fails.',
    lab: 'Draw an office tunnel and a private worker reading regional S3 data. Mark the route table associated with the S3 gateway endpoint.',
    challenge:
      'The worker reaches S3 but receives AccessDenied. Should you add NAT?',
    solution:
      'No. A service denial indicates the request reached a service. Check identity, endpoint and bucket policies plus relevant key permissions.',
    task: 'Submit a decision table for an office tunnel, dedicated circuit and private S3 access.',
    rubric:
      'Name the service for each, explain encryption assumptions and list two permission checks.',
    facts: [
      [
        'AWS Site-to-Site VPN',
        'An office router needs encrypted tunnels over its existing internet connection to AWS.',
        'This VPN connects networks using IPsec.',
      ],
      [
        'AWS Direct Connect',
        'A company wants a dedicated network connection from its premises to AWS.',
        'Direct Connect provides a dedicated path with separate encryption choices.',
      ],
      [
        'Gateway endpoint',
        'A private subnet needs route-table access to regional S3 without a NAT device or endpoint network interfaces.',
        'An S3 gateway endpoint uses route table entries.',
      ],
      [
        'Interface endpoint',
        'A supported service must be reached through private endpoint network interfaces in subnets.',
        'Interface endpoints use AWS PrivateLink and private addresses.',
      ],
      [
        'AWS Client VPN',
        'Individual remote staff need a managed VPN client connection to private resources.',
        'Client VPN supports individual remote users.',
      ],
    ],
  },
  {
    focus: '3.6 · Protect S3 objects',
    theory:
      'An S3 bucket contains objects identified by keys. A slash in a key creates a useful prefix for listing. Versioning retains separate versions when a key is overwritten. A normal delete in a versioning-enabled bucket adds a delete marker. Encryption protects stored bytes while permissions govern access.',
    architect:
      'Keep public access blocked and choose a key management model that matches audit requirements. Budget for noncurrent versions.',
    developer:
      'Record the bucket, exact key and version ID when reproducing a failed file import.',
    lab: 'Model a private bucket on paper. Write red then blue to notes/color.txt, assign v1 and v2, then add a delete marker. Predict a normal read and a permitted v1 read.',
    challenge: 'How can you make red current while keeping the blue version?',
    solution:
      'Copy v1 back to the same key as a new version. Verify the latest content and retain v2 in history.',
    task: 'Submit a version timeline and a recovery procedure for an accidental overwrite.',
    rubric:
      'Identify the key, versions, delete marker, authorized reader and verification step without exposing the bucket.',
    facts: [
      [
        'Object key',
        'An application needs the exact name of an object within a bucket.',
        'The key includes its full prefix and filename.',
      ],
      [
        'S3 Versioning',
        'A team needs previous revisions after repeated writes to one key.',
        'Versioning preserves distinct object revisions.',
      ],
      [
        'Delete marker',
        'A normal delete hides the current object in a versioning-enabled bucket while older versions remain. Identify the new entry.',
        'A current delete marker hides the object from ordinary reads.',
      ],
      [
        'S3 Block Public Access',
        'Administrators want guardrails against accidental public bucket policies and ACLs.',
        'Block Public Access restricts public grants.',
      ],
      [
        'SSE-KMS',
        'A team requires S3 server-side encryption using an AWS KMS key.',
        'SSE-KMS integrates object encryption with KMS key controls.',
      ],
    ],
  },
  {
    focus: '3.6 · Storage cost and retrieval time',
    theory:
      'Choose a storage class by how often data is read and how long a reader can wait. Some archive classes require a restore request before reading. Lifecycle rules automate transitions and expiration. Replication makes additional copies under configured rules. These solve different problems.',
    architect:
      'Compare storage, retrieval, transition and minimum duration charges. Verify retention requirements before enabling expiration.',
    developer:
      'Represent a pending restore in the application and notify the reader when the temporary copy is available.',
    lab: 'Classify daily thumbnails, unpredictable reports and seven-year records with a two-day retrieval window. Write a proposed lifecycle rule for the records.',
    challenge:
      'An auditor suddenly needs any archived file in seconds. Does Deep Archive still fit?',
    solution:
      'No. Existing archives require restoration. Plan an instant-access class for future requests and restore existing records ahead of need.',
    task: 'Submit a storage policy with access frequency, maximum wait and retention for each dataset.',
    rubric:
      'Justify three choices, account for retrieval fees and distinguish copies from transitions.',
    facts: [
      [
        'S3 Standard',
        'Popular assets are read continuously and require frequent access without retrieval charges.',
        'Standard suits frequently accessed data.',
      ],
      [
        'S3 Intelligent-Tiering',
        'Access changes unpredictably and the team wants automatic tier movement based on usage.',
        'Intelligent-Tiering monitors eligible objects and moves them between tiers.',
      ],
      [
        'S3 Glacier Instant Retrieval',
        'Rarely read archives must be retrieved in milliseconds using a Glacier storage class.',
        'Instant Retrieval serves archived objects directly.',
      ],
      [
        'S3 Glacier Deep Archive',
        'Long-term records can wait two days and the priority is the lowest S3 storage price per GB.',
        'Deep Archive trades longer restore time for low storage rates.',
      ],
      [
        'S3 Lifecycle',
        'An administrator wants a rule to transition eligible objects after 90 days and expire them after retention ends.',
        'Lifecycle rules automate age-based actions.',
      ],
    ],
  },
  {
    focus: '3.6 · Block, file and backup services',
    theory:
      'Block storage presents a disk to an operating system. File storage exposes directories through protocols such as NFS or SMB. A gateway can connect existing on-premises workflows to cloud storage. A backup creates recovery points that you must test.',
    architect:
      'Select storage by protocol and sharing requirements. Specify acceptable data loss and maximum recovery time separately.',
    developer:
      'Test file locking and concurrent writes before moving a local application to shared files.',
    lab: 'Draw a Linux boot disk, shared Linux uploads and a Windows share. For a simulated disk restore, compare a known file and its timestamp on a separate recovered volume.',
    challenge:
      'A share is available but someone overwrote a file yesterday. Is high availability enough?',
    solution:
      'No. Availability keeps the share reachable. Recover a known good copy from before the overwrite and verify it separately.',
    task: 'Submit a storage map and a recovery checklist with a timed file validation.',
    rubric:
      'Match each protocol to a service, name a recovery point and protect the live copy during testing.',
    facts: [
      [
        'Amazon EBS',
        'An EC2 instance needs a persistent block device for its operating system.',
        'EBS presents volumes as block devices.',
      ],
      [
        'Amazon EFS',
        'Linux instances in several Availability Zones need a shared Regional NFS file system.',
        'Regional EFS supports concurrent NFS clients.',
      ],
      [
        'Amazon FSx for Windows File Server',
        'A Windows team needs a managed native Windows file system with SMB and Active Directory integration.',
        'This FSx offering supports Windows file sharing.',
      ],
      [
        'Amazon S3 File Gateway',
        'An office appliance must present a local file share backed by S3 objects.',
        'This Storage Gateway option translates file operations into S3 object operations.',
      ],
      [
        'AWS Backup',
        'Operators want centralized backup schedules and retention across supported services.',
        'AWS Backup manages protection plans and recovery points.',
      ],
    ],
  },
  {
    focus: '3.4 · Relational reads and failover',
    theory:
      'Relational databases use tables and relationships. Transactions can commit related changes together. RDS manages common database operations. Aurora is a relational engine compatible with MySQL or PostgreSQL. A standard RDS Multi-AZ DB instance uses a synchronous standby for failover. Read replicas can serve queries but may lag.',
    architect:
      'Plan availability and read scaling separately. Multi-AZ DB clusters have readable instances, unlike the standby in a standard Multi-AZ DB instance deployment.',
    developer:
      'After a purchase, read the committed order from the writer when freshness matters. Reconnect after failover and check transaction outcome before retrying.',
    lab: 'Draw a writer, standard standby and asynchronous replica. At 10:00 an order commits and at 10:02 it reaches the replica. Route a receipt and a weekly report at 10:01.',
    challenge:
      'The receipt is missing on the replica. Should the app submit the purchase again?',
    solution:
      'No. Look up the order ID on the writer. The replica may still be catching up and a duplicate purchase could charge twice.',
    task: 'Submit a read-routing diagram and a failover test plan for checkout.',
    rubric:
      'Explain the standby role, replica lag, receipt freshness and duplicate prevention.',
    facts: [
      [
        'RDS Multi-AZ DB instance',
        'A database needs automatic failover to a synchronous standby that does not serve application reads.',
        'This deployment maintains a standby in another Availability Zone.',
      ],
      [
        'RDS read replica',
        'An existing RDS MySQL instance needs to offload reports that tolerate stale data.',
        'A read replica can serve reporting queries separately.',
      ],
      [
        'Writer instance',
        'A receipt query must see the latest committed purchase despite replica lag.',
        'The writer holds the committed change before asynchronous replicas catch up.',
      ],
      [
        'Amazon Aurora',
        'A team wants the AWS cloud-native relational engine offering MySQL and PostgreSQL compatibility.',
        'Aurora provides compatible relational engine editions.',
      ],
      [
        'Database transaction',
        'Two related balance updates must succeed or roll back together.',
        'An atomic transaction commits all included changes together.',
      ],
    ],
  },
  {
    focus: '3.4 · Match data stores to queries',
    theory:
      'Begin with the question an application asks most often. DynamoDB supports key-value and document access. Neptune follows graph relationships. DocumentDB supports compatible MongoDB workloads. ElastiCache keeps frequently requested values in memory. A cache miss must have a defined fallback.',
    architect:
      'Choose keys that spread demand. Keep an authoritative source for data that must survive cache eviction.',
    developer:
      'On a cache miss, read the source, populate the cache with an expiry and return the result. Invalidate stale entries after updates.',
    lab: 'Simulate three reads of product P7 priced at 20. Start with an empty cache. Change the source price to 24 after read two and trace read three with and without invalidation.',
    challenge: 'Can a checkout rely on a cached price of 20 until expiry?',
    solution:
      'Recheck the authoritative price before purchase and confirm the new amount with the buyer. Expiry alone permits a stale interval.',
    task: 'Submit a query map for carts, product caching, friend recommendations and a compatible document application.',
    rubric:
      'Give each query a service, example input and expected result. Explain cache eviction and stale prices.',
    facts: [
      [
        'Amazon DynamoDB',
        'A serverless cart store needs low-latency lookups by customer partition key and item sort key.',
        'DynamoDB supports composite primary keys and managed scaling.',
      ],
      [
        'Amazon ElastiCache',
        'A team needs a managed in-memory cache for popular product lookups.',
        'ElastiCache reduces repeated source reads.',
      ],
      [
        'Amazon Neptune',
        'Investigators must traverse several hops of connected accounts and devices.',
        'Neptune models graph vertices and edges.',
      ],
      [
        'Amazon DocumentDB',
        'A team has validated its MongoDB API requirements and wants a compatible managed document database.',
        'DocumentDB supports compatible document queries. Verify required features before migration.',
      ],
      [
        'Cache miss',
        'A requested key is absent from the cache and the application must fetch the source value. Identify this event.',
        'An absent key triggers the fallback read.',
      ],
    ],
  },
  {
    focus: '3.4 · Migrate and reconcile data',
    theory:
      'A migration can change database engines or move between compatible systems. Assess schema compatibility first. Convert unsupported structures and test queries. A full load copies existing rows. Change data capture can replicate subsequent committed changes from supported sources while applications keep running.',
    architect:
      'Define a cutover window, acceptable lag and rollback criteria before copying data. Treat file transfers separately from database replication.',
    developer:
      'Test data types, time zones and application queries. Compare business totals at the same logical cutoff.',
    lab: 'Use source invoices A=40, B=60 and target A=45, B=55. Compare counts, totals and individual IDs. Then simulate a new source invoice C=10 and replay it once.',
    challenge:
      'Both sides now total 110 with three invoices. Is it safe to switch?',
    solution:
      'No. A and B still differ by five each. Correct the mapping, reconcile each ID and confirm replication has caught up before switching.',
    task: 'Submit a migration runbook for a supported cross-engine move with a separate folder of attachments.',
    rubric:
      'Include schema assessment, initial load, ongoing changes, file transfer, per-record validation and a stop condition.',
    facts: [
      [
        'DMS Schema Conversion',
        'Before copying rows a team needs to assess and convert supported database structures between engines.',
        'Schema conversion identifies incompatible objects and produces target definitions for supported conversions.',
      ],
      [
        'DMS full load',
        'An empty target needs an initial copy of existing rows from a supported source.',
        'Full load transfers the existing dataset.',
      ],
      [
        'DMS change data capture',
        'A migration must replicate ongoing committed changes from a supported database log.',
        'CDC processes source changes as replication continues.',
      ],
      [
        'AWS DataSync',
        'A team needs to transfer a directory of attachments from an on-premises NFS share to S3.',
        'DataSync moves file and object data between supported locations.',
      ],
      [
        'Per-record reconciliation',
        'Two datasets have equal counts and totals but offsetting errors are suspected. Choose a validation method.',
        'Comparing values by stable ID exposes differences hidden by aggregates.',
      ],
    ],
  },
];

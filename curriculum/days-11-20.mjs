// Aajera Space’s original exercises. Each lab extends the existing numbered worksheet.
export const secondTen = [
  {
    focus: '3.2 · Regions, zones and edge locations',
    theory:
      'Choose a Region by hard constraints first. If customer records must remain in a country, exclude other locations before comparing service availability, latency and cost. Within a Region, separate redundant resources across Availability Zones. An edge cache can shorten delivery paths for public files, but it does not replace the origin or provide database recovery.',
    architect:
      'A two-zone web tier still has a single point of failure if both zones depend on one database instance. Trace storage and routing dependencies as well as servers.',
    developer:
      'Set the intended Region in the SDK configuration. Keep personalized responses out of a shared cache and give versioned public assets explicit cache lifetimes.',
    lab: 'Sketch a portal with two application zones and a Multi-AZ database in one permitted Region. Trace a public logo and a private account lookup separately. Cross out one zone and trace both requests again.',
    challenge:
      'A cached logo still loads while all account requests fail. Does that prove the Region is healthy?',
    solution:
      'No. A cache hit can return a public asset without reaching the origin. Check the application endpoint, target health and database separately. Regional recovery needs a separate plan consistent with residency rules.',
    task: 'Submit a two-zone placement diagram for a student portal. Explain your Region choice, the path for each request and the behavior during a zone outage.',
    rubric:
      'Show the residency constraint, redundant compute and database failover. Label which content may be cached and identify a regional risk.',
    facts: [
      [
        'AWS Region',
        'A bank must select a geographic deployment area before comparing latency.',
        'A Region is the geographic boundary used to choose where regional resources run.',
      ],
      [
        'Availability Zone',
        'A team needs a second isolated infrastructure location inside its existing Region.',
        'An Availability Zone is a separate failure boundary within a Region.',
      ],
      [
        'CloudFront edge location',
        'A viewer requests a cached public image near their city. Where can the cache hit be served?',
        'An edge location can serve cached content without fetching it again from the origin.',
      ],
      [
        'Multi-AZ deployment',
        'A service must survive a single zone failure while remaining in one Region.',
        'A correctly sized multi-zone design keeps healthy capacity and data available across zones.',
      ],
      [
        'Multi-Region recovery',
        'A business must restore operations outside an unavailable Region and permits a second geography.',
        'Regional recovery requires data and application recovery arrangements beyond the affected Region.',
      ],
    ],
  },
  {
    focus: '1.2 · Well-Architected design trade-offs',
    theory:
      'The six pillars are different questions about the same workload. Operational excellence concerns how teams operate and improve. Security protects information. Reliability addresses failures and recovery. Performance efficiency matches resources to workload needs. Cost optimization looks at business value per unit of spend. Sustainability seeks to reduce environmental impact through efficient resource use.',
    architect:
      'For a checkout service, compare the cost of spare capacity with the cost of downtime. Agree on a measurable recovery target before choosing the design.',
    developer:
      'Make releases repeatable, record request latency and error rate, and define when to roll back. Measure the same workload before and after a change.',
    lab: 'Make a six-row review for a checkout API. For each pillar record one risk, one improvement and a measurement. Use a fictional baseline of 800 ms p95 latency and 2% failed requests.',
    challenge:
      'A change lowers p95 latency to 400 ms but raises failed requests to 6%. Should the team call it a success?',
    solution:
      'Latency halved, but the failure rate tripled. Check whether failed requests returned quickly and distorted latency. Compare successful requests separately and roll back if the error threshold is breached.',
    task: 'Write a release decision for the checkout change. Include two measured outcomes, a rollback condition and one improvement that reduces wasted capacity.',
    rubric:
      'Cover all six pillars in the worksheet. In your decision distinguish speed, successful completion, operating procedure and resource consumption.',
    facts: [
      [
        'Operational excellence',
        'Engineers need repeatable deployment runbooks and post-incident learning.',
        'This pillar focuses on running and continually improving operations.',
      ],
      [
        'Reliability',
        'A team rehearses database restoration against a recovery deadline.',
        'Restoring service after failure is a reliability concern.',
      ],
      [
        'Performance efficiency',
        'A team benchmarks processor families to meet a response-time goal.',
        'Workload-specific benchmarking helps match compute resources to performance needs.',
      ],
      [
        'Cost optimization',
        'Finance compares spend per successful checkout across designs.',
        'Cost per business outcome measures the value obtained from spending.',
      ],
      [
        'Sustainability',
        'A team measures and reduces compute hours wasted per thousand transactions to lower environmental impact.',
        'Improving utilization can reduce the resources required for the same work.',
      ],
    ],
  },
  {
    focus: '1.3, 1.4 · Migration decisions and AWS CAF',
    theory:
      'AWS Cloud Adoption Framework organizes readiness across business, people, governance, platform, security and operations. The migration strategies address a different question, what to do with each workload. Rehost keeps the application largely unchanged. Replatform makes targeted changes. Refactor changes the design. Repurchase replaces a product, relocate moves a platform, retain postpones migration and retire removes an unnecessary workload.',
    architect:
      'Inventory dependencies before grouping applications into migration waves. A service may look unused during the week yet still supply month-end payroll.',
    developer:
      'Document dependencies on local files and fixed hostnames. Rehearse a cutover with fictional records, compare totals and plan how to handle writes if rollback is necessary.',
    lab: 'Add a dependency column to the migration log. Billing exports a nightly file consumed by finance. Assign both owners, a cutover order and a test that would stop the move.',
    challenge:
      'The new system shows 998 paid invoices versus 1,000 at source. The home page is healthy. Proceed?',
    solution:
      'Pause the cutover. Compare the same snapshot and reconcile missing IDs and amounts. Account for in-flight writes before deciding whether rollback or another copy is safe.',
    task: 'Submit a decision log for a legacy VM, a self-managed database and an unused reporting tool. Give a strategy, owner, dependency and acceptance test for each.',
    rubric:
      'Justify three choices, include one AWS CAF readiness gap and specify a rollback trigger based on data correctness.',
    facts: [
      [
        'Rehost',
        'A deadline requires moving an existing VM with minimal application change.',
        'Rehosting moves the workload largely as it stands.',
      ],
      [
        'Replatform',
        'A team moves MySQL to managed RDS with minor connection changes and keeps the application design.',
        'Moving to a managed platform with limited changes fits replatforming.',
      ],
      [
        'Refactor',
        'An application is redesigned into independently scaling event-driven components.',
        'Substantial architectural change is refactoring.',
      ],
      [
        'Retire',
        'A duplicate application has no remaining consumers or retention obligations and can be decommissioned.',
        'Retiring removes workloads that are no longer needed.',
      ],
      [
        'AWS Cloud Adoption Framework',
        'Leadership needs a structured review of staffing, governance and platform readiness.',
        'AWS CAF guides organizational transformation across six perspectives.',
      ],
    ],
  },
  {
    focus: '1.4 · Economics and break-even analysis',
    theory:
      'Total cost of ownership compares alternatives over the same period and workload. Include upfront purchases, migration, licenses, labor, maintenance, storage and network transfer. Separate one-time and recurring costs. Variable pricing reduces the need to buy peak capacity but does not guarantee savings. Rightsizing uses observed demand to select adequate capacity.',
    architect:
      'Compare designs at equal availability and throughput. A single VM is a misleading cost baseline for a redundant service.',
    developer:
      'Measure cost per successful job. A retry loop can increase requests, logs and transfer even if the number of completed jobs is unchanged.',
    lab: 'Extend the 36-month comparison with an extra cloud transfer cost of 12 units per month. Recalculate with and without the 30-unit monthly staffing saving.',
    challenge:
      'With the transfer cost included, what monthly saving makes the two choices equal?',
    solution:
      'On-premises costs 6,480 units. Cloud costs 600 + 182 × 36 = 7,152 before savings and 6,072 after saving 30 per month. Break-even savings are 672 ÷ 36, approximately 18.67 per month.',
    task: 'Prepare a three-year recommendation with a table of one-time costs, monthly costs and totals. State what happens if staffing savings never materialize.',
    rubric:
      'Show consistent units and assumptions, calculate both outcomes and identify the break-even point. Treat all prices as fictional.',
    facts: [
      [
        'Capital expenditure',
        'A firm purchases servers upfront for several years of use.',
        'The purchase is an investment in long-lived equipment.',
      ],
      [
        'Operating expenditure',
        'A company incurs monthly usage charges for rented compute.',
        'Recurring service consumption is an operating expense in this example.',
      ],
      [
        'Rightsizing',
        'Metrics show an oversized instance can meet peak demand on a smaller size.',
        'Rightsizing aligns capacity with measured requirements.',
      ],
      [
        'Economies of scale',
        'A provider spreads infrastructure costs across a very large customer base to reduce unit costs.',
        'Scale can lower average costs through aggregated purchasing and operations.',
      ],
      [
        'Total cost of ownership',
        'A board needs a comparison including hardware, staffing, migration and maintenance over three years.',
        'TCO captures costs across the full comparison period.',
      ],
    ],
  },
  {
    focus: '2.1 · Shared responsibility across services',
    theory:
      'AWS protects the infrastructure that runs cloud services. Customers control how they use those services, including data classification, access and application behavior. On EC2 the customer manages the guest OS. On Lambda AWS manages the host and managed runtime infrastructure while the developer owns the function code and included libraries. Service selection moves specific tasks across the boundary.',
    architect:
      'Make an ownership table before approving a managed service. For S3, AWS operates storage infrastructure while the customer controls which principals can read objects.',
    developer:
      'Inventory libraries bundled with a function. Updating the managed runtime does not automatically replace vulnerable dependencies packaged with application code.',
    lab: 'Compare a report worker on EC2 and a Lambda function writing to S3. Assign an owner and verification method for physical access, guest OS, packaged libraries, execution permissions and object access.',
    challenge:
      'A private report is readable by the wrong team after moving to Lambda. Who investigates and what evidence matters?',
    solution:
      'The customer reviews role and bucket policies, checks the requested object and principal, and verifies effective access with a permitted and a denied case. AWS manages the underlying facilities.',
    task: 'Write an ownership handover for the migration. Name one task that moves to AWS, two retained duties and a verification step for each retained duty.',
    rubric:
      'Separate host management from code dependencies and access policy. Include a negative access test and a named customer owner.',
    facts: [
      [
        'AWS facilities team',
        'Who controls physical admission to an AWS data center?',
        'AWS is responsible for physical protection of cloud infrastructure.',
      ],
      [
        'Customer EC2 administrator',
        'Who installs security updates inside a self-managed EC2 guest OS?',
        'Customers maintain the operating system they administer on EC2.',
      ],
      [
        'Customer application team',
        'Who replaces a library bundled inside a Lambda deployment package?',
        'Application dependencies shipped by the customer remain their responsibility.',
      ],
      [
        'Customer data owner',
        'Who decides which school employees may read student records?',
        'Customers classify their data and determine authorized access.',
      ],
      [
        'AWS managed database service team',
        'Who maintains the underlying host OS for standard Amazon RDS?',
        'AWS manages the underlying operating system for standard RDS instances.',
      ],
    ],
  },
  {
    focus: '2.3 · IAM policy evaluation',
    theory:
      'IAM evaluates who is requesting an action, the resource and the conditions. Begin with implicit denial. For a simple same-account identity policy exercise, an applicable allow grants access unless a matching explicit deny overrides it. Real environments may also have resource policies, permissions boundaries and organization controls. A group shares policies among IAM users. A role is assumed to obtain temporary credentials.',
    architect:
      'Separate report readers from writers. Scope object operations to the approved prefix. Listing a bucket and reading an object require different actions and resource scopes.',
    developer:
      'If the application already knows the object key, request that object directly. Do not add broad list or write permissions just to make a sample program work.',
    lab: 'On paper, allow only GetObject on reports/* and explicitly deny GetObject on reports/private/*. Assume no other policies. Predict reads of reports/a.txt and reports/private/b.txt, a write to reports/a.txt and a bucket listing.',
    challenge:
      'An extra allow grants reads of all reports. Can the private file now be read?',
    solution:
      'The private read is explicitly denied even with the new allow. The ordinary read succeeds. Writing and listing have no matching allow, so both remain implicitly denied.',
    task: 'Submit a four-row permission matrix with action, resource, decision and reason. Explain how you would assign the same read permission to an EC2 workload.',
    rubric:
      'Identify one allow, one explicit deny and two implicit denies. Use a workload role and explain why list access is separate.',
    facts: [
      [
        'IAM group',
        'Several existing IAM users need the same read permissions managed together.',
        'A group distributes attached permissions to its IAM user members.',
      ],
      [
        'IAM role',
        'An application on EC2 needs temporary AWS access without stored user keys.',
        'An instance role supplies temporary permissions to software on the instance.',
      ],
      [
        'IAM policy',
        'An administrator needs a document describing allowed actions, resources and conditions.',
        'Policies encode permissions and restrictions.',
      ],
      [
        'Explicit deny',
        'A matching deny and a matching allow apply to the same object read. Which decision prevails?',
        'An applicable explicit deny overrides an allow.',
      ],
      [
        'Implicit deny',
        'A request has no applicable allow and no explicit prohibition. What is the result?',
        'Access is denied by default when no permission grants it.',
      ],
    ],
  },
  {
    focus: '2.3 · Protecting privileged access',
    theory:
      'The account root user has exceptional authority. Protect its recovery channels and use MFA. Reserve root access for tasks that require it. Use federated access for routine workforce activity and short-lived workload credentials for applications. Authentication verifies identity. Authorization determines what that identity may do.',
    architect:
      'Separate routine operations from emergency account recovery. Record who approves elevated access, when it expires and how activity will be reviewed.',
    developer:
      'Use a supported SDK credential provider instead of distributing static keys in source files. Keep credentials, session tokens and secrets out of logs and screenshots.',
    lab: 'Review a fictional team using shared root sign-in, an inactive employee identity and embedded application keys. Rank each issue, assign an owner and describe how to verify replacement access.',
    challenge:
      'The team enables MFA on root but continues sharing the root login. Which weaknesses remain?',
    solution:
      'Root still grants excessive privileges and shared use makes individual accountability difficult. Move people to named, limited sessions and reserve root for exceptional work.',
    task: 'Write a short access policy for a new engineer, a deployment service and emergency recovery. Describe onboarding, daily use and offboarding.',
    rubric:
      'Require individual identities, MFA for human privileged access, limited temporary credentials for automation and a review of active sessions at offboarding.',
    facts: [
      [
        'Root user',
        'A documented standalone account operation specifically requires the original account identity.',
        'Use root only for the exceptional operations that require it.',
      ],
      [
        'Multi-factor authentication',
        'A stolen password alone must be insufficient for human sign-in.',
        'MFA requires another authentication factor.',
      ],
      [
        'Least privilege',
        'A reviewer removes unnecessary write permissions from a reporting role.',
        'Least privilege limits access to required operations.',
      ],
      [
        'Federation',
        'Employees should authenticate through an existing corporate identity provider.',
        'Federation allows an external identity system to establish identity for AWS access.',
      ],
      [
        'IAM credential report',
        'An auditor needs an account-level inventory of IAM user password and access key status.',
        'A credential report summarizes relevant credential metadata for IAM users.',
      ],
    ],
  },
  {
    focus: '2.3 · Workforce federation and temporary sessions',
    theory:
      'IAM Identity Center connects workforce identities with AWS account access. An assignment links a user or group to an account and permission set. Identity Center provisions the corresponding role in that account. AWS STS issues temporary credentials for role sessions. A session includes an access key ID, secret access key and session token with an expiration time.',
    architect:
      'Give developers read access to production and broader access only in a development account. Keep the two assignments separate and review group membership.',
    developer:
      'Use a supported credential provider that renews credentials when possible. When the underlying sign-in expires, reauthenticate. Repeatedly retrying the same expired token cannot restore access.',
    lab: 'Draw employee → identity provider → Identity Center → account role → AWS API. Give development write access and production read access. Simulate a production read at 09:55, a write at 09:56 and a read at 10:05 using credentials that expired at 10:00.',
    challenge:
      'Will refreshing the credentials make the production write succeed?',
    solution:
      'No. The first read is authorized. The write lacks permission. The final read uses an expired token. A fresh session restores permitted reads without adding write privileges.',
    task: 'Submit the session diagram and a troubleshooting note comparing expired credentials with a valid session that lacks permission.',
    rubric:
      'Name the account, permission set and role. Distinguish credential renewal from an approved permission change. Never include actual token values.',
    facts: [
      [
        'IAM Identity Center',
        'A company needs one workforce portal for access to multiple AWS accounts.',
        'Identity Center centralizes workforce assignments and account access.',
      ],
      [
        'Permission set',
        'An administrator wants a reusable access definition to assign in multiple accounts through Identity Center.',
        'A permission set defines policies used to provision account roles.',
      ],
      [
        'AWS STS',
        'Which AWS service issues temporary credentials when a principal assumes a role?',
        'Security Token Service provides temporary security credentials.',
      ],
      [
        'Role trust policy',
        'Which document identifies the principals trusted to assume a particular role?',
        'A trust policy defines who can assume the role subject to its conditions.',
      ],
      [
        'Session token',
        'A developer manually supplies a temporary access key ID and secret key. Which additional credential component is required?',
        'The temporary credential set includes a session token.',
      ],
    ],
  },
  {
    focus: '2.2, 2.4 · Protecting data and secrets',
    theory:
      'Trace data through transit, storage and use. HTTPS protects traffic between endpoints using TLS. Data at rest needs a storage encryption control. Key management and secret management solve distinct problems. KMS controls cryptographic keys and their use. Secrets Manager stores retrievable confidential values such as database passwords. Encryption does not replace access control.',
    architect:
      'Draw the client-to-load-balancer and load-balancer-to-backend connections separately. TLS termination at the first hop leaves the second hop to be configured independently.',
    developer:
      'Retrieve the required secret with a limited role, avoid logging it and plan how cached credentials refresh after rotation. Check both data access and key permissions for encrypted objects.',
    lab: 'Draw browser → HTTPS load balancer → application → database, plus an encrypted S3 export. Label the certificate, backend transport, key and password retrieval path. Mark the principal needing each permission.',
    challenge:
      'A role can fetch an S3 object but the download fails on KMS decryption. Would a new web certificate solve it?',
    solution:
      'No. For a customer managed KMS key, verify the role can use kms:Decrypt under the applicable key and identity policies. Check the actual key used by the object. A TLS certificate handles a separate boundary.',
    task: 'Produce a data-flow diagram and a four-row control table for transport, stored objects, key access and password rotation. Include one verification method per row.',
    rubric:
      'Cover both network hops, distinguish KMS from Secrets Manager and use a denied-access case without exposing real credentials.',
    facts: [
      [
        'AWS Certificate Manager',
        'A supported load balancer needs a managed public TLS certificate.',
        'ACM provisions and manages certificates for integrated endpoints.',
      ],
      [
        'AWS KMS',
        'An organization needs centrally controlled encryption keys and permissions for cryptographic operations.',
        'KMS manages keys and supports controlled encryption and decryption.',
      ],
      [
        'AWS Secrets Manager',
        'A database login must be securely retrieved and automatically rotated.',
        'Secrets Manager stores secret values and supports rotation.',
      ],
      [
        'TLS',
        'A team needs confidentiality and integrity for data moving over a network connection.',
        'TLS protects data in transit between its endpoints.',
      ],
      [
        'S3 server-side encryption',
        'Uploaded objects must be encrypted while stored in a bucket.',
        'Server-side encryption protects stored object data at rest.',
      ],
    ],
  },
  {
    focus: '2.4 · Layered network protection',
    theory:
      'Identify what a control can inspect and where it applies. AWS WAF evaluates supported HTTP requests. Shield addresses distributed denial of service. Firewall Manager centralizes policy across eligible organization accounts. Security groups restrict traffic at associated network interfaces. A network ACL is a stateless subnet boundary that can allow or deny traffic.',
    architect:
      'Place the web access control list on a supported public endpoint. Restrict the application tier to its load balancer and the database tier to its application clients. Central policy helps keep controls consistent as accounts are added.',
    developer:
      'Correlate an application request ID with access logs and WAF records. Distinguish a blocked request from a backend failure. Use sanitized examples and evaluate false positives before enforcing new rules.',
    lab: 'Use a fictional request log. A public endpoint blocks a legitimate checkout with a WAF rule, a second request reaches the app and returns 500, and a database connection times out. Draw the path and record one evidence source per symptom.',
    challenge:
      'The checkout request was blocked before reaching the app. Should you widen database access?',
    solution:
      'No. Inspect the matching web rule and sanitized request first. Review a narrowly scoped correction and test an allowed and a blocked example. Investigate the database timeout independently.',
    task: 'Propose a layered design for a public shop across three AWS accounts. Explain how you would investigate false positives without removing unrelated protections.',
    rubric:
      'Distinguish web filtering, DDoS protection, organization policy and database isolation. Include one log-based validation step.',
    facts: [
      [
        'AWS WAF',
        'A public API needs rules based on HTTP headers and URI paths.',
        'WAF evaluates supported web requests against configurable rules.',
      ],
      [
        'AWS Shield',
        'A team wants managed protection against distributed denial-of-service events.',
        'Shield provides DDoS protection for AWS resources.',
      ],
      [
        'AWS Firewall Manager',
        'A central security team needs consistent web protection policies across AWS Organizations accounts.',
        'Firewall Manager centrally administers supported security policies across accounts.',
      ],
      [
        'Security group',
        'A database should accept stateful inbound connections only from the application security group.',
        'Security groups support stateful rules referencing other security groups.',
      ],
      [
        'Network ACL',
        'A subnet boundary needs ordered stateless rules with explicit denies.',
        'Network ACLs evaluate inbound and outbound traffic separately.',
      ],
    ],
  },
];

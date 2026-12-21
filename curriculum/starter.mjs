import { sixthTen } from './days-51-60.mjs';
import { fifthTen } from './days-41-50.mjs';
import { fourthTen } from './days-31-40.mjs';
import { thirdTen } from './days-21-30.mjs';
import { secondTen } from './days-11-20.mjs';
// Original CLF-C02 practice. Each row pairs a requirement with its deciding clue.
export const starter = [
  {
    focus: '3.3, 3.6 · Compute and storage',
    theory:
      'A browser sends a request to a server. A report worker can continue independently after the browser disconnects. Separate the program that runs the work from the place where its output lives. A stopped EBS-backed instance retains its attached volumes, but an in-memory calculation needs a checkpoint to resume. Termination is different. A volume marked for deletion on termination is removed.',
    lab: 'Draw an EC2 report worker. Add an attached EBS disk and an S3 bucket. Trace one request and label where the running total, checkpoint and shared PDF live.',
    challenge:
      'The worker stops at 80%. The last checkpoint was at 60%. What survives and how much work must be repeated?',
    solution:
      'RAM is lost. Read the checkpoint from the retained disk and repeat 20 percentage points of work before continuing. A PDF already uploaded to S3 remains available independently.',
    task: 'Design a report service for a school. Submit a labelled diagram and a recovery note covering browser closure, instance stop and termination.',
    rubric:
      'Identify compute, temporary state and durable output. State the deletion setting and explain how to recover.',
    facts: [
      [
        'Amazon EC2',
        'A payroll tool needs a virtual server with administrator control of the guest OS.',
        'EC2 provides configurable virtual machines. The customer maintains the guest OS.',
      ],
      [
        'Amazon EBS',
        'A server needs a persistent block device for its boot filesystem.',
        'EBS supplies block volumes attached to EC2 instances in the same Availability Zone.',
      ],
      [
        'Amazon S3',
        'A portal must store completed PDFs as objects accessed by key through an API.',
        'S3 stores objects in buckets independently of the compute producing them.',
      ],
      [
        'AWS Lambda',
        'An upload should trigger a short function without managing servers.',
        'Lambda runs event-driven code on managed infrastructure.',
      ],
      [
        'Amazon EFS',
        'Several Linux instances need concurrent access to one managed NFS filesystem.',
        'EFS provides a shared network filesystem.',
      ],
    ],
  },
  {
    focus: '3.5 · Routing application traffic',
    theory:
      'TCP delivers an ordered stream and retries lost data. UDP allows applications to choose their own recovery strategy. For an AWS scenario, look for the information needed to route traffic. A URL path requires an HTTP-aware listener. A UDP stream needs transport-level forwarding. Load balancing spreads work across targets, while DNS helps clients find an endpoint.',
    lab: 'Draw two traffic flows for a video class. Route HTTPS /join and /recordings to separate backends. Draw the UDP audio stream separately and label the listener for each.',
    challenge:
      'A developer wants to route UDP audio by the URL path /voice. What is wrong with the rule?',
    solution:
      'UDP datagrams have no HTTP path to inspect. Use a UDP listener on a Network Load Balancer for audio and keep HTTP path rules on an Application Load Balancer.',
    task: 'Write a short recommendation for the classroom team covering registration, voice and recorded lessons. Include the failure symptom if the wrong listener is chosen.',
    rubric:
      'Name the protocol and service for each flow. Explain why recorded files need reliable delivery and why late audio can be discarded.',
    facts: [
      [
        'Application Load Balancer',
        'Requests to /orders and /images must reach different target groups using the same HTTPS hostname.',
        'An ALB understands HTTP host and path rules.',
      ],
      [
        'Network Load Balancer',
        'A game must distribute raw UDP packets among healthy targets.',
        'An NLB supports transport protocols including UDP and TCP.',
      ],
      [
        'Amazon Route 53',
        'A team needs authoritative DNS records for its domain.',
        'Route 53 hosts DNS zones and answers DNS queries.',
      ],
      [
        'Amazon CloudFront',
        'Repeated video downloads should be cached near global viewers.',
        'CloudFront distributes content through edge locations.',
      ],
      [
        'AWS Direct Connect',
        'An office requires a dedicated private network connection to AWS rather than an internet tunnel.',
        'Direct Connect provides dedicated connectivity through a connection location.',
      ],
    ],
  },
  {
    focus: '3.5 · VPCs and subnets',
    theory:
      'A VPC spans a Region. A subnet belongs to one Availability Zone. CIDR defines an address range, while a route table determines the next hop for a destination. A public subnet has a direct route to an internet gateway. For direct IPv4 internet access an instance also needs a public address and rules permitting the traffic.',
    lab: 'Draw a VPC using 10.0.0.0/24. Place 10.0.0.0/25 and 10.0.0.128/25 in different zones. Label their first and last addresses and mark the boundary at .128.',
    challenge:
      'A third team requests 10.0.0.192/26. Can you add it without changing either subnet?',
    solution:
      'No. The proposed .192–.255 range lies inside the second /25. Split that subnet in the design or allocate another non-overlapping range.',
    task: 'Submit a two-row address plan with the CIDRs, zones, routing intent and a justification for the non-overlapping boundaries.',
    rubric:
      'Show .0–.127 and .128–.255 as full ranges. Distinguish the full range from usable addresses and identify a route target.',
    facts: [
      [
        'Amazon VPC',
        'An application needs a logically isolated regional network with a chosen IP range.',
        'A VPC defines the regional network boundary.',
      ],
      [
        'Subnet',
        'A team wants to allocate a portion of the VPC address space within one zone.',
        'A subnet is a range of VPC addresses confined to an Availability Zone.',
      ],
      [
        'Route table',
        'An operator needs to decide the next hop for packets addressed to 0.0.0.0/0.',
        'Route tables associate destination prefixes with targets.',
      ],
      [
        'Internet gateway',
        'A public subnet needs a direct route target for internet connectivity.',
        'An internet gateway attaches to the VPC and provides an internet route target.',
      ],
      [
        'Public NAT gateway',
        'Private IPv4 instances need outbound internet updates without accepting unsolicited inbound connections.',
        'A public NAT gateway in a public subnet translates outgoing traffic and uses an internet gateway.',
      ],
    ],
  },
  {
    focus: '3.5, 2.4 · DNS, HTTPS and edge delivery',
    theory:
      'First the client resolves a name. Next it connects and validates the TLS certificate for the requested hostname. Only then does it exchange protected HTTP messages. DNS success cannot confirm certificate validity. A valid HTTPS session can still return an application error. Identify the last successful step before choosing a service.',
    lab: 'Create a three-column trace for shop.example.com using these fictional results. DNS resolves, the certificate covers only api.example.com, and no HTTP response is recorded. Label the first failed stage.',
    challenge:
      'Would changing a cache lifetime resolve the certificate warning?',
    solution:
      'No. Check the endpoint and install a trusted certificate covering shop.example.com. Retry with verification enabled. Caching happens after the secure connection is established.',
    task: 'Write a support ticket for the failed checkout. Include the observation, the responsible AWS component and a safe retest. Add a second diagnosis for a valid TLS session followed by HTTP 404.',
    rubric:
      'Distinguish DNS, TLS and HTTP. Check the hostname and trust chain. Treat 404 as an application or resource issue.',
    facts: [
      [
        'Amazon Route 53',
        'A new hostname needs a DNS alias to an AWS load balancer.',
        'Route 53 supports alias records for eligible AWS endpoints.',
      ],
      [
        'AWS Certificate Manager',
        'A team needs to provision a public TLS certificate for an integrated load balancer.',
        'ACM provisions and manages TLS certificates for supported endpoints.',
      ],
      [
        'Amazon CloudFront',
        'A media site wants to reduce origin requests by caching images at the edge.',
        'CloudFront serves cached objects close to viewers.',
      ],
      [
        'AWS WAF',
        'A site needs rules to filter malicious HTTP request patterns.',
        'WAF evaluates web requests against rules on supported resources.',
      ],
      [
        'Elastic Load Balancing',
        'A regional service needs to distribute incoming connections across healthy application targets.',
        'Elastic Load Balancing checks target health and distributes incoming traffic.',
      ],
    ],
  },
  {
    focus: '3.5, 2.4 · Network boundaries',
    theory:
      'Start with who needs to talk to whom. For a web tier, allow HTTPS from its intended audience. For a database, allow only the application tier on the database port. A stateful security group automatically permits responses to allowed requests. A stateless network ACL evaluates each direction separately.',
    lab: 'Build a traffic matrix with visitor, web server and database as both row and column labels. Permit visitor to web on TCP 443 and web to database on TCP 5432. Mark every unnecessary inbound path as denied.',
    challenge:
      'The database accepts the request, but a custom subnet ACL blocks the response. Which direction needs review?',
    solution:
      'Check outbound responses on the database subnet and inbound responses on the client subnet, including the client ephemeral port. Do not expose the database to the internet.',
    task: 'Translate the matrix into two security group rules. Give the source, protocol, port and destination for each. Include a test that should fail.',
    rubric:
      'Use the web security group as the database source. Reject a direct visitor connection and explain stateful replies.',
    facts: [
      [
        'Security group',
        'A database interface needs stateful allow rules referencing the application tier.',
        'Security groups apply stateful rules to attached network interfaces.',
      ],
      [
        'Network ACL',
        'A subnet requires an explicit deny rule for a source range.',
        'Network ACLs support ordered allow and deny rules and are stateless.',
      ],
      [
        'AWS Site-to-Site VPN',
        'A branch office wants an encrypted IPsec tunnel to its VPC over the internet.',
        'Site-to-Site VPN connects networks through encrypted tunnels.',
      ],
      [
        'AWS Transit Gateway',
        'Dozens of VPCs and branch networks need one central routing hub.',
        'Transit Gateway connects multiple networks through a hub.',
      ],
      [
        'AWS WAF',
        'A public application needs to reject HTTP requests matching a blocked URI pattern.',
        'WAF can inspect HTTP request components such as URI paths.',
      ],
    ],
  },
  {
    focus: '2.1, 2.3 · Least privilege',
    theory:
      'Linux file permissions authorize local access. IAM evaluates AWS API requests. Giving a process permission to read a file does not grant S3 access. Use temporary credentials and scope permissions to required actions and resources. An applicable explicit deny overrides an allow.',
    lab: 'Make an access matrix. Permit GetObject on reports/* and reject DeleteObject and reads of payroll/*. Compare a scoped role with full access.',
    challenge: 'An EC2 worker cannot read an S3 PDF. Would chmod 777 fix it?',
    solution:
      'No. Check the role, object key and applicable policies. Local permissions cannot authorize S3 requests.',
    task: 'Design access for a reporting worker and its human operator. Specify local permissions, workload identity and two forbidden operations.',
    rubric:
      'Explain mode 640 for owner read/write and group read. Scope the role to reports. Test deletion and payroll reads for denial.',
    facts: [
      [
        'IAM role',
        'An EC2 application needs temporary credentials without embedded keys.',
        'An instance role supplies temporary workload credentials.',
      ],
      [
        'IAM policy',
        'Specify allowed API actions and resource ARNs in a permissions document.',
        'Policies describe permissions and conditions.',
      ],
      [
        'MFA',
        'An administrator must provide a second authentication factor.',
        'Multi-factor authentication combines independent factors.',
      ],
      [
        'IAM Identity Center',
        'Employees need central workforce sign-in across several AWS accounts.',
        'Identity Center manages workforce access across accounts and applications.',
      ],
      [
        'AWS Secrets Manager',
        'A database password needs automatic rotation and secure retrieval.',
        'Secrets Manager stores secrets and supports rotation.',
      ],
    ],
  },
  {
    focus: '2.2, 3.8 · Monitoring and evidence',
    theory:
      'A metric records a numeric trend. A log captures events. A configuration timeline shows resource changes. Match timestamps to investigate an incident, but test alternative explanations before declaring a cause.',
    lab: 'Build a timeline. At 09:00 a security group changed. At 09:02 healthy targets dropped from four to zero. At 09:03 users saw HTTP 503. Identify evidence for each observation.',
    challenge:
      'CPU stayed normal. Does that rule out an administrative change?',
    solution:
      'No. CPU measures utilization. Inspect CloudTrail management events, compare recorded Config snapshots and verify target health.',
    task: 'Submit an investigation plan to identify who changed a rule, verify its impact and confirm recovery. Include one alternative explanation.',
    rubric:
      'Use CloudTrail for the caller, Config for history and CloudWatch for metrics. Define a healthy target count.',
    facts: [
      [
        'AWS CloudTrail',
        'An auditor asks which principal invoked a management API yesterday.',
        'CloudTrail records account activity including management API calls.',
      ],
      [
        'Amazon CloudWatch',
        'An operator wants an alarm for sustained high CPU utilization.',
        'CloudWatch provides metrics, logs and alarms.',
      ],
      [
        'AWS Config',
        'A reviewer wants the recorded configuration history of a security group.',
        'Config tracks resource configurations and evaluates compliance.',
      ],
      [
        'AWS Health',
        'A team needs notifications about AWS maintenance affecting its resources.',
        'AWS Health provides account-specific operational events.',
      ],
      [
        'AWS Artifact',
        'An auditor needs AWS compliance reports for a supplier review.',
        'Artifact provides AWS compliance documents and agreements.',
      ],
    ],
  },
  {
    focus: '1.4, 4.1, 4.2 · Cloud economics',
    theory:
      'Compare equal workloads over equal periods. Owning hardware involves upfront investment and operating expenses. Cloud usage can shift spending toward variable costs. Include storage, transfer and operating effort. Distinguish a forecast from actual billing data.',
    lab: 'Using fictional units, price ten servers for 24 hours at two units per server-hour. Compare with two servers for 20 hours and ten for four hours.',
    challenge:
      'Does the flexible option still win with a daily fee of 200 units?',
    solution:
      'Fixed capacity costs 480. Flexible capacity uses 80 server-hours costing 160. Including the fee gives 360, saving 120 units.',
    task: 'Recommend a model for a seasonal retailer. Include the calculation, one omitted cost and an alert plan for unexpected spending.',
    rubric:
      'Use consistent units, separate estimated and actual costs, and specify a notification threshold.',
    facts: [
      [
        'AWS Pricing Calculator',
        'Estimate an architecture before provisioning it.',
        'The calculator models proposed usage and prices.',
      ],
      [
        'AWS Cost Explorer',
        'Finance wants historical spending trends grouped by service.',
        'Cost Explorer visualizes and filters past usage and costs.',
      ],
      [
        'AWS Budgets',
        'A manager wants email when forecast costs cross a monthly threshold.',
        'Budgets supports forecast and actual alerts. An alert alone does not cap spending.',
      ],
      [
        'EC2 Spot Instances',
        'A restartable job can use discounted spare capacity and tolerate interruption.',
        'Spot offers spare compute capacity with interruption risk.',
      ],
      [
        'Savings Plans',
        'A company can commit to hourly compute spending for one or three years.',
        'Savings Plans discount eligible usage for a spending commitment.',
      ],
    ],
  },
  {
    focus: '2.1, 3.4 · Managed databases',
    theory:
      'Moving MySQL from EC2 to RDS shifts underlying OS maintenance to AWS. The customer continues to manage schema, privileges, data and relevant retention settings. Match the data model and required level of control before choosing a service.',
    lab: 'Create columns for self-managed MySQL on EC2 and RDS for MySQL. Assign physical security, OS patching, schema design, database access and backup configuration.',
    challenge:
      'After migration everyone has administrator access. Who should fix it?',
    solution:
      'The customer must restrict database privileges and network access. Platform management does not transfer responsibility for access choices.',
    task: 'Recommend a database for order processing with SQL joins and minimal OS maintenance. Compare a self-managed option and name two retained duties.',
    rubric:
      'Justify relational storage, explain OS control and assign access and recovery planning.',
    facts: [
      [
        'Amazon RDS',
        'An application needs managed MySQL with automated backups.',
        'RDS manages relational database infrastructure and maintenance.',
      ],
      [
        'Amazon DynamoDB',
        'A game needs a serverless key-value database for profiles retrieved by ID.',
        'DynamoDB supports key-value and document data.',
      ],
      [
        'Amazon Redshift',
        'Analysts need a cloud data warehouse for large analytical SQL queries.',
        'Redshift is designed for analytical warehousing.',
      ],
      [
        'Amazon ElastiCache',
        'A storefront needs an in-memory cache for product lookups.',
        'ElastiCache reduces repeated database reads through caching.',
      ],
      [
        'Amazon EC2',
        'A legacy database requires root access to install OS drivers.',
        'EC2 gives customers guest OS control and maintenance duties.',
      ],
    ],
  },
  {
    focus: '1.1, 3.2, 3.3 · Availability and elasticity',
    theory:
      'Scale up by increasing machine size or out by adding machines. Elasticity adjusts capacity in both directions. Availability requires healthy capacity in independent failure locations. A load balancer can redirect requests but cannot create missing capacity. Backups address data recovery.',
    lab: 'Sketch two zones with two servers each. Each handles 100 requests per second. Cross out one zone and compare remaining capacity with demand of 350 requests per second.',
    challenge:
      'How many servers per zone must already be running to survive either zone failing immediately?',
    solution:
      'Each surviving zone needs four servers because 350 divided by 100 rounds up to four. Eight total leave capacity for 400 requests per second after either failure, assuming no other bottleneck.',
    task: 'Submit a two-zone diagram showing normal and degraded capacity, request distribution, scaling after a spike and a separate data recovery measure.',
    rubric:
      'Show capacity arithmetic, account for replacement delay and distinguish recovery from availability.',
    facts: [
      [
        'EC2 Auto Scaling',
        'A fleet must automatically add servers at peak demand and remove them later.',
        'Auto Scaling adjusts capacity according to policies and limits.',
      ],
      [
        'Elastic Load Balancing',
        'Distribute incoming requests among healthy targets across zones.',
        'Load balancers use target health to route traffic.',
      ],
      [
        'Availability Zone',
        'A team needs an independent failure location within one Region.',
        'Zones are isolated infrastructure locations within a Region.',
      ],
      [
        'AWS Region',
        'Select the geographic deployment area for residency and latency requirements.',
        'A Region contains multiple Availability Zones.',
      ],
      [
        'AWS Backup',
        'Schedule centralized recovery points across supported AWS services.',
        'AWS Backup centralizes backup policies and recovery points.',
      ],
    ],
  },
  ...secondTen,
  ...thirdTen,
  ...fourthTen,
  ...fifthTen,
  ...sixthTen,
];

// Day-option pairs. Keep the scored domains in blueprint order before shuffling.
const finalForm = [
  '52-0 52-1 57-2 12-0 12-2 52-4 13-4 13-3 52-2 14-0 14-3 52-3',
  '15-1 24-2 53-0 53-1 19-0 22-2 23-0 58-0 16-2 17-3 18-1 53-2 20-0 21-1 58-4',
  '25-0 44-1 11-0 11-2 26-1 59-3 38-0 39-2 40-2 31-1 34-2 35-1 37-2 41-0 42-3 43-3 55-1',
  '46-2 47-3 48-2 49-1 50-0 60-2',
  '51-0 12-4 53-4 54-1 55-2 56-0 57-4 21-3 59-4 60-0 32-0 33-2 36-3 27-1 29-2',
]
  .join(' ')
  .split(' ');

export function enrich(rows, owner, examId) {
  const prefix = owner + ':clf:';
  const mockId = prefix + 'mock5';
  const template = rows.find((r) => r.id === prefix + 'mock0');
  if (template && !rows.some((r) => r.id === mockId)) {
    const ids = finalForm.map((key) => prefix + 'q' + key);
    rows.push({
      ...template,
      id: mockId,
      data: {
        ...template.data,
        title: 'CLF-C02 · Full syllabus · Mock 6',
        questions: ids.join('\n'),
        unscored: ids.slice(50).join('\n'),
        instructions:
          'Mixed review of all 19 objectives using Aajera Space’s practice scenarios. 50 scored and 15 unscored questions. Practice percentages are independent of AWS scaled scores.',
      },
    });
  }
  for (const { id, data, kind } of rows) {
    const n = Number(data.day),
      unit = starter[n - 1];
    if (!unit || !id.startsWith(owner + ':clf:')) continue;
    if (
      kind === 'lessons' &&
      id === owner + ':clf:lesson' + n &&
      !data.examFocus
    ) {
      data.examFocus = unit.focus;
      data.body =
        '## CLF-C02 · ' +
        unit.focus +
        '\n' +
        unit.theory +
        (unit.architect
          ? '\n\n## Solutions Architect perspective\n' +
            unit.architect +
            '\n\n## Developer perspective\n' +
            unit.developer
          : '') +
        '\n\n## Service selection\n' +
        unit.facts
          .map(([name, , reason]) => '**' + name + '** — ' + reason)
          .join('\n\n') +
        '\n\n' +
        data.body;
      data.starterTask = unit.task;
      data.rubric = unit.rubric;
    }
    if (kind === 'labs' && id === owner + ':clf:lab' + n && !data.challenge) {
      data.steps += '\n' + unit.lab;
      data.challenge = unit.challenge;
      data.solution = unit.solution;
    }
    if (
      (examId === owner + ':clf:check' + n ||
        (examId === mockId &&
          finalForm.includes(id.slice(prefix.length + 1)))) &&
      kind === 'questions' &&
      data.bank === 'CLF-C02 · Day ' + n
    ) {
      const i = unit.facts.findIndex(
        (_, j) => id === owner + ':clf:q' + n + '-' + j,
      );
      if (
        i < 0 ||
        !(
          data.title.startsWith('Which concept fits') ||
          data.title.includes('Which concept matches this part')
        )
      )
        continue;
      const [topic, scenario, reason] = unit.facts[i];
      const options = unit.facts
        .map((f) => f[0])
        .filter((_, j) => j !== (i + 2) % 5);
      const shift = (n + i * 3) % 4;
      const objective = [
        '3.3 3.6 3.6 3.3 3.6',
        '3.3 3.3 3.5 3.5 3.5',
        '3.5 3.5 3.5 3.5 3.5',
        '3.5 2.4 3.5 2.4 3.3',
        '3.5 3.5 3.5 3.5 2.4',
        '2.3 2.3 2.3 2.3 2.3',
        '2.2 2.2 2.2 4.3 2.2',
        '4.2 4.2 4.2 4.1 4.1',
        '3.4 3.4 3.4 3.4 3.3',
        '3.3 3.3 3.2 3.2 3.6',
        '3.2 3.2 3.2 3.2 3.2',
        '1.2 1.2 1.2 1.2 1.2',
        '1.3 1.3 1.3 1.3 1.3',
        '1.4 1.4 1.4 1.4 1.4',
        '2.1 2.1 2.1 2.1 2.1',
        '2.3 2.3 2.3 2.3 2.3',
        '2.3 2.3 2.3 2.3 2.3',
        '2.3 2.3 2.3 2.3 2.3',
        '2.2 2.2 2.2 2.2 2.2',
        '2.4 2.4 2.4 2.4 2.4',
        '2.4 2.4 2.4 2.4 2.2',
        '2.2 2.2 2.2 2.2 2.2',
        '2.2 2.2 2.2 2.3 2.2',
        '2.1 2.1 2.1 2.1 2.1',
        '3.1 3.1 3.1 3.1 3.1',
        '3.3 3.3 3.3 3.6 3.3',
        '3.3 3.3 3.3 3.3 3.3',
        '3.3 3.3 3.8 2.3 2.2',
        '3.3 3.3 3.3 3.3 3.3',
        '3.5 3.5 3.5 3.5 3.5',
        ...fourthTen.map(({ focus }) =>
          Array(5).fill(focus.split(' ')[0]).join(' '),
        ),
        '3.7 3.7 3.7 3.7 3.7',
        '3.7 3.7 3.7 3.7 3.7',
        '3.8 3.8 3.8 3.8 3.8',
        '3.1 3.1 3.1 3.8 3.8',
        '3.6 3.8 3.5 3.6 3.4',
        '4.1 4.1 4.1 4.1 4.1',
        '4.1 4.1 4.1 4.1 4.1',
        '4.2 4.2 4.2 4.2 4.2',
        '4.2 4.2 4.2 4.2 4.2',
        '4.3 4.3 4.3 4.3 4.3',
        '4.1 4.1 4.1 4.2 4.2',
        '1.1 1.1 1.3 1.4 1.2',
        '2.1 2.1 2.3 2.2 2.4',
        '3.3 3.6 3.6 3.4 3.4',
        '3.5 3.8 3.7 3.7 3.8',
        '4.2 4.2 4.2 4.3 4.3',
        '1.1 1.1 1.1 1.4 1.4',
        '2.2 2.2 2.4 2.4 2.4',
        '3.3 3.3 3.3 3.3 3.3',
        '4.3 4.3 4.3 4.3 4.3',
      ][n - 1].split(' ')[i];
      Object.assign(data, {
        objective,
        domain: objective[0],
        title: scenario + ' Which option best meets this requirement?',
        topic,
        answer: topic,
        type: 'Scenario',
        options: options
          .slice(shift)
          .concat(options.slice(0, shift))
          .join('\n'),
        explanation: reason,
      });
    }
  }
  return rows;
}

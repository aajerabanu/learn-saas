export const sixthTen = [
  {
    focus: '4.1 · Compare costs under changing demand',
    theory:
      'Separate fixed commitments from metered usage. A low hourly rate can still cost more if paid during idle hours. Compare plans over the same period and include storage and transfer that continue when compute stops.',
    architect:
      'Size commitments from sustained usage. Model a quiet month before accepting a discount.',
    developer:
      'Record runtime by environment and schedule disposable test resources to shut down.',
    lab: 'Using fictional prices, compare $60 fixed for up to 100 hours against $1 per hour at 40, 60 and 90 hours. Review ten questions each from Days 46–48.',
    challenge:
      'At 90 hours what does the fixed option save, and at what usage do the plans tie?',
    solution:
      'It saves $30 at 90 hours. Both cost $60 at 60 hours. At 40 hours metered usage saves $20.',
    task: 'Submit three cost comparisons and a 30-item revision scorecard.',
    rubric:
      'Show units, break-even usage and a recommendation for uncertain demand.',
    facts: [
      [
        'On-Demand',
        'A lab runs unpredictably for minutes and cannot tolerate capacity reclamation or term commitments.',
        'Pay for runtime without committing to future usage.',
      ],
      [
        'Spot',
        'A restartable batch job can use spare EC2 capacity and handle interruptions.',
        'Spot trades interruption risk for lower rates.',
      ],
      [
        'Savings Plans',
        'Steady eligible Lambda usage warrants an hourly spend commitment.',
        'Compute Savings Plans cover eligible Lambda duration.',
      ],
      [
        'AWS Budgets',
        'Finance wants a forecast warning before a monthly limit is reached.',
        'A forecast alert can prompt investigation before actual spend crosses the limit.',
      ],
      [
        'Cost Explorer',
        'A manager wants to compare last month’s regional costs interactively.',
        'Cost Explorer groups historical charges by Region.',
      ],
    ],
  },
  {
    focus: '1.2 · Review cloud value and design',
    theory:
      'Elasticity tracks changing demand. Agility shortens the time to experiment. Reliability includes recovery from disruption. Apply the six Well-Architected pillars by asking what outcome a proposed change improves.',
    architect:
      'An extra replica improves availability only if it survives the failure being modeled.',
    developer:
      'Automate environment creation and cleanup so experiments are fast and repeatable.',
    lab: 'Sketch two web servers in one zone. Cross out that zone, then redesign across two zones and repeat.',
    challenge:
      'Does adding more servers in the original zone fix a zone outage?',
    solution:
      'All share the same failure boundary. Distribute capacity and test whether surviving resources can carry traffic.',
    task: 'Submit a before-and-after diagram, one cost tradeoff and your Domain 1 practice corrections.',
    rubric:
      'Identify the failure boundary, a recovery check and a measurable business benefit.',
    facts: [
      [
        'Elasticity',
        'Capacity increases with demand and shrinks after a sale.',
        'Elasticity follows workload changes in both directions.',
      ],
      [
        'Agility',
        'A team reduces experiment setup from weeks to minutes.',
        'Rapid experimentation is a cloud agility benefit.',
      ],
      [
        'Rehost',
        'A migration moves a server largely unchanged to EC2.',
        'Rehosting preserves the existing application architecture.',
      ],
      [
        'Rightsizing',
        'A team replaces persistently oversized instances based on measured utilization.',
        'Rightsizing aligns capacity with actual demand.',
      ],
      [
        'Reliability',
        'A team tests automatic recovery after losing an Availability Zone. Identify the primary pillar.',
        'Recovery from failures is central to reliability.',
      ],
    ],
  },
  {
    focus: '2.3 · Review security ownership',
    theory:
      'Authentication verifies identity. Authorization decides permitted actions on resources. AWS protects physical facilities while customers configure access to their data. Operating system duties depend on whether the system is customer managed.',
    architect:
      'Prefer temporary workload credentials and limit permissions to the exact resources needed.',
    developer:
      'List the API operations used by the application before requesting additional access.',
    lab: 'Draw a report reader that needs one object prefix. Make a test table for reading that prefix, reading another and deleting an object.',
    challenge:
      'A reader can delete reports. Is requiring MFA alone sufficient?',
    solution:
      'No. Remove excessive permissions and test effective access again. Strong authentication cannot correct an overly broad grant.',
    task: 'Submit the access matrix, a responsibility table and one corrected Domain 2 answer.',
    rubric:
      'Cover allowed and denied cases, physical security, guest patching and evidence of API activity.',
    facts: [
      [
        'AWS',
        'Who controls physical access to a standard AWS data center?',
        'AWS secures the underlying facilities.',
      ],
      [
        'Customer',
        'Who patches the guest operating system on a self-managed EC2 instance?',
        'The customer administers the guest OS.',
      ],
      [
        'IAM role',
        'An EC2 workload needs temporary AWS credentials without embedded keys.',
        'An instance profile supplies role credentials.',
      ],
      [
        'AWS CloudTrail',
        'An auditor needs a record of who changed an IAM policy.',
        'CloudTrail records management API activity.',
      ],
      [
        'Amazon GuardDuty',
        'A team wants managed threat detection for suspicious AWS activity.',
        'GuardDuty analyzes supported data sources for threats.',
      ],
    ],
  },
  {
    focus: '3.6 · Compare data and compute services',
    theory:
      'Choose by interface first. A disk, shared filesystem, object API and SQL database support different access patterns. Then decide who operates the runtime and how the design handles failure.',
    architect:
      'Keep durable data separate from disposable workers. Verify recovery with a replacement worker.',
    developer:
      'Use object references in jobs so workers can fetch inputs after a restart.',
    lab: 'Map a photo upload, resize task, shared Linux directory and invoice transaction to services. Remove one worker from the diagram.',
    challenge:
      'Which data could disappear if the only copy is on instance store when the instance terminates?',
    solution:
      'Local scratch files are lost. Persist originals and completed work outside the worker before acknowledging completion.',
    task: 'Submit a comparison matrix and explain one rejected choice per workload.',
    rubric:
      'Include interface, durability, operational responsibility and one failure test.',
    facts: [
      [
        'Amazon EC2',
        'A team must administer the guest OS and install a custom kernel.',
        'EC2 gives the customer guest OS control.',
      ],
      [
        'Amazon S3',
        'A photo archive uses object keys and HTTP requests.',
        'S3 provides object storage.',
      ],
      [
        'Amazon EFS',
        'Several Linux workers require concurrent NFS access.',
        'EFS provides shared file storage.',
      ],
      [
        'Amazon RDS',
        'Orders need a managed SQL database with relational constraints.',
        'RDS supports relational engines.',
      ],
      [
        'Amazon DynamoDB',
        'A serverless cart requires partition-key and sort-key lookups.',
        'DynamoDB supports managed key-value access.',
      ],
    ],
  },
  {
    focus: '3.7 · Trace an asynchronous pipeline',
    theory:
      'DNS resolves the application name. A queue buffers work. A speech service creates text from recordings. Analytics tools can query stored results. A notification topic distributes completion events to independent subscribers.',
    architect:
      'Separate slow processing from the initial request so a temporary backlog does not block uploads.',
    developer:
      'Use a stable job ID to prevent a redelivered message from creating duplicate results.',
    lab: 'Draw a voice-note pipeline. Queue three recordings, process one and redeliver that same job. Count unique outputs.',
    challenge:
      'How many recordings remain unfinished after the duplicate delivery?',
    solution:
      'Two remain. Record one result per job ID and acknowledge the duplicate after verifying completion.',
    task: 'Submit the event sequence and corrections from the applied scenario assessment.',
    rubric:
      'Show the DNS step, backlog, duplicate handling, transcript and final reporting query.',
    facts: [
      [
        'Route 53',
        'A team needs authoritative DNS for the upload domain.',
        'Route 53 hosts DNS records.',
      ],
      [
        'Amazon SQS',
        'Workers must poll a backlog of audio jobs.',
        'SQS holds work until consumers process it.',
      ],
      [
        'Amazon Transcribe',
        'An audio recording must become written text.',
        'Transcribe converts speech to text.',
      ],
      [
        'Amazon Athena',
        'An analyst needs SQL over transcript metadata files in S3.',
        'Athena queries stored files directly.',
      ],
      [
        'Amazon SNS',
        'Completion must fan out to multiple subscribed queues.',
        'SNS delivers a publication to subscribers.',
      ],
    ],
  },
  {
    focus: '4.2 · Investigate unexpected spend',
    theory:
      'Compare actual costs with assumptions. Group changes by account, service and usage type before deciding whether the cause is volume or price. Distinguish account billing questions from technical incidents.',
    architect:
      'Require a cost owner for shared services and document allocation rules.',
    developer:
      'Add project tags during provisioning and investigate unassigned spend.',
    lab: 'Model a $200 budget with $150 compute, $40 storage and $60 transfer. Identify the overrun and propose a warning at 80%.',
    challenge: 'Does cutting transfer by half bring spending within budget?',
    solution:
      'The revised total is $220. Another $20 reduction is needed. The warning threshold is $160.',
    task: 'Submit a variance report, escalation path and Domain 4 corrections.',
    rubric:
      'Show the original total, percentage over budget and a measured corrective action.',
    facts: [
      [
        'Pricing Calculator',
        'A team wants a predeployment estimate for an unbuilt system.',
        'The calculator models proposed usage.',
      ],
      [
        'Cost Explorer',
        'A team needs an interactive breakdown of recorded spend by account.',
        'Cost Explorer groups historical costs.',
      ],
      [
        'AWS Budgets',
        'A forecast crossing a spending target should trigger email.',
        'Budgets supports forecast notifications.',
      ],
      [
        'AWS Health',
        'An operator needs scheduled maintenance events affecting its account.',
        'Health provides account-specific event information.',
      ],
      [
        'AWS Marketplace',
        'Procurement wants a catalog of third-party software subscriptions.',
        'Marketplace provides software procurement options.',
      ],
    ],
  },
  {
    focus: '1.1 · First timed simulation',
    theory:
      'Mock 1 contains 65 items in 90 minutes. Treat each as scored. Separate hard constraints from preferences and check how many answers are requested. Aajera Space’s percentages measure practice performance and cannot predict a scaled AWS result.',
    architect:
      'Eliminate designs that violate required availability or recovery constraints before comparing price.',
    developer:
      'Identify which system owns retries and where state survives restarts.',
    lab: 'Set checkpoints at question 22 and 44. Record elapsed time at each without pausing the mock.',
    challenge:
      'You have 25 questions left and 35 minutes remaining. How much time per item leaves ten minutes for review?',
    solution:
      'Use 25 minutes for 25 questions, averaging one minute each. Reserve ten minutes for checking uncertain choices.',
    task: 'Complete Mock 1 and submit a pacing log plus three decisions you found difficult.',
    rubric:
      'Record the result, timing and decisive requirement for each reviewed choice.',
    facts: [
      [
        'Agility',
        'An experiment environment can be provisioned in minutes instead of weeks.',
        'Fast experimentation improves agility.',
      ],
      [
        'Elasticity',
        'Capacity follows demand upward and downward automatically.',
        'Elastic capacity tracks demand.',
      ],
      [
        'High availability',
        'Traffic moves to healthy servers during a zonal failure to maintain service.',
        'Redundant resources reduce downtime.',
      ],
      [
        'Economies of scale',
        'A provider spreads large infrastructure purchases across many customers to lower unit costs.',
        'Aggregate demand can lower unit costs.',
      ],
      [
        'Variable expense',
        'A startup replaces an upfront server purchase with usage-based charges.',
        'Metered consumption shifts expense toward actual use.',
      ],
    ],
  },
  {
    focus: '2.4 · Diagnose mistakes',
    theory:
      'Separate a missing fact from a misread constraint. Record the clue, the selected answer and the reason it failed. For security questions distinguish detection, audit history, configuration history and prevention.',
    architect:
      'Match each control to the risk it changes and identify the evidence that proves it worked.',
    developer:
      'Turn each mistaken assumption into a small test with an expected outcome.',
    lab: 'Review three Mock 1 errors or uncertain correct answers. Rewrite each scenario by changing one constraint so another answer becomes appropriate.',
    challenge:
      'An investigator needs historical resource configuration rather than the identity of the caller. What changes?',
    solution:
      'Use AWS Config history for a recorded resource. Use CloudTrail when the question asks who invoked an API.',
    task: 'Submit three correction cards and retry them without notes after a break.',
    rubric:
      'Each card needs an objective, missed clue, corrected reasoning and retry result.',
    facts: [
      [
        'AWS Config',
        'An auditor needs the configuration timeline of a recorded resource.',
        'Config records supported resource configurations.',
      ],
      [
        'CloudTrail',
        'An investigator needs the identity that invoked a management API.',
        'CloudTrail records API events.',
      ],
      [
        'GuardDuty',
        'A security team needs managed detection of suspicious account behavior.',
        'GuardDuty produces threat findings.',
      ],
      [
        'Amazon Inspector',
        'An operator needs vulnerability findings for supported EC2 software packages.',
        'Inspector assesses supported workloads for vulnerabilities.',
      ],
      [
        'Amazon Macie',
        'A privacy team needs sensitive data discovery in S3 objects.',
        'Macie identifies sensitive content in S3.',
      ],
    ],
  },
  {
    focus: '3.3 · Second timed simulation',
    theory:
      'Take Mock 2 under the same conditions as Mock 1. Compare mistakes by objective and distinguish insufficient capacity from unhealthy resources. Scaling changes capacity while load balancing distributes requests.',
    architect:
      'Test capacity loss during a peak instead of assuming distribution alone creates more compute.',
    developer:
      'Report readiness accurately so traffic reaches workers able to serve requests.',
    lab: 'Model four workers serving 25 requests per second each. Remove one during a 90-request-per-second peak. Calculate the shortage before taking Mock 2.',
    challenge:
      'Can balancing alone handle all 90 requests per second after the loss?',
    solution:
      'Three workers provide 75 requests per second. Add at least one equivalent healthy worker to close the 15-request gap.',
    task: 'Submit Mock 2 results and compare repeated errors with Mock 1.',
    rubric:
      'Include both scores, remaining time and two objective-level explanations for changes.',
    facts: [
      [
        'Scale out',
        'A group needs more instances to handle demand.',
        'Horizontal expansion adds workers.',
      ],
      [
        'Scale in',
        'A group removes surplus workers after demand falls.',
        'Scaling in reduces worker count.',
      ],
      [
        'Scale up',
        'A single server needs a larger instance type.',
        'Vertical expansion adds resources per worker.',
      ],
      [
        'Elastic Load Balancing',
        'Incoming traffic must be distributed across healthy targets.',
        'A load balancer routes requests among targets.',
      ],
      [
        'AWS Lambda',
        'An event handler should run without provisioning servers and be billed by requests and execution duration.',
        'Lambda runs functions in response to events.',
      ],
    ],
  },
  {
    focus: '4.3 · Final readiness decision',
    theory:
      'Review all four domains and identify repeated misses. Compare two timed results with your practice target. A strong overall percentage can hide a weak domain. Use Mock 6 as a final mixed check and explain the answers without relying on recall.',
    architect:
      'For each design decision state the main constraint, a tradeoff and a failure mode.',
    developer:
      'Explain a complete request path including identity, persistence, monitoring and cost.',
    lab: 'Build a four-row scorecard. For an example use 10/12, 12/15, 14/17 and 3/6. Identify the weakest percentage and compute the overall result.',
    challenge:
      'Should the largest domain automatically receive all remaining study time?',
    solution:
      'No. The total is 39/50 or 78%. Billing is weakest at 50%. Review its mistakes and also address recurring errors in higher-weight domains.',
    task: 'Take Mock 6 and submit a decision to schedule or revise with a dated follow-up plan.',
    rubric:
      'Include two timed results, domain evidence, remaining gaps and a retest date. Treat the practice target as guidance.',
    facts: [
      [
        'AWS re:Post',
        'A learner wants community answers to a general service question.',
        're:Post hosts public technical discussions.',
      ],
      [
        'AWS Support Center',
        'An authorized user needs a private account billing case.',
        'Support Center handles account cases.',
      ],
      [
        'AWS Trusted Advisor',
        'A team wants AWS best-practice recommendations for its environment.',
        'Trusted Advisor provides checks based on available support features.',
      ],
      [
        'AWS Health',
        'A team wants to see whether an AWS event affects its resources.',
        'Health supplies relevant service events.',
      ],
      [
        'AWS Partner Network',
        'A consulting company wants to join the AWS partner program.',
        'APN supports businesses delivering AWS solutions.',
      ],
    ],
  },
];

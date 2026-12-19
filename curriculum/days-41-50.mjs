export const fifthTen = [
  {
    focus: '3.7 · From events to insight',
    theory:
      'Separate ingestion, preparation, querying and presentation. Kinesis Data Streams collects events. Glue can catalog and transform data. Athena queries files in S3 using SQL. Redshift serves warehouse workloads. EMR runs frameworks such as Spark, OpenSearch indexes searchable logs and Quick Sight presents dashboards.',
    architect:
      'Compare occasional file queries with sustained warehouse reporting before choosing a query engine.',
    developer:
      'Partition events by date and select only needed columns in columnar files to reduce scans.',
    lab: 'Sketch an S3 sales dataset with two daily partitions. Put orders of 10 and 15 in Monday and 20 in Tuesday. Trace a Monday report through catalog, query and visualization.',
    challenge:
      'Tuesday files exist but a table with manually registered partitions returns no Tuesday sales. What should you inspect?',
    solution:
      'Check the catalog partition and its S3 location. Register the missing partition and verify Tuesday totals 20.',
    task: 'Submit a pipeline diagram and a comparison of ad hoc queries versus a warehouse.',
    rubric:
      'Label each data handoff, predict Monday’s total and justify the query engine using frequency.',
    facts: [
      [
        'Amazon Athena',
        'An analyst needs occasional serverless SQL directly over S3 files.',
        'Athena queries data in place.',
      ],
      [
        'AWS Glue',
        'A team needs managed crawlers and a shared metadata catalog.',
        'Glue crawlers populate the Data Catalog.',
      ],
      [
        'Amazon Redshift',
        'An organization needs a managed SQL data warehouse for integrated sales history.',
        'Redshift supports analytical warehouse queries.',
      ],
      [
        'Amazon Kinesis Data Streams',
        'Sensors need a managed event stream that several consumers can replay within retention.',
        'Consumers can read the same retained records independently.',
      ],
      [
        'Amazon OpenSearch Service',
        'Engineers want indexed full-text searches across application logs.',
        'OpenSearch indexes documents for search and analysis.',
      ],
    ],
  },
  {
    focus: '3.7 · Select AI by input and output',
    theory:
      'Start with the required transformation. Transcribe produces text from speech. Polly speaks text. Translate changes language. Comprehend analyzes text and Lex manages conversations. Rekognition analyzes images and video. Textract extracts document fields. SageMaker AI supports custom models and Amazon Q Developer assists with development work.',
    architect:
      'Prefer a ready-made service when its output meets requirements. Test accuracy on representative inputs before investing in a custom model.',
    developer:
      'Validate extracted amounts against totals and send uncertain values for human review.',
    lab: 'Use a fictional spoken order and a scanned invoice. Draw separate paths to an English transcript and structured invoice fields.',
    challenge:
      'Why could translating a recorded call fail before any translation occurs?',
    solution:
      'Translate expects text input. Transcribe the recording first, verify the language and then translate the transcript.',
    task: 'Submit an input and output table for a multilingual support desk including a spoken reply.',
    rubric:
      'Identify audio, text and document boundaries plus a review step for uncertain amounts.',
    facts: [
      [
        'Amazon Transcribe',
        'A recorded interview needs a written transcript.',
        'Transcribe converts speech into text.',
      ],
      [
        'Amazon Polly',
        'An app needs to read a written answer aloud.',
        'Polly synthesizes speech.',
      ],
      [
        'Amazon Translate',
        'A French text message must become English text.',
        'Translate converts text between supported languages.',
      ],
      [
        'Amazon Textract',
        'A team needs form fields and tables from scanned applications.',
        'Textract extracts structured document data.',
      ],
      [
        'Amazon Comprehend',
        'An analyst wants sentiment labels for written reviews.',
        'Comprehend analyzes natural language.',
      ],
    ],
  },
  {
    focus: '3.8 · Reliable order events',
    theory:
      'Queues buffer work until consumers can process it. Topics fan out messages to subscribers. Event buses match rules to events. Workflows coordinate steps and decisions. Transactional email delivers customer communications.',
    architect:
      'Use a separate queue per independent subscriber so slow shipping workers cannot delay billing.',
    developer:
      'Record a stable order ID before repeating side effects. Delete a queue message only after successful processing.',
    lab: 'Draw order 42 flowing through a topic into billing and shipping queues. Simulate a billing worker stopping after charging but before acknowledgement.',
    challenge: 'How can the retry avoid a second charge?',
    solution:
      'Reuse the payment provider’s idempotency key for that operation and reconcile the stored outcome before acknowledging delivery.',
    task: 'Submit a sequence diagram with one failed delivery and a recovery path.',
    rubric:
      'Show two independent consumers, retry handling and a destination for repeatedly failed messages.',
    facts: [
      [
        'Amazon SQS',
        'Workers need a durable backlog they can poll as capacity becomes available.',
        'SQS buffers messages for consumers.',
      ],
      [
        'Amazon SNS',
        'A publisher needs one topic to push each notification to multiple subscribed queues.',
        'SNS supports fan-out delivery.',
      ],
      [
        'Amazon EventBridge',
        'A team needs an event bus with rules matching event source and detail type.',
        'EventBridge routes matching events to targets.',
      ],
      [
        'AWS Step Functions',
        'An order needs a state machine with approval branches and retries.',
        'Step Functions coordinates workflow states.',
      ],
      [
        'Amazon SES',
        'A retailer wants to send personalized transactional email through an email delivery API.',
        'SES provides application email delivery.',
      ],
    ],
  },
  {
    focus: '3.8 · Build and operate repeatable environments',
    theory:
      'CloudFormation provisions stacks from declarative templates. The CDK synthesizes templates from application code. CodeBuild runs builds and tests while CodePipeline coordinates delivery stages. Systems Manager supports fleet operations. Control Tower establishes a governed multi-account landing zone.',
    architect:
      'Separate environment parameters from shared templates. Inspect a change set for replacements before updating production.',
    developer:
      'Test synthesized infrastructure alongside application code and keep credentials out of templates.',
    lab: 'Draft a reference sheet for a test and production stack. Use different capacity parameters and mark the review point before deployment.',
    challenge:
      'A proposed update replaces a stateful resource. Is passing the build enough?',
    solution:
      'Pause the deployment. Review replacement impact, backup and restore procedures and test the migration in isolation.',
    task: 'Submit a delivery diagram from code to fleet maintenance.',
    rubric:
      'Distinguish synthesis, testing, provisioning and operations. Include a replacement review.',
    facts: [
      [
        'AWS CloudFormation',
        'A team needs to deploy a YAML template as a managed stack.',
        'CloudFormation manages resources as a stack.',
      ],
      [
        'AWS CDK',
        'Developers want to define infrastructure in TypeScript and synthesize templates.',
        'CDK constructs generate CloudFormation templates.',
      ],
      [
        'AWS Systems Manager',
        'Operators need centralized patch management for managed nodes.',
        'Patch Manager is a Systems Manager capability.',
      ],
      [
        'AWS Control Tower',
        'A company needs to establish a governed multi-account landing zone.',
        'Control Tower coordinates account governance.',
      ],
      [
        'AWS CodeBuild',
        'A team needs managed build environments to compile and run tests.',
        'CodeBuild executes build instructions.',
      ],
    ],
  },
  {
    focus: '3.8 · Cloud technology review',
    theory:
      'Read scenarios in two passes. Identify the workload first, then underline constraints such as shared file access, response time or delivery guarantees. A photo upload service needs a place for originals, a way to buffer resizing work and a way to deliver popular images.',
    architect:
      'Separate storage durability from service availability. Test what happens when a worker stops and the queue grows.',
    developer:
      'Use object version IDs in processing keys so an updated photo gets its own thumbnail.',
    lab: 'Use the five daily checks from Days 40–44 as a 50-question review. Record first-attempt scores separately. Group misses by migration, analytics, AI, integration and operations.',
    challenge:
      'Two blocks score 6/10 and the others score 9/10. What should you revisit?',
    solution:
      'The total is 39/50. Start with the two weaker blocks and explain one rejected option for each missed question.',
    task: 'Submit a five-row scorecard and design a photo delivery system using three services.',
    rubric:
      'Include the total out of 50, two review priorities and a worker failure recovery path.',
    facts: [
      [
        'Amazon S3',
        'A photo app needs durable object storage for original uploads.',
        'S3 stores objects under keys.',
      ],
      [
        'Amazon SQS',
        'Image resizing jobs need to wait while workers are offline.',
        'A queue buffers pending work within retention.',
      ],
      [
        'Amazon CloudFront',
        'A site needs cached thumbnails near global viewers.',
        'CloudFront caches content at edge locations.',
      ],
      [
        'Amazon EFS',
        'Linux workers need a common managed NFS directory.',
        'EFS provides shared file access.',
      ],
      [
        'Amazon RDS',
        'A team wants a managed relational database for transactional orders.',
        'RDS manages relational engines and routine database operations.',
      ],
    ],
  },
  {
    focus: '4.1 · Buy compute for the workload',
    theory:
      'On-Demand avoids a long commitment. Spot uses interruptible spare capacity. Reserved Instances discount matching usage. Savings Plans exchange a consistent hourly spending commitment for discounts on eligible usage. Capacity assurance is a separate requirement.',
    architect:
      'Measure steady demand before committing. Keep uncertain peaks flexible and use interruptible workers for restartable tasks.',
    developer:
      'Checkpoint batch jobs and make retries safe so an interruption loses little work.',
    lab: 'Model four steady workers and eight occasional batch workers. Mark which jobs can restart and which must stay available.',
    challenge:
      'A team commits to peak usage but demand halves. What happens to the unused commitment?',
    solution:
      'The hourly commitment remains payable. Estimate the sustained baseline before renewal and leave uncertain demand flexible.',
    task: 'Submit a purchasing recommendation for a steady API, experimental server and restartable batch jobs.',
    rubric:
      'Explain commitment risk, interruption tolerance and whether a specific zone needs reserved capacity.',
    facts: [
      [
        'On-Demand Instances',
        'An unpredictable two-hour demo cannot accept Spot interruptions or term commitments.',
        'On-Demand allows short usage without a term commitment.',
      ],
      [
        'Spot Instances',
        'A checkpointed batch job wants discounted spare EC2 capacity and accepts interruption.',
        'Spot capacity can be reclaimed.',
      ],
      [
        'Compute Savings Plans',
        'A team wants an hourly spending commitment covering eligible EC2, Lambda and Fargate usage.',
        'Compute Savings Plans span these compute options.',
      ],
      [
        'Regional Reserved Instances',
        'An EC2 team wants a matching regional instance billing discount under an RI contract without zonal capacity reservation.',
        'Regional RIs provide a billing benefit for matching usage.',
      ],
      [
        'On-Demand Capacity Reservation',
        'A launch needs matching EC2 capacity held in one Availability Zone without a multi-year discount contract.',
        'A capacity reservation holds capacity and can incur charges while unused.',
      ],
    ],
  },
  {
    focus: '4.1 · Estimate usage costs',
    theory:
      'Break a bill into quantities and unit prices. Storage depends on volume and time, requests on operation counts and transfer on the network path. Verify Free Tier eligibility, credits and expiry for the account before subtracting benefits.',
    architect:
      'Compare the full path including cross-zone transfers, gateways and internet delivery. Preserve required availability when reducing traffic.',
    developer:
      'Batch small requests where practical and measure bytes transferred before and after compression.',
    lab: 'Use fictional rates of $0.02 per GB-month, $0.01 per thousand requests and $0.10 per outbound GB. Model 100 GB-months, 200 thousand requests and 50 outbound GB.',
    challenge:
      'If outbound bytes halve while other usage stays fixed, what is the new estimate?',
    solution:
      'Storage costs $2 and requests cost $2. Transfer falls from $5 to $2.50, reducing the total from $9 to $6.50 before credits.',
    task: 'Submit an itemized estimate and one sensitivity calculation using the fictional rates.',
    rubric:
      'Show units, arithmetic, the largest cost driver and a separate eligibility check for credits.',
    facts: [
      [
        '$2',
        'Using a fictional $0.02 per GB-month, calculate storage for 100 GB for a full month.',
        '100 multiplied by 0.02 gives 2.',
      ],
      [
        '$3',
        'At a fictional $0.01 per thousand operations, calculate the cost of 300,000 operations.',
        '300 groups of a thousand cost 3.',
      ],
      [
        '$5',
        'At a fictional $0.10 per billable GB, calculate transfer for 50 GB.',
        '50 multiplied by 0.10 gives 5.',
      ],
      [
        '$9',
        'A model has $2 storage, $2 requests and $5 transfer. Find the total before credits.',
        'Adding all three charges gives 9.',
      ],
      [
        '$6',
        'A fictional $9 eligible bill receives a $3 credit. Find the remaining amount.',
        'Subtract the applicable credit once.',
      ],
    ],
  },
  {
    focus: '4.2 · Estimate, measure and allocate',
    theory:
      'Pricing Calculator models future architecture using assumptions. Cost Explorer analyzes recorded spend and can forecast from historical patterns. Activate cost allocation tags for reporting and allow processing time before expecting new labels to appear.',
    architect:
      'Keep Region, hours and data volume consistent when comparing alternatives. Separate recurring charges from one-time costs.',
    developer:
      'Apply owner and project tags through infrastructure templates and check for missing values during deployment.',
    lab: 'Model a fictional $100 estimate and $130 actual bill. Split actual costs into $70 for Search, $40 for Checkout and $20 without a project label.',
    challenge: 'Can you assign the entire $30 variance to Search?',
    solution:
      'No. The estimate has no project breakdown. Compare service usage and rates against the original assumptions and investigate the unallocated $20.',
    task: 'Submit an estimate-versus-actual worksheet and a tagging convention.',
    rubric:
      'Calculate percentage variance against the estimate, reconcile all costs and assign an owner for missing labels.',
    facts: [
      [
        'AWS Pricing Calculator',
        'A startup wants to model an unbuilt architecture before it has billing history.',
        'The calculator estimates charges from proposed usage.',
      ],
      [
        'AWS Cost Explorer',
        'A team needs an interactive historical spending chart grouped by service.',
        'Cost Explorer filters and groups recorded costs.',
      ],
      [
        'Cost allocation tags',
        'Finance wants project labels from tagged resources available as billing dimensions.',
        'Activate the relevant tag keys for cost reporting.',
      ],
      [
        '30% over estimate',
        'The estimate was $100 and actual charges were $130. Express the increase relative to the estimate.',
        'The difference of 30 divided by 100 gives 30 percent.',
      ],
      [
        '$20 unallocated',
        'Of $130 total, $70 and $40 have known project owners. Find the remainder.',
        'Subtract both assigned amounts from the total.',
      ],
    ],
  },
  {
    focus: '4.2 · Budget alerts and account billing',
    theory:
      'Consolidated billing combines charges for member accounts under an AWS Organizations management account. A billing dashboard gives an overview. Detailed exports support line-item reconciliation. AWS Budgets can notify owners when recorded or forecast costs cross configured thresholds.',
    architect:
      'Set alerts by account or workload. Define who investigates and which changes require approval. Billing data can arrive after usage occurs.',
    developer:
      'Route alerts to a monitored channel and include account, environment and budget owner in the response procedure.',
    lab: 'Create a paper budget of $500 with an actual alert at 80% and forecast alert at 100%. Recorded spend is $410 and the forecast is $540.',
    challenge:
      'Which thresholds have been exceeded and will an email stop resources?',
    solution:
      'Both are exceeded. Actual spend exceeds $400 and forecast exceeds $500. A notification alone does not stop resources.',
    task: 'Submit a budget escalation matrix and reconcile two member accounts spending $260 and $150.',
    rubric:
      'Show both thresholds, responsible owners, the combined actual amount and a safe response to unexpected spend.',
    facts: [
      [
        'AWS Budgets',
        'A manager needs configurable alerts for actual and forecast spend against a target.',
        'Budgets compares spending with configured thresholds.',
      ],
      [
        'Consolidated billing',
        'A company wants one combined bill for organization member accounts.',
        'Organizations combines billing while retaining account breakdowns.',
      ],
      [
        'AWS Data Exports',
        'Analysts need a recurring detailed CUR 2.0 export to S3.',
        'Data Exports delivers structured billing data for analysis.',
      ],
      [
        'Billing dashboard',
        'An owner wants a quick overview of current estimated charges in the billing console.',
        'The dashboard summarizes key billing information.',
      ],
      [
        '$400',
        'A $500 budget has an actual warning at 80%. Find the threshold amount.',
        'Multiply 500 by 0.8.',
      ],
    ],
  },
  {
    focus: '4.3 · Find the right AWS help',
    theory:
      'Basic Support covers account and billing help. Compare Business Support+, Enterprise Support and Unified Operations using the current AWS plan table for technical coverage and engagement needs. AWS Health reports service events, Trusted Advisor offers recommendations and re:Post hosts community knowledge.',
    architect:
      'Distinguish a response target from resolution time. Check severity, support entitlement and affected resources before escalating.',
    developer:
      'Prepare a sanitized case with UTC timestamps, Region, request IDs, impact and reproduction steps. Remove credentials and personal data.',
    lab: 'Use the AWS Support comparison page to record technical access and guidance for two plans. Route a fictional regional incident, idle resource warning and software purchase to appropriate tools.',
    challenge:
      'AWS Health shows no relevant event but checkout is failing. Should you wait?',
    solution:
      'No. Check application metrics, recent changes and dependencies. Escalate through the available support channel with evidence and impact.',
    task: 'Submit a support decision sheet and a sanitized checkout incident report.',
    rubric:
      'Cite the plan comparison date, distinguish response from resolution and separate public questions from private cases.',
    facts: [
      [
        'AWS Health',
        'An operator wants account-specific notifications about scheduled AWS maintenance.',
        'AWS Health identifies relevant events and affected resources.',
      ],
      [
        'AWS Trusted Advisor',
        'A team wants automated best-practice checks for potential cost savings.',
        'Trusted Advisor surfaces recommendations subject to available checks.',
      ],
      [
        'AWS re:Post',
        'A learner wants public AWS community answers to a general configuration question.',
        're:Post supports community knowledge sharing.',
      ],
      [
        'AWS Marketplace',
        'A buyer wants to procure third-party software through an AWS catalog.',
        'Marketplace lists software and services for procurement.',
      ],
      [
        'AWS Partner Network',
        'A consultancy wants to join the AWS program for companies building and delivering customer solutions.',
        'APN supports organizations providing AWS solutions and services.',
      ],
    ],
  },
];

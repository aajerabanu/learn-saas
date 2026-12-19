// Original practice scenarios for the existing CLF-C02 daily checks.
export const thirdTen = [
  {
    focus: '2.4 · Security findings and response',
    theory:
      'Start with the evidence you need. Suspicious account behavior, vulnerable software and sensitive data in storage require different detection tools. A finding is an observation to evaluate. Record the affected resource, severity, time and owner before deciding what to change.',
    architect:
      'Centralize findings across accounts and Regions. Assign each finding to the team responsible for the resource. Verify the relevant detector is enabled before interpreting an empty dashboard.',
    developer:
      'For a package finding in a container image, identify the deployed image digest, update the dependency, rebuild and verify the replacement. Changing source alone leaves running tasks unchanged.',
    lab: 'Add three fictional tickets to your worksheet. A role is active in an unexpected Region, an image has an outdated library and a bucket contains personal data. Give each ticket a detector, owner and closure check.',
    challenge:
      'The registry now has a clean image but a task still runs the previous digest. Can the ticket close?',
    solution:
      'Keep it open. Verify that the service has deployed the new digest and retired affected tasks. Confirm the replacement scan covers the relevant package.',
    task: 'Write a triage report for the three tickets. Prioritize one using exposure and business impact. Distinguish confirmed evidence from assumptions.',
    rubric:
      'Map each signal to its detector, name a responsible team and give a measurable condition for closing each ticket.',
    facts: [
      [
        'Amazon GuardDuty',
        'A security team wants managed detection of unusual AWS account activity.',
        'GuardDuty analyzes activity for potential threats.',
      ],
      [
        'Amazon Inspector',
        'A team needs vulnerability findings for supported software packages in ECR images.',
        'Inspector scans supported workloads and images for vulnerabilities.',
      ],
      [
        'Amazon Macie',
        'A privacy officer needs to discover sensitive data in S3 objects.',
        'Macie identifies sensitive data in Amazon S3.',
      ],
      [
        'AWS Security Hub',
        'A central team needs to consolidate security findings from multiple AWS services.',
        'Security Hub brings security findings together for prioritization.',
      ],
      [
        'AWS CloudTrail',
        'An investigator needs the recorded identity behind a management API call.',
        'CloudTrail provides an activity record for investigating API actions.',
      ],
    ],
  },
  {
    focus: '2.2 · Audit evidence and operational signals',
    theory:
      'An audit trail can tell you who requested a change. A recorded configuration shows what the resource looked like. A metric measures an effect over time. Correlate all three using matching resource identifiers, timestamps and Regions. Evidence collection does not by itself establish compliance.',
    architect:
      'Decide which accounts, Regions and event types require coverage. Define retention before an incident. CloudTrail event history covers recent management events, while S3 object reads require appropriate data event logging.',
    developer:
      'Log a request ID, outcome and duration without including secrets. Compare a deployment timestamp with application error rates and a sample failed request.',
    lab: 'Use this paper trace instead of an account if needed. At 12:00 a role calls PutBucketPolicy. At 12:01 a configuration snapshot changes. At 12:03 application access errors rise. Build an evidence table with one source per event.',
    challenge:
      'The trace shows a policy change. Does it prove a particular object was downloaded?',
    solution:
      'No. A policy change is a management event. Look for a matching GetObject data event if logging was configured. Missing coverage leaves the download unverified.',
    task: 'Write a short incident timeline showing actor, change, impact and one unanswered question. Specify what additional logging would answer it.',
    rubric:
      'Separate management events, configuration history and metrics. Use matching times and avoid claiming that correlation proves cause.',
    facts: [
      [
        'AWS CloudTrail',
        'A reviewer wants the principal and time of a recorded CreateBucket call.',
        'CloudTrail records management API activity.',
      ],
      [
        'AWS Config',
        'An auditor needs to compare recorded resource configurations before and after a change.',
        'Config tracks the state of supported resources over time.',
      ],
      [
        'Amazon CloudWatch',
        'Operations needs an alarm when application errors exceed a metric threshold.',
        'CloudWatch evaluates metrics against alarm conditions.',
      ],
      [
        'AWS Audit Manager',
        'A team wants automated collection of evidence mapped to an audit framework.',
        'Audit Manager helps organize evidence for assessments.',
      ],
      [
        'AWS Artifact',
        'The procurement team needs an AWS compliance report issued by an independent auditor.',
        'Artifact provides access to AWS compliance reports.',
      ],
    ],
  },
  {
    focus: '2.2, 2.3 · Organization guardrails',
    theory:
      'AWS Organizations groups accounts into organizational units. Service control policies set permission boundaries for affected member account principals. They never grant an action. For a normal member account role, evaluate the applicable organization limits and then the permissions available to that role. An applicable explicit deny wins.',
    architect:
      'Test a proposed guardrail in a dedicated organizational unit before expanding its scope. Document account ownership and any legitimate service dependencies.',
    developer:
      'When a deployment gets AccessDenied, record the active account, role, action and resource. Ask the policy owner to compare the role permissions with inherited controls before requesting more privileges.',
    lab: 'Assume all other applicable policies permit the operation. Compare three cases for a member role. IAM allows and the SCP denies. IAM is silent and the SCP permits. Both permit. Record each decision.',
    challenge:
      'An administrator adds another IAM allow to the first case. What changes?',
    solution:
      'The explicit SCP deny still applies. The second case lacks a grant. Only the third case succeeds under the stated assumptions.',
    task: 'Design a two-account structure for development and production. Give one organization restriction, one role permission and a test for each.',
    rubric:
      'Show account grouping, explain the difference between a limit and a grant, and include a deny case and a permitted case.',
    facts: [
      [
        'AWS Organizations',
        'A company wants central governance for a growing collection of AWS accounts.',
        'Organizations manages multiple accounts under a common structure.',
      ],
      [
        'Organizational unit',
        'A team needs to group production accounts under a common set of policies.',
        'An OU groups accounts for hierarchical governance.',
      ],
      [
        'Service control policy',
        'The organization needs a maximum permission boundary for principals in member accounts.',
        'An SCP limits available permissions without granting them.',
      ],
      [
        'IAM identity policy',
        'A specific role needs an explicit grant to read approved objects within existing guardrails.',
        'An identity policy can grant actions to its attached role.',
      ],
      [
        'AWS Artifact',
        'A compliance officer needs to review available AWS compliance agreements.',
        'Artifact provides access to AWS agreements and compliance documents.',
      ],
    ],
  },
  {
    focus: '2.1 · Security review and responsibility',
    theory:
      'For each control, identify the layer and owner. AWS secures facilities and physical infrastructure. Customers manage EC2 guest software, application code, permissions and data handling. On Lambda, the runtime packaging choice affects how fixes reach the application. A container image remains the responsibility of the team that ships it.',
    architect:
      'Build a responsibility matrix that names both the control owner and the evidence reviewer. A managed service can reduce maintenance without removing customer accountability for access.',
    developer:
      'Compare a managed runtime with a packaged container. Track dependency versions in both. For an image, rebuild from an updated base, test and deploy the new version.',
    lab: 'Add four rows to the responsibility worksheet. Cover a failed physical disk, an EC2 guest update, a vulnerable application library and an S3 access exception. Write one verification method per row.',
    challenge:
      'A fixed base image is available. Does a deployed Lambda container automatically use it?',
    solution:
      'No. Build a replacement image, test it, publish it and update the function to use the new image. Confirm the deployed version before closing the issue.',
    task: 'Prepare a release sign-off comparing EC2 and Lambda. Assign ownership of host maintenance, packaged dependencies, data access and release verification.',
    rubric:
      'Identify the infrastructure boundary, include at least two customer duties and specify how the active software version is verified.',
    facts: [
      [
        'AWS infrastructure team',
        'A physical host in an AWS facility needs hardware replacement.',
        'AWS maintains the underlying physical infrastructure.',
      ],
      [
        'Customer EC2 administrator',
        'An operating system update is required inside a self-managed EC2 instance.',
        'The customer manages the guest operating system.',
      ],
      [
        'Customer release team',
        'A Lambda container includes an outdated application library. Who must ship the fixed image?',
        'The team packaging the application must rebuild and deploy its image.',
      ],
      [
        'Customer data owner',
        'Who should determine which business teams may read confidential exports?',
        'The customer classifies data and decides authorized use.',
      ],
      [
        'AWS managed runtime team',
        'Who publishes updates to the AWS-managed Lambda runtime itself?',
        'AWS maintains managed runtimes. Customers still manage their own dependencies and update settings.',
      ],
    ],
  },
  {
    focus: '3.1 · Operating AWS and repeatable deployments',
    theory:
      'The console, command line and SDKs are interfaces to service APIs. Choose an interface based on who performs the task and how often. Infrastructure as code captures desired resources in a versioned template. Review a proposed change before applying it, especially when it may replace stored state.',
    architect:
      'Separate environment parameters from the template. Use a change set to inspect replacement risk and plan backups before production changes.',
    developer:
      'Select the intended Region and credentials through supported configuration. Log the request ID on failure. Retry temporary errors with bounded backoff and avoid repeating a non-idempotent creation blindly.',
    lab: 'Use fictional caller output arn:aws:sts::111122223333:assumed-role/Reader/demo. Identify the account, role and session. Sketch a template with an environment parameter and compare development and production values.',
    challenge:
      'The caller identity matches the intended role but a create operation fails. Did the identity check prove create permission?',
    solution:
      'No. Caller identity identifies the principal. Review the requested action, resource, applicable conditions and organizational limits separately.',
    task: 'Write a deployment checklist for two environments. Pick an interface for exploration, one for application requests and one for reproducible infrastructure.',
    rubric:
      'Justify each interface, verify account and Region, and include a change review and rollback decision.',
    facts: [
      [
        'AWS Management Console',
        'A beginner wants a graphical interface to explore a service.',
        'The console provides a browser-based graphical experience.',
      ],
      [
        'AWS CLI',
        'An operator needs repeatable shell commands in a local terminal.',
        'The CLI invokes AWS service operations from a command shell.',
      ],
      [
        'AWS SDK',
        'A Python application needs native library calls to an AWS API.',
        'An SDK integrates service clients into application code.',
      ],
      [
        'AWS CloudShell',
        'An operator wants a browser-based shell with AWS tools already installed.',
        'CloudShell provides a managed shell environment.',
      ],
      [
        'AWS CloudFormation',
        'A team wants to provision and update related resources as a stack from a template.',
        'CloudFormation manages infrastructure using declarative templates.',
      ],
    ],
  },
  {
    focus: '3.3 · EC2 launch decisions',
    theory:
      'An Amazon Machine Image supplies a starting software image. The instance type determines compute and memory capacity. Choose a compatible processor architecture and plan storage independently. A running state alone does not demonstrate that initialization succeeded or that the application accepts requests.',
    architect:
      'Compare CPU and memory utilization under representative load. Start with the smallest suitable configuration and check performance against a defined target before scaling.',
    developer:
      'Make initialization safe to repeat. Keep credentials out of user data, write useful startup logs and expose a readiness endpoint only after required dependencies are available.',
    lab: 'Use a paper launch worksheet. Compare a 2 vCPU, 4 GiB option with a 2 vCPU, 8 GiB option for a service needing 6 GiB plus 1 GiB for the OS. Choose an image, size, storage and readiness check. No launch is necessary.',
    challenge:
      'The VM is running but the application returns an error during startup. Would a larger instance necessarily fix it?',
    solution:
      'No. Check instance status, initialization logs, service startup and application dependencies first. Increasing memory helps only if memory pressure is actually the cause.',
    task: 'Submit a launch decision for the sample workload. Justify the memory choice and list two readiness checks and the resources to inspect during cleanup.',
    rubric:
      'Show the 7 GiB requirement, select a compatible image and distinguish infrastructure checks from application readiness. Include retained storage and public addresses.',
    facts: [
      [
        'Amazon Machine Image',
        'A team needs a reusable starting image with an operating system and approved packages.',
        'An AMI provides the software image used to launch an instance.',
      ],
      [
        'Instance type',
        'The workload needs more memory per virtual CPU. Which launch selection changes that capacity?',
        'Instance types determine combinations of compute, memory and other resources.',
      ],
      [
        'EC2 user data',
        'An instance needs a startup script during its initial boot.',
        'User data can supply initialization commands on supported images.',
      ],
      [
        'Amazon EBS',
        'An EC2 application requires a persistent block volume for local filesystem data.',
        'EBS provides persistent block storage independent of an ordinary instance stop.',
      ],
      [
        'EC2 key pair',
        'A Linux training image uses SSH public-key authentication. Which launch feature supplies the public key?',
        'For supported AMIs the public key is installed during initialization. The private key stays with its owner.',
      ],
    ],
  },
  {
    focus: '3.3 · Load balancing and fleet capacity',
    theory:
      'Elastic Load Balancing distributes requests. EC2 Auto Scaling adjusts the number of instances. Health checks determine whether a target is ready for traffic. When configured to use load balancer health checks, a group can also replace application-unhealthy instances after the relevant grace period.',
    architect:
      'Size the surviving zone for the required load during replacement. A desired capacity of four does not guarantee four ready targets at every instant.',
    developer:
      'Design a lightweight readiness endpoint. During shutdown stop accepting new work, finish in-flight requests where possible and externalize session state so clients can move between targets.',
    lab: 'Label each of four targets with 50 requests per second. At 130 requests per second, compute headroom with all targets, one target lost and one entire two-target zone lost.',
    challenge:
      'How many ready targets per zone are needed to handle 130 requests per second immediately after either zone fails?',
    solution:
      'Four targets provide 200, three provide 150 and two provide only 100. Each surviving zone needs at least three targets because 130 divided by 50 rounds up to three. That means six across two zones under the stated assumptions.',
    task: 'Draw the load balancer and fleet. Specify minimum, desired and maximum capacity for your design, a scaling signal and a health check.',
    rubric:
      'Show capacity arithmetic and replacement delay. Explain separately who routes requests and who launches instances.',
    facts: [
      [
        'Application Load Balancer',
        'Requests to /pay and /search must reach separate target groups by URL path.',
        'An ALB supports HTTP path-based routing.',
      ],
      [
        'Network Load Balancer',
        'A service requires transport-level balancing of UDP packets.',
        'An NLB supports UDP traffic.',
      ],
      [
        'EC2 Auto Scaling group',
        'A failed server must be replaced to maintain the configured desired fleet size.',
        'The group maintains capacity by launching replacement instances.',
      ],
      [
        'Target tracking scaling policy',
        'A fleet should adjust its size to keep average CPU utilization near a chosen target.',
        'Target tracking adjusts capacity in response to a target metric.',
      ],
      [
        'Load balancer health check',
        'A web target should stop receiving new traffic when its readiness endpoint fails and healthy alternatives exist.',
        'Health checks determine whether targets are eligible for normal routing.',
      ],
    ],
  },
  {
    focus: '3.3 · Event-driven compute and serverless containers',
    theory:
      'Lambda runs a handler in response to events. Fargate supplies managed compute for containers scheduled through ECS or EKS. Serverless removes host administration, but teams still choose permissions, timeouts, logging and failure behavior. Some event sources can deliver a record more than once.',
    architect:
      'Use a short function for an upload event and a container task for a long-running conversion. A queue can buffer bursts while workers process jobs at a controlled rate.',
    developer:
      'Use an event identifier to recognize duplicate work. For a durable result, coordinate the deduplication record with the business effect. A local variable cannot coordinate concurrent workers.',
    lab: 'On paper send the same event ID twice to a greeting handler and then a new ID with no name. Record each returned greeting and the number of distinct event IDs. Extend the design to issue one receipt per unique event.',
    challenge:
      'Two workers both see that no receipt exists. Why can a separate read followed by a write create duplicates?',
    solution:
      'Both reads can complete before either write. Use an atomic conditional write for a unique receipt record and make any external delivery retry-safe. Track incomplete work so a crash does not silently discard delivery.',
    task: 'Sketch an upload pipeline with a short validation function and a 40-minute conversion task. Include duplicate handling, retry behavior and an observable failure signal.',
    rubric:
      'Explain the runtime choice for each stage, identify the event key and specify how a repeated event is handled.',
    facts: [
      [
        'AWS Lambda',
        'An object upload should invoke a brief handler without managing a server.',
        'Lambda runs code in response to events.',
      ],
      [
        'AWS Fargate',
        'A 40-minute ECS conversion task needs compute without customer-managed cluster instances.',
        'Fargate runs containers on managed compute.',
      ],
      [
        'Amazon SQS',
        'A pipeline needs a durable message buffer between fast producers and slower workers.',
        'SQS decouples producers and consumers using a queue.',
      ],
      [
        'Lambda execution role',
        'A function needs permission to read its input object from S3.',
        'The execution role grants permissions used by function code.',
      ],
      [
        'Amazon CloudWatch Logs',
        'Developers need to inspect recorded handler messages after a failed invocation.',
        'CloudWatch Logs stores function logs when logging permissions are configured.',
      ],
    ],
  },
  {
    focus: '3.3 · Container delivery and orchestration',
    theory:
      'An image packages application files and dependencies. A container is a running instance of that image. A registry stores images, an orchestrator manages placement and desired state, and a compute platform provides resources. Distinguish an always-on web service from finite batch jobs.',
    architect:
      'Choose ECS for AWS-native orchestration or EKS when Kubernetes compatibility is required. Compare the operational skills available to the team. Fargate is a compute choice for supported workloads on either platform.',
    developer:
      'Build once and promote the tested image digest. Declare runtime configuration outside the image and retain the previous task definition and digest for rollback.',
    lab: 'Draw a release path from source to image build, ECR, an ECS task definition and a service with two tasks. Mark image A as healthy and image B as failing readiness. Show where to verify the deployed digest.',
    challenge:
      'A developer pushes a new image using the same tag. Will both running containers instantly change?',
    solution:
      'No. Existing containers continue running their current image. Roll out replacement tasks with the intended image and verify their health and digest. Restore the last known good version if checks fail.',
    task: 'Recommend a platform for a two-replica API and a separate nightly queue of 500 independent jobs. Describe a release and rollback for the API.',
    rubric:
      'Separate registry, orchestration and compute. Justify the batch choice and identify a measurable rollback condition.',
    facts: [
      [
        'Amazon ECR',
        'A team needs a managed registry to store private container images.',
        'ECR stores and distributes container images.',
      ],
      [
        'Amazon ECS',
        'A team wants AWS-native orchestration using task definitions and services.',
        'ECS manages tasks and services without requiring Kubernetes.',
      ],
      [
        'Amazon EKS',
        'Existing Kubernetes manifests must run on a managed Kubernetes control plane.',
        'EKS provides managed Kubernetes.',
      ],
      [
        'AWS Fargate',
        'An ECS team needs compute for supported tasks without maintaining worker instances.',
        'Fargate supplies managed container compute.',
      ],
      [
        'AWS Batch',
        'Scientists need job queues and scheduling for many finite compute jobs.',
        'Batch schedules batch workloads using job queues and compute environments.',
      ],
    ],
  },
  {
    focus: '3.5 · VPC address planning and routing',
    theory:
      'A VPC is regional and each subnet occupies one Availability Zone. A /24 contains 256 IPv4 addresses. In a standard AWS-provided subnet range, five addresses are reserved. A direct route to an internet gateway makes a subnet public. A route alone does not give a private IPv4 address internet reachability.',
    architect:
      'Use one public and one private subnet per zone. For a zonal public NAT gateway design, route private outbound connections through the gateway in the same zone to reduce cross-zone dependency. Compare added resilience with cost.',
    developer:
      'A private application can reach S3 through an appropriate gateway endpoint. Check routing, endpoint policy and IAM permissions separately. Network reachability alone does not authorize an API operation.',
    lab: 'Assign 10.20.0.0/24 and 10.20.1.0/24 to public subnets in zones A and B. Use 10.20.2.0/24 and 10.20.3.0/24 for private workloads. Draw default routes and calculate usable addresses per private subnet.',
    challenge:
      'Can one private /24 hold 260 interfaces with one IPv4 address each? Can you expand 10.20.2.0/24 to /23 without changing the other allocations?',
    solution:
      'A standard /24 supplies 251 usable addresses. The proposed /23 includes 10.20.3.0/24, so it overlaps. Plan a replacement subnet on a free aligned block such as 10.20.4.0/23, which supplies 507 usable addresses in this example.',
    task: 'Submit the four-subnet diagram and a growth plan. Include a route for public clients, private outbound updates and private S3 access. Explain one failure if zone A becomes unavailable.',
    rubric:
      'Show non-overlapping CIDRs, zones, route targets and usable counts. Distinguish public routing, translation and service authorization.',
    facts: [
      [
        'Amazon VPC',
        'An application requires a logically isolated regional network with its own address range.',
        'A VPC provides the regional network boundary.',
      ],
      [
        'Subnet',
        'A team needs an address allocation restricted to one Availability Zone.',
        'A subnet occupies a single Availability Zone.',
      ],
      [
        'Internet gateway',
        'A public subnet needs a direct route target for internet access.',
        'An internet gateway attaches to a VPC for internet connectivity.',
      ],
      [
        'Public NAT gateway',
        'Private IPv4 instances need translated outbound internet access through a public subnet.',
        'A public NAT gateway supports outbound connections without accepting unsolicited inbound internet connections.',
      ],
      [
        'S3 gateway endpoint',
        'Private instances should reach regional S3 through a route table target without NAT or an internet gateway.',
        'An S3 gateway endpoint provides a route to S3 without an internet gateway.',
      ],
    ],
  },
];

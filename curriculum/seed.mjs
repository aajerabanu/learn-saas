import { enrich } from './starter.mjs';
import { readFileSync } from 'node:fs';
const read = (name) => readFileSync('curriculum/' + name, 'utf8');
const labs = JSON.parse(read('labs.json'));
const plan = JSON.parse(read('plan.json'));
const guide =
  'https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02';
const verified = '2026-12-18';
export function seed(owner) {
  const rows = [];
  const add = (kind, key, data) => {
    const id = owner + ':clf:' + key;
    rows.push({ id, kind, data });
    return id;
  };
  const path = add('certifications', 'path', {
    title: plan.career[0][0],
    provider: 'AWS',
    level: 'Foundational',
    version: 'CLF-C02',
    url: guide + '.html',
    verified,
    threshold: '85',
    floor: '70',
  });
  const moduleNames = [
    'IT and networking',
    'Cloud concepts',
    'Security and compliance',
    'Cloud technology and services',
    'Billing, pricing and support',
    'Final preparation',
  ];
  const modules = moduleNames.map((title, i) =>
    add('modules', 'module' + i, { path, title }),
  );
  plan.career.forEach(([title, level, duration, skills], i) =>
    add('career', 'career' + i, {
      title,
      level,
      duration,
      skills,
      order: String(i + 1),
      prerequisites: i
        ? plan.career[i === 4 ? 2 : i - 1][3]
        : 'No prior cloud experience required',
    }),
  );
  for (const kind of ['hub', 'community'])
    plan[kind].forEach(([title, description, url], i) =>
      add(kind, kind + i, { title, description, url, verified }),
    );
  const reference = (d) =>
    d
      ? guide + '-domain' + d + '.html'
      : 'https://aws.amazon.com/what-is-cloud-computing/';
  const metadata = { path, verified, version: 'CLF-C02' };
  [24, 30, 34, 12].forEach((weight, i) =>
    add('domains', 'domain' + i, {
      ...metadata,
      title: moduleNames[i + 1],
      weight: String(weight),
      domain: String(i + 1),
      url: reference(i + 1),
    }),
  );
  for (const [objective, title] of plan.objectives)
    add('objectives', objective, {
      ...metadata,
      objective,
      title,
      url: reference(objective[0]),
    });
  const bank = [];
  const assessment = (title, ids, key, number = '', mock = false) => {
    add(mock ? 'mock-exams' : 'assessments', key, {
      title,
      path,
      day: number,
      questions: ids.join('\n'),
      minutes: mock ? '90' : '0',
      pass: mock ? '85' : '70',
      random: 'yes',
      difficulty: mock ? 'Intermediate' : 'Beginner',
      instructions: mock
        ? 'Original Aajera Space’s practice. 50 scored and 15 unscored items. Percentages are independent of AWS scaled scores.'
        : 'Choose one answer unless the question requests two. Select both correct answers to receive credit.',
      unscored: mock ? ids.slice(50).join('\n') : '',
    });
  };
  read('lessons.txt')
    .trim()
    .split('\n')
    .forEach((line, index) => {
      const [number, topic] = plan.days[index];
      const lab = labs[index];
      const activity = lab.title;
      const [objective, ...parts] = line.split('|');
      const example = parts.pop();
      const facts = parts.map((pair) => pair.split('=').map((s) => s.trim()));
      const domain = +objective[0];
      const module =
        modules[[7, 14, 24, 45, 51, 60].findIndex((n) => +number <= n)];
      const url = lab.url;
      const title = 'Day ' + number + ' · ' + topic;
      const common = { path, day: number, objective, module, title };
      add('roadmaps', 'step' + number, common);
      const interview = [0, 1, 2].map(
        (i) =>
          'How would you explain ' +
          facts[i][0] +
          ' to a teammate? How does its purpose differ from ' +
          facts[i + 2][0] +
          '?',
      );
      const notes = {
        9: 'The service model describes which layers you manage. A deployment model describes where systems run. Compare an on-premises data center with a cloud deployment and a hybrid setup that connects the two.',
        11: 'Choose a Region using data residency rules, latency, available services and cost. Use multiple zones for resilience within a Region. Before adding another Region, plan replication, recovery tests and the cost of transferring data.',
        13: 'The seven migration strategies are rehost, relocate, replatform, repurchase, refactor or re-architect, retain and retire. For example, buying SaaS replaces an application, retaining leaves it in place, and retiring removes it. AWS CAF groups capabilities into six perspectives. Business and people address outcomes and skills. Governance coordinates decisions. Platform, security and operations cover delivery and ongoing management.',
        16: 'A policy statement names an effect, actions and resources. Conditions can narrow a request further. Reading an S3 object requires an object ARN. Listing a bucket uses a bucket ARN and a different action. Test the smallest grant using a simulation before approving changes.',
        18: 'Separate workforce access from application sign-in. IAM Identity Center manages employee access to AWS accounts. Cognito handles sign-in for application users. Directory Service connects directory-based systems. AWS RAM shares supported resources across accounts without copying them.',
        19: 'Use CloudHSM when a workload requires dedicated hardware security modules under customer control. Use managed KMS keys for integrated encryption workflows. Neither a TLS certificate nor an encrypted volume determines who may read the application data.',
        21: 'Detective helps investigate relationships behind a finding. Record the affected resource, evidence and remediation owner. A closed alert without retesting the underlying issue is weak evidence of resolution.',
        23: 'The management account is outside SCP restrictions and service-linked roles are exempt. In member accounts the applicable policies must permit an operation. Control Tower provides a governed landing zone, while Organizations provides account grouping and policy controls.',
        26: 'Compute-optimized instances suit CPU-bound work. Memory-optimized shapes help large in-memory datasets. Storage-optimized shapes serve intensive local I/O. Outposts brings supported AWS infrastructure to a customer site when locality is essential.',
        29: 'A container packages application dependencies and shares a host kernel. An image registry stores versions. The orchestrator schedules workloads and handles replacement. Decide whether Kubernetes compatibility or simpler AWS-native orchestration matters before choosing a platform.',
        34: 'PrivateLink powers interface endpoints. A gateway endpoint for S3 or DynamoDB uses route tables instead. A Client VPN connects individual users, while a Site-to-Site VPN connects networks.',
        37: 'Use FSx for applications requiring a specific managed file system. Storage Gateway connects local applications to cloud storage. Backup policies schedule recovery points. Elastic Disaster Recovery focuses on restoring servers after a disruption.',
        40: 'Application Discovery Service inventories existing dependencies. Migration Evaluator supports the business case. Application Migration Service supports server rehosting. Migration Hub tracks progress across tools. Database moves require their own compatibility and consistency checks.',
        41: 'An S3 query with Athena can avoid a dedicated warehouse. Partitioning files reduces scanned data when predicates match partitions. Redshift suits data warehouse workloads. The exam service list uses Amazon Quick. AWS Quick Sight is the dashboard and analytics capability.',
        42: 'Transcribe changes speech to text, while Polly goes the other way. Translate changes language. Amazon Q provides generative assistance. Choose a specialized API when the requirement is a specific task such as extracting invoice fields.',
        43: 'Amazon Connect supports contact-center workflows. SES sends email. SNS distributes messages. SQS buffers work and Step Functions coordinates dependent steps. Compare the number of consumers and whether ordering, retries or workflow state matter.',
        44: 'CodeBuild compiles and tests code. CodePipeline coordinates delivery. X-Ray traces requests across services. Service Catalog distributes approved products. Compute Optimizer recommends resource sizing. License Manager tracks software licenses. AWS Amplify supports web and mobile development. IoT Core connects devices. WorkSpaces provides desktops, WorkSpaces Secure Browser provides managed browser access and AppStream 2.0 streams applications.',
        47: 'Check when the account was created, its selected plan and applicable expiration dates. Introductory benefits depend on eligibility. Estimate request counts, storage volume, data retrieval and transfer direction separately. Verify terms on the current Free Tier page.',
        49: 'Cost Explorer helps investigate cost trends. Budgets compares actual or forecast values against targets. Reports provide detailed allocation records. Billing updates can lag usage. Set more than one threshold and give every alert an owner.',
        51: 'For the current exam guide, distinguish Basic Support, Business Support+, Enterprise Support and Unified Operations. Compare technical contact channels, eligibility, severity and initial response targets on the current plan page. Technical case availability differs from billing assistance.',

        1: 'A CPU executes instructions, RAM holds active data and storage keeps files when power is lost. Hardware supplies these resources. Software decides what to do with them. The OS schedules processes and isolates their memory. A data center combines these machines with power, cooling and networking. Virtualization lets several guest systems share a host, but a host outage can still interrupt every guest on it.',
        2: 'From top to bottom, the OSI layers are application, presentation, session, transport, network, data link and physical. Follow one request down the stack: the application creates a message, transport adds ports, IP supplies addresses and the local network sends a frame over a physical link. The receiving machine reverses the process.',
        3: 'For 192.168.2.0/24 the mask is 255.255.255.0. Splitting the final octet at 128 creates 192.168.2.0/25 and 192.168.2.128/25. The address 192.168.2.180 belongs to the second block. Public addressing and internet reachability are separate: routing and filtering also matter.',
        4: 'On your machine, compare `ping -c 2 localhost`, `nslookup example.com` and `curl -I https://example.com`. The first checks the local IP stack on Linux or macOS, the second asks a resolver for records and the third requests HTTP headers. Read the status line. A DNS answer by itself says nothing about TLS or application health.',
        6: 'In a temporary directory you own, try `pwd`, `ls -l` and `ps`. Read permissions as owner, group and others. For a sample file, rw-r----- grants the owner read and write, the group read and everyone else no access. SSH authenticates a remote connection. File permissions still apply after login.',
        12: 'Review all six pillars for a shopping cart. Monitor failures and rehearse deployments. Limit access to customer records. Test failover. Measure checkout latency under load. Track cost per transaction. Reduce wasted compute during quiet periods. Each decision needs a measurable outcome.',
        15: 'Draw a line between the cloud infrastructure and the workload you configure. With EC2 the line is below the guest OS. With RDS it moves above the managed host. With Lambda the provider runs the execution environment while you control the function, dependencies, permissions and data. Managed services change the boundary, not your accountability for data.',
        31: 'Trace a private instance packet through its subnet route table, the NAT gateway, the public subnet route table and the internet gateway. A public NAT gateway uses a public address for internet traffic. A route alone grants no permissions. Check security groups and ACLs separately.',
        38: 'When a write reaches the primary it changes the authoritative record. A conventional Multi-AZ DB instance synchronously replicates to a standby for failover. A read replica typically receives asynchronous changes and can lag. Route read-after-write operations to the primary if stale data would cause an error.',
        46: 'Compare a hypothetical on-demand cost of 1 unit per hour with a fixed commitment of 500 units per month for equivalent capacity. At 300 hours, on-demand costs 300. At 700 hours the commitment saves 200 if it covers all usage. These example numbers illustrate break-even analysis and are not AWS prices.',
        50: 'Open the current support plan comparison in the Learning Hub. Compare production incident response targets, technical contact channels and access to account guidance. Record the plan name and review date, as coverage and regional availability can change.',
      };
      const body = [
        '## What you’ll learn',
        'Explain ' +
          facts.map((f) => f[0]).join(', ') +
          ' and apply them to the case below.',
        '## Key concepts',
        ...facts.map(
          ([term, definition]) => '**' + term + '** — ' + definition + '.',
        ),
        notes[+number] || '',
        '## In practice',
        example,
        '## Exercise',
        activity +
          '. Record your assumptions, the expected outcome and one way to check it.',
        '## Interview practice',
        interview.map((q) => '- ' + q).join('\n'),
        '## Recall',
        'Close your notes. Reconstruct the example and explain why ' +
          facts[0][0] +
          ' matters. Then use the cards below to check your recall.',
      ].join('\n\n');
      add('lessons', 'lesson' + number, {
        ...common,
        body,
        url,
        verified,
        activity,
        deck: parts.join('\n'),
      });
      add('labs', 'lab' + number, {
        ...common,
        title: 'Day ' + number + ' · ' + activity,
        difficulty: 'Beginner',
        prerequisites:
          lab.mode === 'Sandbox'
            ? 'Approved training sandbox or written simulation. Check charges first, keep resources private and use fictional data. Never upload secrets or account IDs.'
            : lab.mode === 'Local'
              ? 'Local exercise. No AWS account or provisioning required.'
              : 'Use a diagram or worksheet. No paid resources required.',
        steps: lab.steps.join('\n'),
        expected: lab.expected,
        mode: lab.mode,
        url: lab.url,
      });
      const ids = [];
      for (let i = 0; i < 10; i++) {
        const [term, definition] = facts[i % 5];
        const column = i < 5 ? 0 : 1;
        const multiple = i === 9;
        const answer = multiple
          ? [facts[4][1], facts[2][1]].join('\n')
          : facts[i % 5][column];
        const options = facts
          .filter((_, j) => multiple || j !== (i + 2) % 5)
          .map((f) => f[column]);
        const shift = (index + i * 3) % options.length;
        const obj = number === '13' ? (i % 5 === 4 ? '1.4' : '1.3') : objective;
        const id = add('questions', 'q' + number + '-' + i, {
          path,
          day: number,
          domain: String(domain),
          objective: obj,
          bank: 'CLF-C02 · Day ' + number,
          topic: term,
          type: multiple
            ? 'Multiple choice'
            : i === 0
              ? 'Scenario'
              : 'Single choice',
          difficulty: multiple ? 'Intermediate' : 'Beginner',
          title: multiple
            ? 'Select the two descriptions that match ' +
              facts[2][0] +
              ' and ' +
              facts[4][0] +
              '.'
            : i === 0
              ? example +
                ' Which concept matches this part of the design? ' +
                definition +
                '.'
              : i < 5
                ? 'Which concept fits this description? ' + definition + '.'
                : 'Which statement describes ' + term + '?',
          options: [...options.slice(shift), ...options.slice(0, shift)].join(
            '\n',
          ),
          answer,
          explanation:
            term +
            ' — ' +
            definition +
            '. ' +
            (multiple ? facts[2].join(' — ') + '. ' : '') +
            example,
          url,
        });
        bank.push({ domain, id, day: +number });
        ids.push(id);
      }
      assessment(
        'Day ' + number + ' · Knowledge check',
        ids,
        'check' + number,
        number,
      );
    });
  let start = 1;
  for (const [end, size] of [
    [7, 30],
    [14, 30],
    [24, 50],
    [45, 50],
    [51, 30],
  ]) {
    const pool = bank.filter((q) => q.day >= start && q.day <= end);
    assessment(
      'Module review · Days ' + start + '–' + end,
      Array.from(
        { length: size },
        (_, i) => pool[Math.floor((i * pool.length) / size)].id,
      ),
      'review' + end,
    );
    start = end + 1;
  }
  // Interleave lessons and question types. A given form should sample the whole domain.
  const pools = [1, 2, 3, 4].map((domain) => {
    const questions = bank.filter((q) => q.domain === domain);
    const days = questions.length / 10;
    return questions.map((_, index) => {
      const lesson = index % days;
      const variant = (Math.floor(index / days) + lesson * 3) % 10;
      return questions[lesson * 10 + variant];
    });
  });
  const scenarioSet = bank.filter(
    (q) =>
      [30, 31, 32, 33, 34, 41, 42, 43, 44, 45, 55].includes(q.day) &&
      q.id.endsWith('-0'),
  );
  assessment(
    'Applied scenarios · Networking, integration and analytics',
    scenarioSet.map((q) => q.id),
    'scenarios',
  );
  pools.forEach((pool, i) =>
    assessment(
      'Domain ' + (i + 1) + ' · ' + moduleNames[i + 1],
      pool.slice(0, 50).map((q) => q.id),
      'test' + i,
    ),
  );
  for (let m = 0; m < 5; m++) {
    const ids = pools.flatMap((pool, d) =>
      Array.from(
        { length: [12, 15, 17, 6][d] },
        (_, i) => pool[(m * [12, 15, 17, 6][d] + i) % pool.length].id,
      ),
    );
    const extra = pools.flat().filter((q) => !ids.includes(q.id));
    assessment(
      'CLF-C02 · Mock ' + (m + 1),
      ids.concat(
        Array.from(
          { length: 15 },
          (_, i) => extra[(m * 79 + i * 31) % extra.length].id,
        ),
      ),
      'mock' + m,
      '',
      true,
    );
  }
  return enrich(rows, owner);
}

import { useState } from 'react';
import { BookOpenCheck, ExternalLink } from 'lucide-react';
import './foundation-practice.css';

type Question = [string, string[], number, string];
type Case = {
  topic: string;
  lab: string;
  task: string;
  docs: string;
  questions: Question[];
};
const cases: Record<string, Case> = {
  1: {
    topic: 'Amazon EC2',
    docs: 'AWSEC2/latest/UserGuide/concepts.html',
    lab: 'Label the server VM as an Amazon EC2 instance and the persistent disk as an Amazon EBS volume. Mark which component runs the report and which holds the saved file.',
    task: 'Assume the report runs as an independent job on EC2 and writes to an attached EBS volume. Explain how you would recover a completed report after a stop and restart.',
    questions: [
      [
        'A team needs a virtual server where it can install a custom operating system and software. Which service fits?',
        ['Amazon S3', 'Amazon EC2', 'Amazon Route 53', 'AWS Lambda'],
        1,
        'EC2 provides virtual servers with control of the guest operating system. Lambda runs functions without giving you a server to administer.',
      ],
      [
        'An EC2 instance is stopped overnight. Where should a saved report reside to remain on attached block storage after restart?',
        ['CPU cache', 'RAM', 'Instance store', 'Amazon EBS'],
        3,
        'An attached EBS volume persists through a stop and start. Memory and instance store are unsuitable for this requirement.',
      ],
      [
        'Two server VMs share one physical host. What can interrupt both VMs at once?',
        [
          'A host hardware failure',
          'A user closing a browser',
          'One expired browser cookie',
          'A missing image on one page',
        ],
        0,
        'Virtual machines isolate guest environments but still depend on the physical host.',
      ],
    ],
  },
  2: {
    topic: 'Network Load Balancer',
    docs: 'elasticloadbalancing/latest/network/introduction.html',
    lab: 'Add an AWS Network Load Balancer in front of two targets. Label a TCP file transfer and a UDP voice stream. Show what the receiver sees when one packet is lost.',
    task: 'Recommend a load balancer for an AWS application that must distribute both TCP and UDP traffic. Explain why the transport choice still matters behind the load balancer.',
    questions: [
      [
        'A game needs to distribute UDP traffic across healthy servers. Which AWS component fits?',
        [
          'Application Load Balancer',
          'Amazon S3',
          'Network Load Balancer',
          'AWS CloudTrail',
        ],
        2,
        'A Network Load Balancer supports UDP listeners. An Application Load Balancer handles application protocols such as HTTP.',
      ],
      [
        'A file transfer needs an ordered byte stream with retransmission handled by the transport. Which protocol provides it?',
        ['TCP', 'UDP', 'IP', 'DNS'],
        0,
        'TCP orders bytes and retransmits lost data. UDP leaves recovery to the application.',
      ],
      [
        'A voice app uses UDP and discards audio that arrives too late. What should the developer expect?',
        [
          'Guaranteed packet delivery',
          'Automatic ordering by UDP',
          'Automatic retransmission by UDP',
          'Some audio packets may be missing',
        ],
        3,
        'UDP provides no guarantee of delivery or order. A voice app can prioritize timely playback over recovering every packet.',
      ],
    ],
  },
  3: {
    topic: 'Amazon VPC subnets',
    docs: 'vpc/latest/userguide/subnet-sizing.html',
    lab: 'Place each subnet in a different Availability Zone inside one VPC. Mark the first four and last IPv4 addresses of each subnet as reserved. Decide if each subnet can hold 125 single-address interfaces.',
    task: 'For each standard AWS subnet, give its usable IPv4 count. Explain whether a separate subnet in each of two Availability Zones can support 120 interfaces per zone.',
    questions: [
      [
        'Which AWS service lets you define an isolated virtual network and its address range?',
        [
          'Amazon CloudFront',
          'AWS CloudTrail',
          'Amazon VPC',
          'Amazon EC2 Auto Scaling',
        ],
        2,
        'Amazon VPC provides a logically isolated virtual network in which you can create subnets.',
      ],
      [
        'A standard AWS IPv4 subnet has a /27 prefix. How many addresses remain after the usual AWS reservations?',
        ['27', '30', '32', '25'],
        0,
        'A /27 contains 32 addresses. AWS reserves the first four and the last one in a standard subnet, leaving 27.',
      ],
      [
        'An application needs resources in two Availability Zones in one VPC. What is the minimum subnet layout?',
        [
          'One subnet spanning both zones',
          'Two subnets in the same zone',
          'A separate VPC for every instance',
          'One subnet in each zone',
        ],
        3,
        'A subnet belongs to one Availability Zone. A VPC can contain subnets in multiple zones.',
      ],
    ],
  },
  4: {
    topic: 'Amazon Route 53',
    docs: 'Route53/latest/DeveloperGuide/Welcome.html',
    lab: 'Sketch a hypothetical Route 53 public hosted zone for a shop. Draw the DNS lookup separately from the HTTPS connection. Mark where the browser checks the certificate. No live DNS changes are needed.',
    task: 'Assume the shop uses Route 53. Give one DNS record check and one certificate check. Explain why changing a DNS record alone may leave the warning unresolved.',
    questions: [
      [
        'A business wants AWS to host public DNS records for its website. Which service should it choose?',
        [
          'AWS Certificate Manager',
          'Amazon Route 53',
          'Amazon CloudWatch',
          'Amazon EBS',
        ],
        1,
        'Route 53 hosts DNS records. Certificate Manager manages certificates, which serve a different purpose.',
      ],
      [
        'A browser resolves a hostname but reports a certificate name mismatch. What should you compare first?',
        [
          'Disk size and CPU usage',
          'The subnet and its gateway',
          'The requested hostname and names on the certificate',
          'The DHCP lease duration',
        ],
        2,
        'A certificate must cover the requested hostname. DNS resolution can succeed even when the endpoint presents the wrong certificate.',
      ],
      [
        'A request to an HTTPS site returns HTTP 404. What does that status tell you?',
        [
          'An HTTP server responded that the requested resource was not found',
          'DNS could not resolve the host',
          'The TLS handshake never finished',
          'The browser never sent a request',
        ],
        0,
        'The server returned an HTTP response. Check the URL path and resource before changing DNS.',
      ],
    ],
  },
  5: {
    topic: 'AWS hybrid connectivity',
    docs: 'vpn/latest/s2svpn/VPC_VPN.html',
    lab: 'Draw a second path from the office router to an AWS VPC over an encrypted Site-to-Site VPN. Mark the office and AWS tunnel endpoints. Contrast it with a dedicated Direct Connect link.',
    task: 'The branch needs encrypted access to a VPC over its existing internet connection. Choose between Site-to-Site VPN and Direct Connect, then explain when you would reconsider.',
    questions: [
      [
        'A branch router needs an encrypted tunnel over the internet to an AWS VPC. Which service matches?',
        [
          'Amazon Route 53',
          'AWS Client VPN',
          'Amazon CloudFront',
          'AWS Site-to-Site VPN',
        ],
        3,
        'Site-to-Site VPN connects networks through IPsec tunnels. Client VPN is designed for individual remote clients.',
      ],
      [
        'A factory wants a dedicated network connection to AWS that bypasses the public internet. What should it evaluate?',
        [
          'AWS Direct Connect',
          'Amazon S3',
          'AWS Client VPN',
          'Amazon Route 53',
        ],
        0,
        'Direct Connect provides dedicated connectivity. Encryption is a separate design decision.',
      ],
      [
        'A travelling employee needs to connect a laptop remotely to private AWS resources. Which managed service is designed for this?',
        [
          'AWS Direct Connect',
          'AWS Client VPN',
          'Amazon Route 53',
          'Amazon EBS',
        ],
        1,
        'Client VPN supports individual remote users. Site-to-Site VPN instead connects networks.',
      ],
    ],
  },
};
const deck =
  'https://d1.awsstatic.com/events/Summits/reinvent2023/TNC108_Exam-prep-AWS-Certified-Cloud-Practitioner.pdf#page=';
export function practiceDay(day?: string) {
  return day && Object.hasOwn(cases, day) ? cases[day] : undefined;
}
export function ExamSource({
  day,
  compact = false,
}: {
  day?: string;
  compact?: boolean;
}) {
  const item = practiceDay(day);
  if (!item) return null;
  return (
    <div className="exam-origin">
      <span>Aajera Space’s practice</span>
      <strong>Exam year unverified</strong>
      {!compact && (
        <details>
          <summary>Sources &amp; dates</summary>
          <p>
            AWS lists {day === '1' ? 'compute (3.3)' : 'networking (3.5)'} in
            its 2023 preparation slides. That date identifies the slides only.
            These exercises are original. The exam uses selected responses, not
            lab submissions or written assignments.
          </p>
          <a href={deck + '86'} target="_blank" rel="noreferrer">
            AWS 2023 · Domain 3 <ExternalLink size={13} />
          </a>
          {(day === '5' || day === '1') && (
            <a
              href={deck + (day === '5' ? '90' : '41')}
              target="_blank"
              rel="noreferrer"
            >
              AWS 2023 · Related practice question <ExternalLink size={13} />
            </a>
          )}
          <a
            href={'https://docs.aws.amazon.com/' + item.docs}
            target="_blank"
            rel="noreferrer"
          >
            {item.topic} guide <ExternalLink size={13} />
          </a>
        </details>
      )}
    </div>
  );
}
export function LabExtension({ day }: { day: string }) {
  const item = practiceDay(day);
  if (!item) return null;
  return (
    <div className="aws-case">
      <strong>
        <BookOpenCheck size={18} />
        AWS simulation · {item.topic}
      </strong>
      <p>{item.lab}</p>
      <small>
        Include the annotated diagram in your lab evidence. No AWS account
        required.
      </small>
    </div>
  );
}
export function ScenarioPractice({ day }: { day: string }) {
  const [index, setIndex] = useState(0);
  const [answers, choose] = useState<number[]>([]);
  const item = practiceDay(day);
  if (!item) return null;
  const [prompt, options, key, why] = item.questions[index];
  const selected = answers[index];
  const last = index === item.questions.length - 1;
  return (
    <section className="aws-case">
      <strong>
        Warm-up · {index + 1} of {item.questions.length} · Ungraded
      </strong>
      <ExamSource day={day} />
      <p>{prompt}</p>
      {options.map((option, i) => (
        <button
          key={option}
          type="button"
          className="secondary"
          disabled={selected !== undefined}
          data-state={
            selected === undefined
              ? ''
              : i === key
                ? 'correct'
                : i === selected
                  ? 'wrong'
                  : ''
          }
          onClick={() => choose([...answers, i])}
        >
          {String.fromCharCode(65 + i)}. {option}
        </button>
      ))}
      <div role="status">
        {selected !== undefined && (
          <>
            <b>{selected === key ? 'Correct' : 'Answer · ' + options[key]}</b>
            <p>{why}</p>
            {last && (
              <p>
                {answers.filter((v, i) => v === item.questions[i][2]).length} of{' '}
                {item.questions.length} correct
              </p>
            )}
            <button
              className="secondary"
              onClick={() => {
                if (last) choose([]);
                setIndex(last ? 0 : index + 1);
              }}
            >
              {last ? 'Try again' : 'Next scenario →'}
            </button>
          </>
        )}
      </div>
    </section>
  );
}

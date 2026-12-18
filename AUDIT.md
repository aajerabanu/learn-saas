# CloudPath architecture and CLF-C02 review

## Navigation after the redesign

The sidebar presents ten learner destinations. Related routes share a local navigation row, and page search includes the individual destinations. Existing course and lesson links continue to work.

| Area | Main destinations | Related pages and rationale |
| --- | --- | --- |
| Workspace | Dashboard, Certifications, Study plan, Daily lesson | The dashboard resumes the next activity. Certification choice includes career order, the CLF-C02 overview and syllabus. The study plan groups milestones, goals and dates. |
| Practice | Exam practice, Labs & projects, Progress | Short assessments, mock exams and revision form one review cycle. Labs collect task evidence, while projects track personal milestones. Analytics tracks activity and readiness explains the CLF-C02 estimate. |
| Study tools | Library, Notebook, Study assistant | The library groups AWS training, curated materials and community links. The notebook keeps notes and bookmarks together. The assistant remains directly accessible during study. |
| Account | Bell, profile and settings | Reminder details open from the bell. Onboarding is reserved for setup. |
| Administration | Overview and section picker | Curriculum, practice, library and operations editors are grouped by responsibility. Existing access checks remain in place. |

The two built-in four-stage paths are self-directed outlines. Only the seeded Cloud Practitioner course includes a lesson, lab and assessment for every study day. Empty collections remain accessible for published content and learner-created work.

## Regression checks

Run `node scripts/check-curriculum.mjs` from the project root to validate the seeded study days, lab requirements, question references and mock exam composition. This checks the bundled curriculum only. Changes in a live administrator catalog require separate review.

For a UI release, check logged-out redirects, the authenticated dashboard, the 60 lesson URLs and every administrator section at desktop and phone widths. Exercise the syllabus reader, lesson navigation, lab expansion, calendar selection, mobile menu and practice navigation. Use an isolated test profile for write operations.

## Page decisions

| Routes | Decision and purpose |
| --- | --- |
| /welcome, /login | Keep the public introduction and authenticated entry separate. |
| /register, /forgot-password, /reset-password | Keep for Supabase accounts. Local single-account mode returns to sign-in. |
| /onboarding, /settings | Keep guided first setup and later preference editing. The account menu points returning users to settings. |
| /, /dashboard, /notifications | Use one dashboard at /. The bell opens a short summary and links to the complete reminder list. |
| /career-path, /certifications, /certifications/clf-c02 | Keep career sequence, path selection and individual exam details distinct. Only CLF-C02 has a full curriculum. The recommended order is optional. |
| /certifications/clf-c02/syllabus | Keep as an objective map with official weights, linked lessons and practice evidence. |
| /goals, /calendar | Keep outcomes and scheduling separate. Goals supply dates to the calendar. |
| /roadmap, /certifications/clf-c02/plan | Share one plan component for CLF-C02. The generic route follows the selected certification. |
| /daily, /learning/clf-c02/day/1 through /60 | Share one lesson component. Daily resumes the next lesson. Numbered URLs permit direct review. |
| /assessments, /mock-exams | Keep short checks and timed simulations separate. Both use one player, grading service and review flow. |
| /labs, /projects | Keep guided practice with evidence separate from learner-owned portfolio milestones. |
| /revision, /notes | Automatic recall handles CLF mistakes. Other courses retain manual scheduling. Notes hold personal explanations and bookmarks. |
| /learning-hub, /resources, /community | Keep AWS training, administrator-curated resources and community participation distinct. The community directory links to people and groups. |
| /analytics, /certifications/clf-c02/readiness | Analytics tracks time and performance. Readiness owns the weighted model and booking criteria. Its link appears on analytics. |
| /assistant, /ai-assistant | Use one tutor at /ai-assistant. The shorter link redirects. The default tutor retrieves lesson content. |
| /admin, /admin/users, /admin/settings | Keep operational overview, role management and dashboard announcements separate. |
| /admin/career, /admin/certifications, /admin/domains, /admin/objectives | Keep sequence, exam metadata, weights and individual task statements independently editable. |
| /admin/modules, /admin/roadmaps, /admin/lessons | Modules group material, roadmap entries assign dates and lessons hold teaching content. Check the day and module together when editing. |
| /admin/questions, /admin/assessments, /admin/mock-exams, /admin/grading | Reuse bank items across tests. Keep manual grading for subjective submissions. |
| /admin/labs, /admin/projects | Keep checklists and expected outcomes separate from reusable project templates. |
| /admin/hub, /admin/resources, /admin/community | Keep the three publishing destinations aligned with the three resource views. |

## Training review

Start with Cloud Practitioner foundations. The opening networking and Linux week supports later operations work. It has no separate AWS exam weight. The 60-day schedule, lab tasks, practice thresholds and career sequence are CloudPath choices.

The four scored domains have weights of 24%, 30%, 34% and 12%. The five simulations use 12, 15, 17 and 6 scored questions plus 15 simulated unscored items. This distribution is a practice design. AWS reports a scaled score. Do not convert a raw percentage to a scaled score. [AWS exam guide](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/cloud-practitioner-02.html)

Core labs include responsibility mapping (15), policy simulation (16), audit history (22), EC2 (26), Lambda (28), VPC routing (30–32), S3 (35), database failover (38), SQS (43), cost estimation (48) and budget response (49). Use the expected result to compare your reasoning. Use an authorized disposable sandbox for provisioning. Resource charges can apply. Remove lab resources and check billing. [AWS Free Tier](https://aws.amazon.com/free/)

The practice bank reuses daily items in larger tests. Familiarity can inflate repeat scores. The scenarios and checklists are original training exercises. Lab completion is self-reported. The application does not inspect a live AWS account. Review service names, support entitlements and pricing before each release. [In-scope services](https://docs.aws.amazon.com/aws-certification/latest/cloud-practitioner-02/clf-02-in-scope-services.html) · [Support plans](https://aws.amazon.com/premiumsupport/plans/)

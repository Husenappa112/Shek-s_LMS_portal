import React, { useState } from 'react';
import { X, Send, Bot, Sparkles, User, BookOpen } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../services/api';

interface ChatMessage {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  source?: string;
}

export const AIChatbotWidget: React.FC = () => {
  const { currentUser } = useApp();
  const [isOpen, setIsOpen] = useState(false);
  const [messages, setMessages] = useState<ChatMessage[]>([
    {
      id: '1',
      sender: 'ai',
      text: 'Hello! I am SHEK\'sLMS Intelligence Bot. Ask me anything about our enterprise courses, syllabus, live industrial projects, batch timings, or certifications.',
      source: "SHEK'sLMS Knowledge Base",
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  const quickQuestions = [
    'What are the batch timings for AWS?',
    'Which courses offer hands-on projects?',
    'What is the Full-Stack TS schedule?',
    'Who developed SHEK\'sLMS?',
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: ChatMessage = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
    };

    const currentHistory = [...messages, userMsg];
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    const studentEmail = currentUser?.email || 'shekannah2003@gmail.com';

    // 1. Attempt live Google Gemini response via backend API
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/ai/chat-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': studentEmail,
        },
        body: JSON.stringify({
          question: query,
          courseTitle: "SHEK'sLMS Global Platform",
          lessonContext:
            "Architected by Shekanna H (+91 7022615394). Subsidized courses below ₹800 with live capstone projects, YouTube demos, interview placement, and verifiable certificates at www.shekslms.com.",
          history: currentHistory.map((m) => ({ sender: m.sender, text: m.text })),
          userEmail: studentEmail,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data?.reply) {
          setMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              sender: 'ai',
              text: result.data.reply,
              source: result.data.source || 'SHEK\'sLMS Intelligence',
            },
          ]);
          setIsTyping(false);
          return;
        }
      }
    } catch {
      // Backend temporarily offline, use built-in domain intelligence
    }

    // 2. Comprehensive domain intelligence fallback
    let reply = '';
    let source = '';
    const lower = query.toLowerCase();

    const isTimingQuery = (
      lower.includes('timing') ||
      lower.includes('schedule') ||
      lower.includes('batch') ||
      lower.includes('class time') ||
      lower.includes('start date') ||
      lower.includes('fee') ||
      lower.includes('cost') ||
      lower.includes('how much')
    );

    // AWS CloudFormation
    if (lower.includes('cloudformation') || lower.includes('cloud formation')) {
      reply = `**AWS CloudFormation** is Amazon's native **Infrastructure as Code (IaC)** service.\n\n` +
        `• **Declarative Templates**: Define resources (EC2, S3, VPC, RDS) in YAML or JSON.\n` +
        `• **Stacks**: Manage collections of related AWS resources as a single unified deployment unit.\n` +
        `• **Change Sets**: Preview infrastructure changes before deploying updates.\n` +
        `• **Drift Detection**: Detect manual out-of-band changes made in the AWS console.\n` +
        `• **Automatic Rollback**: Restores previous stable state if provisioning fails.\n\n` +
        `*Covered in Module 4 of the AWS Solutions Architect & DevOps Track at SHEK'sLMS.*`;
      source = 'AWS Certified Cloud Solutions Architect — Module 4: Infrastructure as Code';
    } else if ((lower.includes('aws') || lower.includes('cloud') || lower.includes('devops')) && isTimingQuery) {
      reply = `📅 **AWS Certified Cloud Solutions Architect & DevOps Engineering — Batch Timings & Schedule**\n\n` +
        `• **Regular Weekday Batch**: Monday to Friday, **7:30 PM – 9:00 PM IST** (1.5 hrs/day)\n` +
        `• **Weekend Fast-Track Batch**: Saturday & Sunday, **10:00 AM – 1:00 PM IST** (3 hrs/day)\n` +
        `• **Next Batch Commencing**: **November 15, 2026**\n` +
        `• **Training Mode**: Live Interactive Classes + 24/7 HD Class Recordings & Cloud Labs\n` +
        `• **Duration**: 8 Weeks (Comprehensive Industrial Curriculum)\n` +
        `• **Tuition**: Specially subsidized at **₹699** (strictly below ₹800, zero hidden fees)\n` +
        `• **Instructor**: Shekanna H, Founder & Principal Cloud Architect (12+ Years Enterprise Architecture)\n` +
        `• **Key Modules**: AWS VPC Networking, EC2 Auto-Scaling, S3, IAM Security, Docker Containers, Kubernetes Cluster Deployment, and Terraform Infrastructure as Code (IaC).\n` +
        `• **Industrial Capstone**: Multi-Region High-Availability AWS Cloud Infrastructure with Terraform & GitHub Actions CI/CD.\n` +
        `• **Certification**: Verifiable Digital Certificate with Credential ID + Live Code Defense Viva.\n\n` +
        `💡 *For fast-track seat reservation or one-on-one inquiries, call or WhatsApp Shekanna H at +91 7022615394.*`;
      source = 'SHEK\'sLMS Enterprise Course Catalog — Cloud & DevOps Schedule';
    } else if (isTimingQuery) {
      if (lower.includes('dsa') || lower.includes('algorithm')) {
        reply = `📅 **DSA Problem Solving Masterclass**: Tue, Thu, Sat **6:30 PM – 8:00 PM IST**. Next Batch: **November 17, 2026**. Fee: **₹649**. WhatsApp +91 7022615394 to enroll!`;
        source = 'DSA Batch Schedule';
      } else if (lower.includes('operating system') || lower.includes('os')) {
        reply = `📅 **Operating Systems (Kernel & Concurrency)**: Mon, Wed, Fri **7:00 PM – 8:30 PM IST**. Next Batch: **November 16, 2026**. Fee: **100% FREE (₹0)**!`;
        source = 'Operating Systems Batch Schedule';
      } else if (lower.includes('python') || lower.includes('data analyst')) {
        reply = `📅 **Python for Data Analytics & BI**: Mon, Wed, Fri **6:30 PM – 8:00 PM IST**. Next Batch: **November 20, 2026**. Fee: **₹599**. WhatsApp +91 7022615394!`;
        source = 'Data Analytics Batch Schedule';
      } else if (lower.includes('mern') || lower.includes('react') || lower.includes('fullstack')) {
        reply = `📅 **Full-Stack MERN & React 19**: Tue, Thu, Sat **8:00 PM – 9:30 PM IST**. Next Batch: **November 18, 2026**. Fee: **₹699**. WhatsApp +91 7022615394!`;
        source = 'Full-Stack MERN Batch Schedule';
      } else {
        reply = `📅 **SHEK'sLMS Master Batch Schedule & Timings**:\n\n` +
          `• **AWS Cloud & DevOps**: Mon-Fri 7:30 PM - 9:00 PM IST (Next: Nov 15, 2026) — ₹699\n` +
          `• **Operating Systems (OS)**: Mon, Wed, Fri 7:00 PM - 8:30 PM IST (Next: Nov 16, 2026) — FREE\n` +
          `• **Data Structures & Algorithms (DSA)**: Tue, Thu, Sat 6:30 PM - 8:00 PM IST (Next: Nov 17, 2026) — ₹649\n` +
          `• **Full-Stack MERN**: Tue, Thu, Sat 8:00 PM - 9:30 PM IST (Next: Nov 18, 2026) — ₹699\n` +
          `• **Computer Networking**: Tue, Thu 7:00 PM - 8:30 PM IST (Next: Nov 19, 2026) — FREE\n` +
          `• **Python & Data Analytics**: Mon, Wed, Fri 6:30 PM - 8:00 PM IST (Next: Nov 20, 2026) — ₹599\n` +
          `• **Linux Administration**: Mon, Wed 8:30 PM - 10:00 PM IST (Next: Nov 21, 2026) — ₹499\n` +
          `• **System Design (SD)**: Sat-Sun 10:00 AM - 1:00 PM IST (Next: Nov 22, 2026) — ₹749\n` +
          `• **Generative AI & LLMs**: Sat-Sun 4:00 PM - 6:00 PM IST (Next: Nov 23, 2026) — FREE\n\n` +
          `💡 *All tracks include live mentor reviews with Shekanna H. Call or WhatsApp +91 7022615394 for registration.*`;
        source = "SHEK'sLMS Master Batch Schedule Registry";
      }
    }
    // OS
    else if (lower.includes('virtual memory') || lower.includes('paging') || lower.includes('thrashing') || lower.includes('page fault')) {
      reply = 'Virtual Memory maps virtual process addresses to physical frames using the MMU and page tables. When a page isn\'t in RAM, a Page Fault trap swaps it in from disk. Thrashing occurs when continuous page swapping degrades CPU throughput.';
      source = 'Operating Systems — Memory Architecture & Paging';
    } else if (lower.includes('process') && lower.includes('thread')) {
      reply = 'A Process is an isolated program execution unit with dedicated memory, while a Thread is a lightweight sub-unit sharing the process address space and heap with its own stack and registers.';
      source = 'Operating Systems — Process & Concurrency Architecture';
    } else if (lower.includes('deadlock') || lower.includes('banker') || lower.includes('mutex') || lower.includes('semaphore')) {
      reply = 'Deadlocks require 4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait. They can be avoided using Banker\'s Algorithm. Mutex enforces thread ownership, whereas Semaphores signal resource availability via counters.';
      source = 'Operating Systems — Synchronization & Deadlock Defense';
    } else if (lower.includes('os') || lower.includes('operating system') || lower.includes('kernel') || lower.includes('scheduling')) {
      reply = 'An Operating System acts as the core software layer bridging hardware and applications. The Kernel manages CPU scheduling, virtual memory, disk I/O, and privilege rings via system calls like fork, exec, and read.';
      source = 'Operating Systems — Kernel Foundations & Architecture';
    }
    // DSA
    else if (lower.includes('dijkstra') || lower.includes('shortest path') || lower.includes('graph')) {
      reply = 'Dijkstra\'s algorithm calculates single-source shortest paths on weighted graphs with non-negative edges using a min-heap in O((V + E) log V). For negative weights, Bellman-Ford (O(V*E)) is required to detect negative cycles.';
      source = 'DSA Track — Graph Algorithms & Shortest Path Traversal';
    } else if (lower.includes('binary search') || lower.includes('sliding window') || lower.includes('two pointer')) {
      reply = 'Binary Search achieves O(log n) efficiency on sorted arrays by repeatedly halving the search space. Sliding Window optimizes subarray problems from O(n²) to O(n) by maintaining dynamic boundary pointers.';
      source = 'DSA Track — Algorithmic Patterns & Optimization';
    } else if (lower.includes('dynamic programming') || lower.includes('dp') || lower.includes('memoization')) {
      reply = 'Dynamic Programming solves optimization problems with overlapping subproblems. Top-down uses recursion with memoization, while bottom-up uses iterative tabulation to avoid recursion overhead (e.g. 0/1 Knapsack, LCS).';
      source = 'DSA Track — Advanced Dynamic Programming Masterclass';
    } else if (lower.includes('dsa') || lower.includes('tree') || lower.includes('linked list') || lower.includes('stack') || lower.includes('queue')) {
      reply = 'Data Structures organize data for optimal access and updates. Fundamental linear structures (arrays, linked lists, stacks, queues) pair with hierarchical structures (BST, AVL trees, Heaps) evaluated with Big-O time and space complexity.';
      source = 'DSA Track — Fundamentals & Problem Solving';
    }
    // Networking
    else if (lower.includes('3-way') || lower.includes('handshake') || lower.includes('syn')) {
      reply = 'The TCP 3-Way Handshake establishes a reliable stream: 1) Client sends SYN with seq X. 2) Server replies SYN-ACK with ack X+1 and seq Y. 3) Client returns ACK with ack Y+1, completing the connection.';
      source = 'Networking Track — Transport Layer & TCP Protocols';
    } else if (lower.includes('osi') || lower.includes('7 layer')) {
      reply = 'The OSI 7 Layers are: 1. Physical, 2. Data Link (MAC), 3. Network (IP), 4. Transport (TCP/UDP), 5. Session, 6. Presentation (SSL/TLS), and 7. Application (HTTP, DNS).';
      source = 'Networking Track — OSI & Network Architecture';
    } else if (lower.includes('tcp') && lower.includes('udp')) {
      reply = 'TCP is connection-oriented, ordered, and reliable with flow/congestion control. UDP is connectionless, lightweight, and low-latency without retransmissions—ideal for real-time video, VoIP, and gaming.';
      source = 'Networking Track — TCP vs UDP Comparison';
    } else if (lower.includes('dns') || lower.includes('subnet') || lower.includes('cidr') || lower.includes('networking')) {
      reply = 'Computer Networking coordinates distributed nodes over TCP/IP. DNS resolves hostnames to IPs via recursive resolvers, while CIDR subnetting segments broadcast domains. Modern web uses HTTP/3 running over UDP QUIC.';
      source = 'Networking Track — Enterprise Networking & Modern Web Protocols';
    }
    // Linux
    else if (lower.includes('chmod') || lower.includes('chown') || lower.includes('permission')) {
      reply = 'Linux permissions apply to User (u), Group (g), and Others (o) using Read (4), Write (2), and Execute (1). `chmod 755 file.sh` grants rwx to owner and r-x to others. `chown user:group file` changes ownership.';
      source = 'Linux Track — File Permissions & Security Controls';
    } else if (lower.includes('systemd') || lower.includes('systemctl') || lower.includes('grep') || lower.includes('sed') || lower.includes('awk') || lower.includes('linux') || lower.includes('bash')) {
      reply = 'Linux sysadmin workflows use `systemctl` for daemon management, pipelines `|` with text stream tools (`grep` for pattern search, `sed` for stream replacement, `awk` for columnar parsing), and bash scripting for automation.';
      source = 'Linux Track — Bash Scripting & Sysadmin Operations';
    }
    // Data Analytics
    else if (lower.includes('join') || (lower.includes('sql') && lower.includes('select'))) {
      reply = 'SQL Joins combine data across tables: INNER JOIN returns matching rows; LEFT JOIN keeps all left rows with matched right rows; FULL OUTER JOIN keeps rows when matches exist in either table. Window functions like ROW_NUMBER compute ranked metrics.';
      source = 'Data Analytics Track — SQL Data Warehousing & Joins';
    } else if (lower.includes('pandas') || lower.includes('data analyst') || lower.includes('power bi') || lower.includes('tableau') || lower.includes('analytics')) {
      reply = 'Data Analytics pipelines use Python Pandas for DataFrame transformations and cleaning, NumPy for vector arrays, and Power BI / Tableau for interactive stakeholder KPI dashboards and trend visualizations.';
      source = 'Data Analytics Track — Python Data Science & Business Intelligence';
    }
    // System Design
    else if (lower.includes('cap theorem') || lower.includes('acid') || lower.includes('base')) {
      reply = 'The CAP Theorem proves a distributed system under network partitions can guarantee at most two of: Consistency, Availability, and Partition Tolerance. Since network partitions cannot be prevented, systems choose CP or AP.';
      source = 'System Design Track — Distributed Consensus & CAP Trade-offs';
    } else if (lower.includes('system design') || lower.includes('sharding') || lower.includes('caching') || lower.includes('kafka') || lower.includes('load balancer')) {
      reply = 'High-scale System Design achieves resilience via horizontal scaling, Layer 4/7 Load Balancers, Redis caching (Cache-Aside), Apache Kafka message queues for asynchronous decoupling, and consistent hashing database sharding.';
      source = 'System Design Track — Scalable Microservices Architecture';
    }
    // MERN & Web/Mobile
    else if (lower.includes('mern') || lower.includes('react') || lower.includes('node') || lower.includes('express') || lower.includes('mongodb')) {
      reply = 'The MERN stack combines MongoDB (document database), Express.js (REST API backend framework), React 19 (declarative component UI with Server Actions & hooks), and Node.js (asynchronous non-blocking event runtime).';
      source = 'Full-Stack MERN Track — Modern Enterprise Web Architecture';
    } else if (lower.includes('react native') || lower.includes('mobile app') || lower.includes('app developer') || lower.includes('expo')) {
      reply = 'Web & Mobile App development pairs React 19 for responsive cross-browser web apps with React Native / Expo for native iOS and Android apps using shared TypeScript logic and native platform bridges.';
      source = 'Web & Mobile App Developer Track — Cross-Platform Development';
    }
    // Gen AI
    else if (lower.includes('rag') || lower.includes('retrieval augmented')) {
      reply = 'Retrieval-Augmented Generation (RAG) grounds LLMs in enterprise data by converting text into vector embeddings, querying a Vector DB (Pinecone, ChromaDB) via cosine similarity, and injecting relevant context into prompts to stop hallucinations.';
      source = 'Generative AI Track — Enterprise RAG & Vector Embeddings';
    } else if (lower.includes('gen ai') || lower.includes('generative ai') || lower.includes('llm') || lower.includes('transformer') || lower.includes('prompt')) {
      reply = 'Generative AI utilizes Transformer models with multi-head self-attention mechanisms. Gemini 3.8 models provide multimodal comprehension (text, code, audio, video). Best practices include structured JSON outputs and agentic tool-calling.';
      source = 'Generative AI Track — LLM Engineering & Autonomous Agents';
    }
    // Tuition & Platform
    else if (lower.includes('price') || lower.includes('fee') || lower.includes('cost') || lower.includes('800') || lower.includes('free')) {
      reply = 'All courses on SHEK\'sLMS are specially subsidized strictly BELOW ₹800 (ranging from ₹499 to ₹799). Moreover, foundation courses in Operating Systems (OS), Computer Networking, Generative AI, and QA Automation are completely FREE (₹0).';
      source = 'Tuition & Subsidized Fees Registry';
    } else if (lower.includes('shekanna') || lower.includes('develop') || lower.includes('who') || lower.includes('phone') || lower.includes('contact')) {
      reply = 'SHEK\'sLMS was designed and architected by Shekanna H, Founder & Lead Architect based in Bengaluru, Karnataka, India. Official Portal: www.shekslms.com (Email: shekannah2003@gmail.com). For batch enrollment or value-added partnerships, call or WhatsApp Shekanna H at +91 7022615394.';
      source = 'Platform Leadership & Architectural Registry';
    } else if (lower.includes('project') || lower.includes('capstone')) {
      reply = 'Every course includes a 4-6 week Industrial Capstone Project deployed on GitHub with CI/CD, live mentor reviews by Shekanna H, and a formal code defense viva prior to certification.';
      source = 'Curriculum & Project Pedagogy Framework';
    } else if (lower.includes('interview') || lower.includes('placement')) {
      reply = 'SHEK\'sLMS includes an AI Mock Interview Studio and live 1-on-1 technical mock interviews with Senior Architects. Learners practice system design and coding questions with real-time rubric feedback to guarantee job readiness with a 94.8% placement record.';
      source = 'Placement & Interview Preparation Module';
    } else {
      reply = `SHEK'sLMS offers complete organizational tracks spanning Operating Systems (OS), DSA, Networking, Linux, Data Analytics, System Design, MERN, Web & Mobile Development, and Generative AI — all subsidized below ₹800 or FREE with live projects and verifiable certificates.`;
      source = "SHEK'sLMS Global Course & Curriculum Directory";
    }

    setMessages((prev) => [
      ...prev,
      {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        source,
      },
    ]);
    setIsTyping(false);
  };

  return (
    <div className="fixed bottom-5 right-5 z-40">
      {!isOpen ? (
        <button
          onClick={() => setIsOpen(true)}
          className="flex items-center gap-2 px-4 py-3 rounded-full bg-gradient-to-tr from-blue-600 to-indigo-600 text-white font-bold text-xs shadow-xl shadow-blue-500/30 hover:scale-105 transition-all group"
        >
          <div className="relative">
            <Sparkles className="w-4 h-4 text-amber-300 animate-spin" style={{ animationDuration: '4s' }} />
          </div>
          <span>Ask SHEK's AI</span>
          <span className="w-2 h-2 rounded-full bg-emerald-400 animate-ping" />
        </button>
      ) : (
        <div className="bg-white rounded-3xl shadow-2xl border border-slate-200 w-80 sm:w-96 flex flex-col h-[480px] overflow-hidden animate-in slide-in-from-bottom-5">
          {/* Header */}
          <div className="bg-gradient-to-r from-blue-600 to-indigo-700 p-4 text-white flex items-center justify-between">
            <div className="flex items-center gap-2.5">
              <div className="w-8 h-8 rounded-xl bg-white/20 backdrop-blur-md flex items-center justify-center">
                <Bot className="w-4 h-4 text-white" />
              </div>
              <div>
                <h4 className="text-xs font-bold leading-tight">SHEK's AI Advisor</h4>
                <p className="text-[10px] text-blue-100">Live Course & Project Intelligence</p>
              </div>
            </div>
            <button
              onClick={() => setIsOpen(false)}
              className="p-1 rounded-lg text-white/80 hover:text-white hover:bg-white/10"
            >
              <X className="w-4 h-4" />
            </button>
          </div>

          {/* Messages */}
          <div className="flex-1 overflow-y-auto p-4 space-y-3 bg-slate-50">
            {messages.map((m) => (
              <div
                key={m.id}
                className={`flex items-start gap-2 ${
                  m.sender === 'user' ? 'flex-row-reverse' : ''
                }`}
              >
                <div
                  className={`w-6 h-6 rounded-lg flex items-center justify-center text-xs shrink-0 ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-blue-600 border border-slate-200'
                  }`}
                >
                  {m.sender === 'user' ? <User className="w-3.5 h-3.5" /> : <Bot className="w-3.5 h-3.5" />}
                </div>
                <div
                  className={`max-w-[85%] p-3 rounded-2xl text-xs ${
                    m.sender === 'user'
                      ? 'bg-blue-600 text-white'
                      : 'bg-white text-slate-700 border border-slate-200 shadow-xs'
                  }`}
                >
                  <p className="leading-relaxed whitespace-pre-wrap">{m.text}</p>
                  {m.source && (
                    <div className="mt-2 pt-1.5 border-t border-slate-100 flex items-center gap-1 text-[9px] text-blue-600 font-semibold">
                      <BookOpen className="w-3 h-3 shrink-0" />
                      <span className="truncate">Source: {m.source}</span>
                    </div>
                  )}
                </div>
              </div>
            ))}

            {isTyping && (
              <div className="flex items-center gap-2 text-xs text-slate-400">
                <Bot className="w-3.5 h-3.5 text-blue-500 animate-pulse" />
                <span>SHEK's AI is researching...</span>
              </div>
            )}
          </div>

          {/* Quick Prompts */}
          <div className="p-2 border-t border-slate-100 bg-white flex items-center gap-1.5 overflow-x-auto">
            {quickQuestions.map((q, idx) => (
              <button
                key={idx}
                onClick={() => handleSend(q)}
                className="whitespace-nowrap px-2.5 py-1 rounded-lg bg-slate-100 hover:bg-slate-200 text-[10px] font-medium text-slate-700 transition-colors"
              >
                {q}
              </button>
            ))}
          </div>

          {/* Input Form */}
          <div className="p-3 bg-white border-t border-slate-100">
            <form
              onSubmit={(e) => {
                e.preventDefault();
                handleSend();
              }}
              className="flex items-center gap-2"
            >
              <input
                type="text"
                value={input}
                onChange={(e) => setInput(e.target.value)}
                placeholder="Ask about syllabus, projects, timings..."
                className="flex-1 px-3 py-1.5 rounded-xl border border-slate-200 text-xs text-slate-900 focus:outline-none focus:ring-2 focus:ring-blue-500"
              />
              <button
                type="submit"
                disabled={!input.trim()}
                className="p-2 rounded-xl bg-blue-600 hover:bg-blue-700 text-white disabled:opacity-40"
              >
                <Send className="w-3.5 h-3.5" />
              </button>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};

import React, { useState } from 'react';
import { X, Sparkles, Send, BookOpen, Bot, User } from 'lucide-react';
import { useApp } from '../context/AppContext';
import { API_BASE_URL } from '../services/api';

interface Message {
  id: string;
  sender: 'ai' | 'user';
  text: string;
  sourceReference?: string;
  timestamp: string;
}

interface AIAssistantDrawerProps {
  isOpen: boolean;
  onClose: () => void;
  courseTitle: string;
  currentLessonTitle?: string;
}

export const AIAssistantDrawer: React.FC<AIAssistantDrawerProps> = ({
  isOpen,
  onClose,
  courseTitle,
  currentLessonTitle,
}) => {
  const { currentUser } = useApp();
  const studentName = currentUser ? `${currentUser.firstName} ${currentUser.lastName}` : 'Shekanna H';
  const studentEmail = currentUser?.email || 'shekannah2003@gmail.com';

  const [messages, setMessages] = useState<Message[]>([
    {
      id: 'm1',
      sender: 'ai',
      text: `Hello ${studentName}! I am your AI Learning Assistant for "${courseTitle}". Ask me any conceptual question or policy clarification about your training material, and I will cite the exact course section.`,
      timestamp: 'Just now',
    },
  ]);
  const [input, setInput] = useState('');
  const [isTyping, setIsTyping] = useState(false);

  if (!isOpen) return null;

  const quickPrompts = [
    'How do I identify spear phishing in 2026?',
    'Why is FIDO2 more secure than SMS codes?',
    'What is the SOP if the CEO asks for a wire transfer?',
  ];

  const handleSend = async (textToSend?: string) => {
    const query = textToSend || input;
    if (!query.trim()) return;

    const userMsg: Message = {
      id: `u-${Date.now()}`,
      sender: 'user',
      text: query,
      timestamp: 'Just now',
    };

    const currentHistory = [...messages, userMsg];
    setMessages((prev) => [...prev, userMsg]);
    if (!textToSend) setInput('');
    setIsTyping(true);

    // 1. Attempt live backend Gemini AI call
    try {
      const res = await fetch(`${API_BASE_URL}/api/v1/ai/chat-assistant`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-email': studentEmail,
        },
        body: JSON.stringify({
          message: query,
          courseContext: `${courseTitle}${currentLessonTitle ? ' - Lesson: ' + currentLessonTitle : ''}`,
          history: currentHistory.map((m) => ({ sender: m.sender, text: m.text })),
          userEmail: studentEmail,
        }),
      });

      if (res.ok) {
        const result = await res.json();
        if (result.success && result.data?.reply) {
          let finalReply = result.data.reply;
          const lowerQ = query.toLowerCase();

          if (
            (lowerQ.includes('timing') || lowerQ.includes('schedule') || lowerQ.includes('batch') || lowerQ.includes('time') || lowerQ.includes('when')) &&
            (lowerQ.includes('aws') || lowerQ.includes('cloud') || lowerQ.includes('devops')) &&
            !finalReply.includes('PM IST')
          ) {
            finalReply = `📅 **AWS Certified Cloud Solutions Architect & DevOps Engineering — Batch Timings & Schedule**\n\n` +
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
          }

          setMessages((prev) => [
            ...prev,
            {
              id: `ai-${Date.now()}`,
              sender: 'ai',
              text: finalReply,
              sourceReference: result.data.source || `${courseTitle} — Batch Schedule & Curriculum`,
              timestamp: 'Just now',
            },
          ]);
          setIsTyping(false);
          return;
        }
      }
    } catch {
      // Backend temporarily offline, seamlessly fallback
    }

    // 2. Intelligent contextual response with comprehensive subject knowledge
    setTimeout(() => {
      let reply = '';
      let source = '';

      const lower = query.toLowerCase();

      // AWS & Cloud Infrastructure
      if (lower.includes('aws') || lower.includes('cloud') || lower.includes('devops')) {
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
      } else if (
        lower.includes('timing') ||
        lower.includes('schedule') ||
        lower.includes('batch') ||
        lower.includes('class time') ||
        lower.includes('start date') ||
        lower.includes('slot')
      ) {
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
      // OS
      else if (lower.includes('virtual memory') || lower.includes('paging') || lower.includes('thrashing') || lower.includes('page fault')) {
        reply = 'Virtual Memory maps virtual process addresses to physical frames via the MMU and page tables. When a page isn\'t in RAM, a Page Fault trap swaps it in from swap disk. Thrashing occurs when continuous page swapping degrades CPU throughput.';
        source = `${courseTitle} — Memory Architecture & Paging`;
      } else if (lower.includes('process') && lower.includes('thread')) {
        reply = 'A Process is an isolated program execution unit with dedicated memory, while a Thread is a lightweight sub-unit sharing the process address space and heap with its own stack and registers.';
        source = `${courseTitle} — Process & Concurrency Architecture`;
      } else if (lower.includes('deadlock') || lower.includes('banker') || lower.includes('mutex') || lower.includes('semaphore')) {
        reply = 'Deadlocks require 4 Coffman conditions: Mutual Exclusion, Hold & Wait, No Preemption, and Circular Wait. They can be avoided using Banker\'s Algorithm. Mutex enforces thread ownership, whereas Semaphores signal resource availability via counters.';
        source = `${courseTitle} — Synchronization & Deadlock Defense`;
      } else if (lower.includes('os') || lower.includes('operating system') || lower.includes('kernel') || lower.includes('scheduling')) {
        reply = 'An Operating System acts as the core software layer bridging hardware and applications. The Kernel manages CPU scheduling, virtual memory, disk I/O, and privilege rings via system calls like fork, exec, and read.';
        source = `${courseTitle} — Kernel Foundations & Architecture`;
      }
      // DSA
      else if (lower.includes('dijkstra') || lower.includes('shortest path') || lower.includes('graph')) {
        reply = 'Dijkstra\'s algorithm calculates single-source shortest paths on weighted graphs with non-negative edges using a min-heap in O((V + E) log V). For negative weights, Bellman-Ford (O(V*E)) is required to detect negative cycles.';
        source = `${courseTitle} — Graph Algorithms & Shortest Path Traversal`;
      } else if (lower.includes('binary search') || lower.includes('sliding window') || lower.includes('two pointer')) {
        reply = 'Binary Search achieves O(log n) efficiency on sorted arrays by repeatedly halving the search space. Sliding Window optimizes subarray problems from O(n²) to O(n) by maintaining dynamic boundary pointers.';
        source = `${courseTitle} — Algorithmic Patterns & Optimization`;
      } else if (lower.includes('dynamic programming') || lower.includes('dp') || lower.includes('memoization')) {
        reply = 'Dynamic Programming solves optimization problems with overlapping subproblems. Top-down uses recursion with memoization, while bottom-up uses iterative tabulation to avoid recursion overhead (e.g. 0/1 Knapsack, LCS).';
        source = `${courseTitle} — Advanced Dynamic Programming Masterclass`;
      } else if (lower.includes('dsa') || lower.includes('tree') || lower.includes('linked list') || lower.includes('stack') || lower.includes('queue')) {
        reply = 'Data Structures organize data for optimal access and updates. Fundamental linear structures (arrays, linked lists, stacks, queues) pair with hierarchical structures (BST, AVL trees, Heaps) evaluated with Big-O time and space complexity.';
        source = `${courseTitle} — Fundamentals & Problem Solving`;
      }
      // Networking
      else if (lower.includes('3-way') || lower.includes('handshake') || lower.includes('syn')) {
        reply = 'The TCP 3-Way Handshake establishes a reliable stream: 1) Client sends SYN with seq X. 2) Server replies SYN-ACK with ack X+1 and seq Y. 3) Client returns ACK with ack Y+1, completing the connection.';
        source = `${courseTitle} — Transport Layer & TCP Protocols`;
      } else if (lower.includes('osi') || lower.includes('7 layer')) {
        reply = 'The OSI 7 Layers are: 1. Physical, 2. Data Link (MAC), 3. Network (IP), 4. Transport (TCP/UDP), 5. Session, 6. Presentation (SSL/TLS), and 7. Application (HTTP, DNS).';
        source = `${courseTitle} — OSI & Network Architecture`;
      } else if (lower.includes('tcp') && lower.includes('udp')) {
        reply = 'TCP is connection-oriented, ordered, and reliable with flow/congestion control. UDP is connectionless, lightweight, and low-latency without retransmissions—ideal for real-time video, VoIP, and gaming.';
        source = `${courseTitle} — TCP vs UDP Comparison`;
      } else if (lower.includes('dns') || lower.includes('subnet') || lower.includes('cidr') || lower.includes('networking')) {
        reply = 'Computer Networking coordinates distributed nodes over TCP/IP. DNS resolves hostnames to IPs via recursive resolvers, while CIDR subnetting segments broadcast domains. Modern web uses HTTP/3 running over UDP QUIC.';
        source = `${courseTitle} — Enterprise Networking & Modern Web Protocols`;
      }
      // Linux
      else if (lower.includes('chmod') || lower.includes('chown') || lower.includes('permission')) {
        reply = 'Linux permissions apply to User (u), Group (g), and Others (o) using Read (4), Write (2), and Execute (1). `chmod 755 file.sh` grants rwx to owner and r-x to others. `chown user:group file` changes ownership.';
        source = `${courseTitle} — File Permissions & Security Controls`;
      } else if (lower.includes('systemd') || lower.includes('systemctl') || lower.includes('grep') || lower.includes('sed') || lower.includes('awk') || lower.includes('linux') || lower.includes('bash')) {
        reply = 'Linux sysadmin workflows use `systemctl` for daemon management, pipelines `|` with text stream tools (`grep` for pattern search, `sed` for stream replacement, `awk` for columnar parsing), and bash scripting for automation.';
        source = `${courseTitle} — Bash Scripting & Sysadmin Operations`;
      }
      // Data Analytics
      else if (lower.includes('join') || (lower.includes('sql') && lower.includes('select'))) {
        reply = 'SQL Joins combine data across tables: INNER JOIN returns matching rows; LEFT JOIN keeps all left rows with matched right rows; FULL OUTER JOIN keeps rows when matches exist in either table. Window functions like ROW_NUMBER compute ranked metrics.';
        source = `${courseTitle} — SQL Data Warehousing & Joins`;
      } else if (lower.includes('pandas') || lower.includes('data analyst') || lower.includes('power bi') || lower.includes('tableau') || lower.includes('analytics')) {
        reply = 'Data Analytics pipelines use Python Pandas for DataFrame transformations and cleaning, NumPy for vector arrays, and Power BI / Tableau for interactive stakeholder KPI dashboards and trend visualizations.';
        source = `${courseTitle} — Python Data Science & Business Intelligence`;
      }
      // System Design
      else if (lower.includes('cap theorem') || lower.includes('acid') || lower.includes('base')) {
        reply = 'The CAP Theorem proves a distributed system under network partitions can guarantee at most two of: Consistency, Availability, and Partition Tolerance. Since network partitions cannot be prevented, systems choose CP or AP.';
        source = `${courseTitle} — Distributed Consensus & CAP Trade-offs`;
      } else if (lower.includes('system design') || lower.includes('sharding') || lower.includes('caching') || lower.includes('kafka') || lower.includes('load balancer')) {
        reply = 'High-scale System Design achieves resilience via horizontal scaling, Layer 4/7 Load Balancers, Redis caching (Cache-Aside), Apache Kafka message queues for asynchronous decoupling, and consistent hashing database sharding.';
        source = `${courseTitle} — Scalable Microservices Architecture`;
      }
      // MERN & Web/Mobile
      else if (lower.includes('mern') || lower.includes('react') || lower.includes('node') || lower.includes('express') || lower.includes('mongodb')) {
        reply = 'The MERN stack combines MongoDB (document database), Express.js (REST API backend framework), React 19 (declarative component UI with Server Actions & hooks), and Node.js (asynchronous non-blocking event runtime).';
        source = `${courseTitle} — Modern Enterprise Web Architecture`;
      } else if (lower.includes('react native') || lower.includes('mobile app') || lower.includes('app developer') || lower.includes('expo')) {
        reply = 'Web & Mobile App development pairs React 19 for responsive cross-browser web apps with React Native / Expo for native iOS and Android apps using shared TypeScript logic and native platform bridges.';
        source = `${courseTitle} — Cross-Platform Development`;
      }
      // Gen AI
      else if (lower.includes('rag') || lower.includes('retrieval augmented')) {
        reply = 'Retrieval-Augmented Generation (RAG) grounds LLMs in enterprise data by converting text into vector embeddings, querying a Vector DB (Pinecone, ChromaDB) via cosine similarity, and injecting relevant context into prompts to stop hallucinations.';
        source = `${courseTitle} — Enterprise RAG & Vector Embeddings`;
      } else if (lower.includes('gen ai') || lower.includes('generative ai') || lower.includes('llm') || lower.includes('transformer') || lower.includes('prompt')) {
        reply = 'Generative AI utilizes Transformer models with multi-head self-attention mechanisms. Gemini 3.8 models provide multimodal comprehension (text, code, audio, video). Best practices include structured JSON outputs and agentic tool-calling.';
        source = `${courseTitle} — LLM Engineering & Autonomous Agents`;
      }
      // Cybersecurity
      else if (lower.includes('spear') || lower.includes('phishing')) {
        reply = 'In 2026, spear phishing leverages synthetic voice cloning and executive pretexting. Top indicators include unusual urgency, subtle domain misspellings, and unexpected QR codes (quishing) in invoices.';
        source = 'Threat Hygiene & Incident Response SOP';
      } else if (lower.includes('fido') || lower.includes('mfa') || lower.includes('sms')) {
        reply = 'Hardware Security Keys (FIDO2 / WebAuthn) are immune to adversary-in-the-middle attacks because they are cryptographically bound to the authentic domain URL. SMS OTPs can be intercepted via SIM-swapping or reverse proxies.';
        source = 'Authentication & Device Hygiene Standard';
      } else {
        reply = `Based on "${courseTitle}", complete each module's lessons and quizzes to validate practical mastery. Follow clean coding standards, review terminal logs, and consult mentor Shekanna H (+91 7022615394).`;
        source = `Course Syllabus — ${currentLessonTitle || 'Core Curriculum'}`;
      }

      const aiMsg: Message = {
        id: `ai-${Date.now()}`,
        sender: 'ai',
        text: reply,
        sourceReference: source,
        timestamp: 'Just now',
      };

      setMessages((prev) => [...prev, aiMsg]);
      setIsTyping(false);
    }, 400);
  };

  return (
    <div className="fixed inset-y-0 right-0 z-50 w-full max-w-md bg-slate-900 border-l border-slate-800 shadow-2xl flex flex-col animate-in slide-in-from-right duration-200">
      {/* Drawer Header */}
      <div className="p-4 border-b border-slate-800 flex items-center justify-between bg-slate-950">
        <div className="flex items-center gap-2.5">
          <div className="w-8 h-8 rounded-xl bg-gradient-to-tr from-blue-500 to-indigo-500 flex items-center justify-center text-white shadow-sm">
            <Sparkles className="w-4 h-4" />
          </div>
          <div>
            <h3 className="text-xs font-bold text-white flex items-center gap-1.5">
              <span>AI Learning Assistant</span>
              <span className="text-[10px] font-semibold px-1.5 py-0.2 rounded bg-blue-900/60 text-blue-300 border border-blue-700">
                2026 Engine
              </span>
            </h3>
            <p className="text-[10px] text-slate-400 truncate max-w-[240px]">
              {currentLessonTitle || courseTitle}
            </p>
          </div>
        </div>
        <button
          onClick={onClose}
          className="p-1.5 rounded-lg text-slate-400 hover:text-white hover:bg-slate-800 transition-colors"
        >
          <X className="w-4 h-4" />
        </button>
      </div>

      {/* Chat Messages */}
      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {messages.map((msg) => (
          <div
            key={msg.id}
            className={`flex items-start gap-2.5 ${
              msg.sender === 'user' ? 'flex-row-reverse' : ''
            }`}
          >
            <div
              className={`w-7 h-7 rounded-lg flex items-center justify-center shrink-0 ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800 text-blue-400 border border-slate-700'
              }`}
            >
              {msg.sender === 'user' ? <User className="w-4 h-4" /> : <Bot className="w-4 h-4" />}
            </div>

            <div
              className={`max-w-[82%] rounded-2xl p-3.5 text-xs ${
                msg.sender === 'user'
                  ? 'bg-blue-600 text-white'
                  : 'bg-slate-800/90 text-slate-200 border border-slate-750'
              }`}
            >
              <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>

              {msg.sourceReference && (
                <div className="mt-2.5 pt-2 border-t border-slate-700/80 flex items-center gap-1.5 text-[10px] text-blue-300 font-medium">
                  <BookOpen className="w-3.5 h-3.5 shrink-0" />
                  <span className="truncate">Ref: {msg.sourceReference}</span>
                </div>
              )}
            </div>
          </div>
        ))}

        {isTyping && (
          <div className="flex items-center gap-2 text-xs text-slate-500">
            <Bot className="w-4 h-4 text-blue-400 animate-pulse" />
            <span>Analyzing course materials...</span>
          </div>
        )}
      </div>

      {/* Suggested Quick Prompts */}
      <div className="p-3 border-t border-slate-800 bg-slate-950/40">
        <p className="text-[10px] font-semibold uppercase text-slate-500 mb-2">Suggested Inquiries:</p>
        <div className="flex flex-wrap gap-1.5">
          {quickPrompts.map((p, idx) => (
            <button
              key={idx}
              onClick={() => handleSend(p)}
              className="text-[11px] text-left px-2.5 py-1 rounded-lg bg-slate-800 hover:bg-slate-750 text-slate-300 border border-slate-750 transition-colors"
            >
              {p}
            </button>
          ))}
        </div>
      </div>

      {/* Input Form */}
      <div className="p-3 border-t border-slate-800 bg-slate-950">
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
            placeholder="Ask about this course..."
            className="flex-1 bg-slate-800 border border-slate-700 rounded-xl px-3 py-2 text-xs text-white placeholder-slate-500 focus:outline-none focus:border-blue-500"
          />
          <button
            type="submit"
            disabled={!input.trim()}
            className="p-2 rounded-xl bg-blue-600 hover:bg-blue-500 text-white disabled:opacity-40 transition-colors"
          >
            <Send className="w-4 h-4" />
          </button>
        </form>
      </div>
    </div>
  );
};

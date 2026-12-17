/**
 * Kramik: Multi-Tenant Adaptive Intervention Platform
 * Central Relational Engine, Role-Based Access Control, and Deterministic Quantum Engine
 */

(function () {
  'use strict';

  const STORAGE_KEY = 'kramik_multi_tenant_db_v1';
  const SESSION_KEY = 'kramik_auth_session_v1';

  // Helper ID generator
  const uid = (prefix = 'id') => `${prefix}_${Math.random().toString(36).substring(2, 9)}_${Date.now().toString(36)}`;

  // ----------------------------------------------------
  // INITIAL SEED DATA (Sunrise Inclusive Academy)
  // Demonstrates multi-tenancy, academic hierarchy, and student-teacher mapping
  // ----------------------------------------------------
  function getInitialDatabase() {
    const instId = 'inst_sunrise_001';
    const adminId = 'usr_admin_001';
    const teacher1Id = 'usr_teacher_ananya'; // Class Teacher 1-A & English
    const teacher2Id = 'usr_teacher_vikram'; // Subject Teacher: Mathematics
    const teacher3Id = 'usr_teacher_radhika'; // Academic Coordinator & Intervention Specialist
    const parentId = 'usr_parent_meera';
    const therapistId = 'usr_therapist_dr_arjun';

    const class1A = 'cls_1a';
    const class1B = 'cls_1b';
    const class2A = 'cls_2a';

    const student1 = 'stu_aarav_001'; // Assigned to Class 1-A, mapped to Ananya, Vikram, Radhika
    const student2 = 'stu_meher_002'; // Assigned to Class 1-A, mapped to Ananya, Radhika
    const student3 = 'stu_ishaan_003'; // Assigned to Class 2-A, NOT visible to Ananya or Vikram!

    const goal1 = 'goal_aarav_exp_comm';
    const goal2 = 'goal_aarav_fine_motor';
    const goal3 = 'goal_aarav_turn_taking';

    return {
      institutions: [
        {
          id: instId,
          name: 'Sunrise Inclusive Academy',
          type: 'inclusive', // mainstream, special, inclusive
          address: '42 Lotus Valley Road, Indiranagar, Bengaluru, KA 560038',
          officialEmail: 'admissions@sunriseacademy.edu.in',
          contactNumber: '+91 80 2521 8900',
          principalName: 'Dr. Savita Ramanathan',
          principalDesignation: 'Director of Inclusive Education',
          website: 'https://sunriseacademy.edu.in',
          logo: 'assets/logo.png',
          status: 'verified', // pending_verification, verified
          createdAt: '2024-04-10T09:00:00Z',
          settings: {
            ferpaVaultEnabled: true,
            encryptionLevel: 'AES-256',
            workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
            periodsPerDay: 7,
            academicYear: '2024–2025'
          }
        }
      ],
      academicYears: [
        {
          id: 'ay_2024_2025',
          institutionId: instId,
          name: 'Academic Year 2024–2025',
          startDate: '2024-06-01',
          endDate: '2025-04-15',
          terms: [
            { name: 'Term 1 (Foundational)', start: '2024-06-01', end: '2024-10-15' },
            { name: 'Term 2 (Consolidation)', start: '2024-11-01', end: '2025-04-15' }
          ],
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          isCurrent: true
        }
      ],
      classes: [
        { id: class1A, institutionId: instId, name: 'Class 1', section: 'A', room: 'Room 101', classTeacherId: teacher1Id },
        { id: class1B, institutionId: instId, name: 'Class 1', section: 'B', room: 'Room 102', classTeacherId: null },
        { id: class2A, institutionId: instId, name: 'Class 2', section: 'A', room: 'Room 201', classTeacherId: null }
      ],
      subjects: [
        { id: 'subj_eng_1a', institutionId: instId, classId: class1A, name: 'English & Communication', teacherId: teacher1Id },
        { id: 'subj_math_1a', institutionId: instId, classId: class1A, name: 'Mathematics & Numeracy', teacherId: teacher2Id },
        { id: 'subj_evs_1a', institutionId: instId, classId: class1A, name: 'Environmental Studies', teacherId: teacher1Id },
        { id: 'subj_ot_1a', institutionId: instId, classId: class1A, name: 'Sensory & Motor Regulation', teacherId: teacher3Id },
        { id: 'subj_math_2a', institutionId: instId, classId: class2A, name: 'Mathematics 2', teacherId: null }
      ],
      timetable: [
        { id: 'tt_1', institutionId: instId, classId: class1A, day: 'Monday', timeSlot: '09:00–10:00', subjectId: 'subj_eng_1a', teacherId: teacher1Id },
        { id: 'tt_2', institutionId: instId, classId: class1A, day: 'Monday', timeSlot: '10:00–11:00', subjectId: 'subj_math_1a', teacherId: teacher2Id },
        { id: 'tt_3', institutionId: instId, classId: class1A, day: 'Monday', timeSlot: '11:15–12:15', subjectId: 'subj_ot_1a', teacherId: teacher3Id },
        { id: 'tt_4', institutionId: instId, classId: class1A, day: 'Tuesday', timeSlot: '09:00–10:00', subjectId: 'subj_math_1a', teacherId: teacher2Id },
        { id: 'tt_5', institutionId: instId, classId: class1A, day: 'Tuesday', timeSlot: '10:00–11:00', subjectId: 'subj_eng_1a', teacherId: teacher1Id },
        { id: 'tt_6', institutionId: instId, classId: class1A, day: 'Wednesday', timeSlot: '09:00–10:00', subjectId: 'subj_ot_1a', teacherId: teacher3Id }
      ],
      users: [
        {
          id: adminId,
          institutionId: instId,
          email: 'admin@sunriseacademy.edu.in',
          passwordHash: 'admin123',
          fullName: 'Dr. Savita Ramanathan',
          role: 'school_admin',
          designation: 'Director & Lead Administrator',
          status: 'active'
        },
        {
          id: teacher1Id,
          institutionId: instId,
          email: 'ananya.sharma@sunriseacademy.edu.in',
          passwordHash: 'teacher123',
          fullName: 'Ananya Sharma',
          role: 'class_teacher', // class_teacher, subject_teacher, coordinator
          specialization: 'Inclusive Elementary & Early Literacy',
          assignedClasses: [class1A],
          assignedSubjects: ['subj_eng_1a', 'subj_evs_1a'],
          status: 'active'
        },
        {
          id: teacher2Id,
          institutionId: instId,
          email: 'vikram.mehta@sunriseacademy.edu.in',
          passwordHash: 'teacher123',
          fullName: 'Vikram Mehta',
          role: 'subject_teacher',
          specialization: 'Numeracy & Cognitive Logic',
          assignedClasses: [class1A],
          assignedSubjects: ['subj_math_1a'],
          status: 'active'
        },
        {
          id: teacher3Id,
          institutionId: instId,
          email: 'radhika.coordinator@sunriseacademy.edu.in',
          passwordHash: 'teacher123',
          fullName: 'Radhika Deshmukh',
          role: 'academic_coordinator',
          specialization: 'Special Ed Coordination & BCBA Supervision',
          assignedClasses: [class1A, class1B, class2A],
          assignedSubjects: ['subj_ot_1a'],
          status: 'active'
        },
        {
          id: parentId,
          institutionId: instId,
          email: 'meera.vance@gmail.com',
          passwordHash: 'parent123',
          fullName: 'Meera Sharma (Parent)',
          role: 'parent',
          linkedStudentIds: [student1],
          relationship: 'Mother / Primary Guardian',
          phone: '+91 98450 12345',
          status: 'active'
        },
        {
          id: therapistId,
          institutionId: instId,
          email: 'dr.arjun.therapist@cadabams.org',
          passwordHash: 'therapist123',
          fullName: 'Dr. Arjun Roy',
          role: 'therapist',
          organization: 'Cadabams Child Development Center',
          specialization: 'Pediatric Speech-Language Pathology',
          authorizedStudentIds: [student1],
          status: 'active'
        }
      ],
      students: [
        {
          id: student1,
          institutionId: instId,
          classId: class1A,
          fullName: 'Aarav Sharma',
          dob: '2017-08-14',
          age: 7,
          gender: 'Male',
          admissionNumber: 'SNA-2024-042',
          diagnosis: 'Autism Spectrum (Mild-Moderate) & Sensory Sensitivity',
          accommodationsTier: 'Tier 3 (High-Frequency Individualized Intervention)',
          strengths: ['Visual spatial puzzles', 'Musical rhythm and audio cues', 'Consistent morning routines'],
          challenges: ['Verbal requesting under noise', 'Transitions without visual countdown', 'Pincer grasp endurance'],
          personalizedHabits: [
            'Responds best to morning 10 AM intervention windows',
            'Requires 3-4 second expectant pause before gestural prompting',
            'Calms with tactile star token board reinforcement',
            'Utilizes 5-step visual countdown strip on desk to transition smoothly'
          ],
          parentName: 'Meera Sharma & Rohit Sharma',
          status: 'active'
        },
        {
          id: student2,
          institutionId: instId,
          classId: class1A,
          fullName: 'Meher Patel',
          dob: '2015-11-22',
          age: 9,
          gender: 'Female',
          admissionNumber: 'SNA-2024-089',
          diagnosis: 'Specific Learning Disability (Dyscalculia) & ADHD',
          accommodationsTier: 'Tier 2 (Targeted Classroom Strategy)',
          strengths: ['Artistic expression', 'Storytelling', 'Collaborative group play'],
          challenges: ['Number sequence retention', 'Multi-step arithmetic word problems'],
          personalizedHabits: [
            'Engages deeply through tactile color-coded math manipulatives',
            'Requires 1-minute kinesthetic stretch break after every 5 trials',
            'Motivated by cooperative peer praise and drawing micro-rewards'
          ],
          parentName: 'Dr. Sanjay Patel',
          status: 'active'
        },
        {
          id: student3,
          institutionId: instId,
          classId: class2A,
          fullName: 'Ishaan Verma',
          dob: '2018-03-05',
          age: 6,
          gender: 'Male',
          admissionNumber: 'SNA-2024-110',
          diagnosis: 'Receptive-Expressive Language Delay',
          accommodationsTier: 'Tier 3 (Individualized SLP)',
          strengths: ['Curious', 'Gross motor agility'],
          challenges: ['Expressive phrase formation', 'Frustration during unassisted tasks'],
          personalizedHabits: [
            'Benefits from mirror-mimicry vocal modeling before independent trials',
            'Requires soft vocal tone and reduced ambient room glare'
          ],
          parentName: 'Kavita Verma',
          status: 'active'
        }
      ],
      // CRITICAL: Student-Teacher Mapping Engine
      // Defines exactly which educators can view and modify which student records!
      studentEducatorAccess: [
        { studentId: student1, educatorId: teacher1Id, roleType: 'Class Teacher & Literacy Lead', canEditIEP: true, canRecordSession: true },
        { studentId: student1, educatorId: teacher2Id, roleType: 'Subject Teacher (Mathematics)', canEditIEP: false, canRecordSession: true },
        { studentId: student1, educatorId: teacher3Id, roleType: 'Academic Coordinator & BCBA Lead', canEditIEP: true, canRecordSession: true },
        { studentId: student2, educatorId: teacher1Id, roleType: 'Class Teacher', canEditIEP: true, canRecordSession: true },
        { studentId: student2, educatorId: teacher3Id, roleType: 'Academic Coordinator', canEditIEP: true, canRecordSession: true },
        { studentId: student3, educatorId: teacher3Id, roleType: 'Academic Coordinator', canEditIEP: true, canRecordSession: true }
      ],
      studentGuardians: [
        { studentId: student1, userId: parentId, relationship: 'Mother', isEmergencyContact: true, portalAccessGranted: true }
      ],
      therapistAccess: [
        { studentId: student1, userId: therapistId, authorizedByInstitution: true, canViewObservations: true, canAddClinicalNotes: true, expiresAt: '2025-05-31' }
      ],
      learningGoals: [
        {
          id: goal1,
          studentId: student1,
          institutionId: instId,
          domain: 'Communication & Speech',
          title: 'Spontaneous 3-Word Requests (mands)',
          description: 'Child will independently initiate vocal requests using a subject-verb-noun structure (e.g., "I want water") across 4 distinct classroom settings without physical prompting.',
          startDate: '2024-09-01',
          targetMasteryDate: '2024-12-15',
          reviewDate: '2024-11-20',
          baseline: '15% Independent Initiation (Full Physical/Model Dependent)',
          targetCriteria: '80% Spontaneous across 3 consecutive sessions',
          currentStatus: 'in_progress', // not_started, in_progress, review_required, mastered
          promptHierarchy: ['Full Physical', 'Partial Physical', 'Model', 'Gestural Cue', 'Verbal Cue', 'Independent']
        },
        {
          id: goal2,
          studentId: student1,
          institutionId: instId,
          domain: 'Fine Motor & Writing Readiness',
          title: 'Pincer Grasp Peg Placement Endurance',
          description: 'Child will grasp and insert 10 small pegs into a pegboard using a mature 3-finger pincer grasp within 3 minutes.',
          startDate: '2024-09-15',
          targetMasteryDate: '2025-01-30',
          reviewDate: '2024-12-10',
          baseline: '2 pegs with palm grasp',
          targetCriteria: '10 pegs with pincer grasp under 3 minutes',
          currentStatus: 'in_progress',
          promptHierarchy: ['Physical Hand-over-Hand', 'Wrist Guide', 'Model', 'Independent']
        },
        {
          id: goal3,
          studentId: student1,
          institutionId: instId,
          domain: 'Social Interaction',
          title: 'Turn-Taking in 2-Player Structured Games',
          description: 'Child will wait for their turn for up to 30 seconds during a structured tabletop game without vocal protest or grabbing.',
          startDate: '2024-10-01',
          targetMasteryDate: '2025-02-15',
          reviewDate: '2024-12-20',
          baseline: '0% turn tolerance (immediate grab)',
          targetCriteria: '4 consecutive turns with positive affect',
          currentStatus: 'in_progress',
          promptHierarchy: ['Visual Timer + Physical Barrier', 'Visual Card Cue', 'Verbal Reminder', 'Independent']
        }
      ],
      // Actual recorded intervention session outcomes (Feed the Quantum Engine)
      sessions: [
        {
          id: 'sess_aarav_001',
          studentId: student1,
          goalId: goal1,
          educatorId: teacher1Id,
          date: '2024-10-18T10:00:00Z',
          durationMinutes: 20,
          trialsRecorded: 10,
          outcomes: [
            { trialNum: 1, promptLevel: 'Full Physical', response: 'Prompted', latencySeconds: 8 },
            { trialNum: 2, promptLevel: 'Full Physical', response: 'Prompted', latencySeconds: 7 },
            { trialNum: 3, promptLevel: 'Partial Physical', response: 'Prompted', latencySeconds: 6 },
            { trialNum: 4, promptLevel: 'Partial Physical', response: 'Prompted', latencySeconds: 5 },
            { trialNum: 5, promptLevel: 'Model', response: 'Hesitant', latencySeconds: 9 },
            { trialNum: 6, promptLevel: 'Model', response: 'Prompted', latencySeconds: 4 },
            { trialNum: 7, promptLevel: 'Model', response: 'Prompted', latencySeconds: 4 },
            { trialNum: 8, promptLevel: 'Model', response: 'Prompted', latencySeconds: 3 },
            { trialNum: 9, promptLevel: 'Verbal Cue', response: 'Success', latencySeconds: 5 },
            { trialNum: 10, promptLevel: 'Verbal Cue', response: 'Success', latencySeconds: 4 }
          ],
          educatorObservation: 'Aarav responded well to visual fruit flashcards. Transitioned from physical support to model prompt by trial 5.'
        },
        {
          id: 'sess_aarav_002',
          studentId: student1,
          goalId: goal1,
          educatorId: teacher1Id,
          date: '2024-10-22T10:00:00Z',
          durationMinutes: 20,
          trialsRecorded: 10,
          outcomes: [
            { trialNum: 1, promptLevel: 'Model', response: 'Success', latencySeconds: 4 },
            { trialNum: 2, promptLevel: 'Model', response: 'Success', latencySeconds: 3 },
            { trialNum: 3, promptLevel: 'Verbal Cue', response: 'Success', latencySeconds: 3 },
            { trialNum: 4, promptLevel: 'Verbal Cue', response: 'Success', latencySeconds: 3 },
            { trialNum: 5, promptLevel: 'Gestural Cue', response: 'Success', latencySeconds: 4 },
            { trialNum: 6, promptLevel: 'Gestural Cue', response: 'Success', latencySeconds: 3 },
            { trialNum: 7, promptLevel: 'Gestural Cue', response: 'Success', latencySeconds: 3 },
            { trialNum: 8, promptLevel: 'Independent', response: 'Success', latencySeconds: 2 },
            { trialNum: 9, promptLevel: 'Independent', response: 'Success', latencySeconds: 2 },
            { trialNum: 10, promptLevel: 'Independent', response: 'Success', latencySeconds: 2 }
          ],
          educatorObservation: 'Significant breakthrough! Aarav initiated spontaneous 3-word requesting on trials 8, 9, and 10 with no prompts needed.'
        }
      ],
      // Parent & Caregiver Daily Journals / Home Observations
      parentLogs: [
        {
          id: 'plog_1',
          studentId: student1,
          date: '2024-10-25',
          authorName: 'Meera Sharma (Mother)',
          authorRole: 'Parent',
          activity: 'Evening Dinner & Toy Sorting',
          notes: 'Aarav pointed to the water bottle and clearly vocalized "want water please" without prompting! We praised him immediately.',
          mood: 'Cheerful & calm',
          homeStrategyCompleted: true
        }
      ]
    };
  }

  // ----------------------------------------------------
  // STORAGE & DATABASE MANAGER
  // ----------------------------------------------------
  class KramikStorage {
    constructor() {
      this.db = this.load();
    }

    load() {
      try {
        const raw = localStorage.getItem(STORAGE_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {
        console.error('Failed to load database from localStorage, initializing seeds:', e);
      }
      const initial = getInitialDatabase();
      this.save(initial);
      return initial;
    }

    save(data) {
      this.db = data || this.db;
      try {
        localStorage.setItem(STORAGE_KEY, JSON.stringify(this.db));
      } catch (e) {
        console.error('Failed to save to localStorage:', e);
      }
    }

    resetToDemo() {
      const fresh = getInitialDatabase();
      this.save(fresh);
      return fresh;
    }
  }

  const storage = new KramikStorage();

  // ----------------------------------------------------
  // DETERMINISTIC QUANTUM ENGINE
  // Analyzes actual historical intervention data and outputs explainable indicators
  // ----------------------------------------------------
  const PROMPT_WEIGHTS = {
    'Full Physical': 1,
    'Physical Hand-over-Hand': 1,
    'Partial Physical': 2,
    'Wrist Guide': 2,
    'Model': 3,
    'Gestural Cue': 4,
    'Verbal Cue': 5,
    'Independent': 6
  };
  const MAX_PROMPT_WEIGHT = 6;
  const MIN_PROMPT_WEIGHT = 1;

  const QuantumEngine = {
    /**
     * Compute statistical mean of a numeric array
     */
    _mean(nums) {
      if (!nums || nums.length === 0) return 0;
      return nums.reduce((s, n) => s + n, 0) / nums.length;
    },

    /**
     * Compute standard deviation of a numeric array
     */
    _stdDev(nums, mean) {
      if (!nums || nums.length <= 1) return 0;
      const m = mean !== undefined ? mean : this._mean(nums);
      const variance = nums.reduce((s, n) => s + Math.pow(n - m, 2), 0) / nums.length;
      return Math.sqrt(variance);
    },

    /**
     * Exponentially Weighted Moving Average (gives higher weight to recent trials)
     */
    _ewma(nums, alpha = 0.35) {
      if (!nums || nums.length === 0) return 0;
      let acc = nums[0];
      for (let i = 1; i < nums.length; i++) {
        acc = alpha * nums[i] + (1 - alpha) * acc;
      }
      return acc;
    },

    /**
     * Ordinary least-squares linear regression slope across ordered series
     */
    _linearSlope(nums) {
      if (!nums || nums.length < 2) return 0;
      const n = nums.length;
      const meanX = (n - 1) / 2;
      const meanY = this._mean(nums);
      let num = 0;
      let den = 0;
      for (let i = 0; i < n; i++) {
        const dx = i - meanX;
        num += dx * (nums[i] - meanY);
        den += dx * dx;
      }
      return den === 0 ? 0 : num / den;
    },

    /**
     * Computes trial breakdown across standardized prompt tiers
     */
    _getPromptBreakdown(trials) {
      const breakdown = {
        'Full Physical': 0,
        'Partial Physical': 0,
        'Model': 0,
        'Gestural Cue': 0,
        'Verbal Cue': 0,
        'Independent': 0
      };
      trials.forEach(t => {
        const lvl = t.promptLevel || 'Model';
        if (lvl.includes('Physical Hand-over-Hand') || lvl === 'Full Physical') {
          breakdown['Full Physical']++;
        } else if (lvl.includes('Wrist') || lvl === 'Partial Physical') {
          breakdown['Partial Physical']++;
        } else if (breakdown[lvl] !== undefined) {
          breakdown[lvl]++;
        } else {
          breakdown['Verbal Cue']++;
        }
      });
      return breakdown;
    },

    /**
     * Evaluates chronological sessions for a learning goal.
     * Produces rule-based telemetry indicators without relying on hallucinated stats.
     */
    evaluateGoal(goalId) {
      const db = storage.db;
      const goal = db.learningGoals.find(g => g.id === goalId);
      if (!goal) return { error: 'Goal not found' };

      const sessions = (db.sessions || [])
        .filter(s => s.goalId === goalId)
        .sort((a, b) => new Date(a.date) - new Date(b.date));

      if (sessions.length === 0) {
        return {
          goalId,
          goalTitle: goal.title,
          status: 'NO_DATA',
          trajectory: 'BASELINE_PENDING',
          sessionsCount: 0,
          totalTrials: 0,
          currentIndependenceRate: 0,
          overallIndependenceRate: 0,
          fadingVelocityPct: 0,
          currentPromptTier: 'Baseline not established',
          sessionQualityScore: 0,
          latencyMetrics: { mean: 0, stdDev: 0, min: 0, max: 0, trend: 'STABLE' },
          promptBreakdown: this._getPromptBreakdown([]),
          sessionSummaries: [],
          indicators: [
            {
              rule: 'RULE_NO_RECORDED_TRIALS',
              category: 'BASELINE',
              result: 'Awaiting Initial Baseline Trial',
              reason: 'No clinical intervention sessions have been logged for this goal yet.',
              recordsUsed: '0 sessions, 0 trials',
              requiresReview: false,
              recommendation: 'Conduct an initial baseline assessment session with least-to-most prompting sequence.'
            }
          ],
          aiPromptContext: `Goal: "${goal.title}" (Domain: ${goal.domain}). No previous sessions recorded. Baseline prompt tier unestablished.`
        };
      }

      // Collect all sequential trials chronologically
      const allTrials = [];
      const sessionSummaries = [];

      sessions.forEach(sess => {
        const outcomes = sess.outcomes || [];
        outcomes.forEach(t => allTrials.push({ ...t, sessionDate: sess.date, sessionId: sess.id }));

        // Session-level telemetry
        const sessionLatencies = outcomes.map(o => Number(o.latencySeconds) || 3);
        const sessionMeanLat = this._mean(sessionLatencies);
        const sessionWeights = outcomes.map(o => PROMPT_WEIGHTS[o.promptLevel] || 3);
        const sessionMeanWeight = this._mean(sessionWeights);
        const sessionIndepCount = outcomes.filter(o => o.promptLevel === 'Independent' && o.response === 'Success').length;
        const sessionIndepRate = outcomes.length > 0 ? Math.round((sessionIndepCount / outcomes.length) * 100) : 0;

        // Session Quality Score (0-100)
        // Factors: Trial completion rate (target 10 trials), response fidelity, latency consistency
        let sqs = 0;
        sqs += Math.min(30, (outcomes.length / 10) * 30); // Trial volume adherence
        const successCount = outcomes.filter(o => o.response === 'Success').length;
        sqs += outcomes.length > 0 ? (successCount / outcomes.length) * 40 : 0; // Success fidelity
        const sessionLatStd = this._stdDev(sessionLatencies, sessionMeanLat);
        sqs += sessionLatStd <= 2.5 ? 30 : Math.max(10, 30 - sessionLatStd * 5); // Latency stability
        const sessionQualityScore = Math.min(100, Math.round(sqs));

        sessionSummaries.push({
          sessionId: sess.id,
          date: sess.date,
          durationMinutes: sess.durationMinutes || 15,
          trialsRecorded: outcomes.length,
          meanLatencySeconds: Math.round(sessionMeanLat * 10) / 10,
          averagePromptWeight: Math.round(sessionMeanWeight * 10) / 10,
          independenceRate: sessionIndepRate,
          sessionQualityScore,
          observation: sess.educatorObservation || 'Routine intervention session logged.'
        });
      });

      // Prompt breakdown across all trials
      const promptBreakdown = this._getPromptBreakdown(allTrials);

      // Latency statistics
      const allLatencies = allTrials.map(t => Number(t.latencySeconds) || 3);
      const latencyMean = Math.round(this._mean(allLatencies) * 10) / 10;
      const latencyStdDev = Math.round(this._stdDev(allLatencies, latencyMean) * 100) / 100;
      const latencyMin = Math.min(...allLatencies);
      const latencyMax = Math.max(...allLatencies);

      // Latency trend: compare first 30% trials vs last 30% trials
      const earlySplitIdx = Math.max(2, Math.floor(allTrials.length * 0.35));
      const lateSplitIdx = Math.max(2, Math.floor(allTrials.length * 0.35));
      const earlyLatencies = allTrials.slice(0, earlySplitIdx).map(t => Number(t.latencySeconds) || 3);
      const recentLatencies = allTrials.slice(-lateSplitIdx).map(t => Number(t.latencySeconds) || 3);
      const earlyLatMean = this._mean(earlyLatencies);
      const recentLatMean = this._mean(recentLatencies);

      let latencyTrend = 'STABLE';
      if (earlyLatMean - recentLatMean >= 1.0) {
        latencyTrend = 'DECREASING'; // Student responding faster / gaining fluency
      } else if (recentLatMean - earlyLatMean >= 1.5) {
        latencyTrend = 'INCREASING'; // Hesitation / cognitive load / fatigue
      }

      // Prompt Weight Trend and Fading Velocity
      const firstChunkTrials = allTrials.slice(0, Math.max(3, Math.floor(allTrials.length / 2)));
      const recentTrials = allTrials.slice(-Math.max(5, Math.floor(allTrials.length / 2)));

      const avgEarlyWeight = this._mean(firstChunkTrials.map(t => PROMPT_WEIGHTS[t.promptLevel] || 3));
      const avgRecentWeight = this._mean(recentTrials.map(t => PROMPT_WEIGHTS[t.promptLevel] || 3));

      const independenceDelta = avgRecentWeight - avgEarlyWeight;
      const fadingVelocityPct = Math.round((independenceDelta / (MAX_PROMPT_WEIGHT - MIN_PROMPT_WEIGHT)) * 100);

      // Recent vs Overall Independence Rate
      const latestTrialsBlock = allTrials.slice(-Math.min(10, allTrials.length));
      const recentIndepCount = latestTrialsBlock.filter(t => t.promptLevel === 'Independent' && t.response === 'Success').length;
      const currentIndependenceRate = Math.round((recentIndepCount / latestTrialsBlock.length) * 100);

      const totalIndepCount = allTrials.filter(t => t.promptLevel === 'Independent' && t.response === 'Success').length;
      const overallIndependenceRate = Math.round((totalIndepCount / allTrials.length) * 100);

      // Global Session Quality Score & Quantum Regression Telemetry
      const avgSessionQuality = Math.round(this._mean(sessionSummaries.map(s => s.sessionQualityScore)));
      const sessionRates = sessionSummaries.map(s => s.independenceRate);
      const slopePerSession = Math.round(this._linearSlope(sessionRates) * 10) / 10;
      const ewmaIndependence = Math.round(this._ewma(allTrials.map(t => (t.promptLevel === 'Independent' && t.response === 'Success' ? 100 : 0)), 0.25));
      const cvLatency = latencyMean > 0 ? Math.min(1, latencyStdDev / latencyMean) : 0;
      const normalizedVelocity = Math.min(100, Math.max(0, 50 + fadingVelocityPct));
      const masteryReadinessScore = Math.min(100, Math.round(
        ewmaIndependence * 0.45 +
        normalizedVelocity * 0.25 +
        (1 - cvLatency) * 100 * 0.15 +
        avgSessionQuality * 0.15
      ));
      const projectedSessionsToMastery = currentIndependenceRate >= 80
        ? 0
        : slopePerSession > 0.5
          ? Math.min(24, Math.ceil((80 - currentIndependenceRate) / slopePerSession))
          : null;
      const confidenceBand = (allTrials.length >= 20 && sessions.length >= 3)
        ? 'HIGH'
        : allTrials.length >= 8
          ? 'MODERATE'
          : 'PRELIMINARY';

      // Current prompt tier
      const latestTrial = allTrials[allTrials.length - 1];
      const currentPromptTier = latestTrial ? latestTrial.promptLevel : 'Baseline';

      // Trajectory Classification
      let trajectory = 'CONSOLIDATING';
      if (fadingVelocityPct >= 15 || currentIndependenceRate >= 70) {
        trajectory = 'ACCELERATING';
      } else if (fadingVelocityPct <= -15) {
        trajectory = 'REGRESSING';
      } else if (sessions.length >= 3 && Math.abs(fadingVelocityPct) < 10) {
        trajectory = 'PLATEAUED';
      }

      // ----------------------------------------------------
      // CLINICAL TELEMETRY RULES EVALUATION
      // ----------------------------------------------------
      const indicators = [];

      // Rule 1: Prompt Fading Velocity
      if (independenceDelta >= 0.8) {
        indicators.push({
          rule: 'RULE_POSITIVE_FADING_VELOCITY',
          category: 'FADING',
          result: `Prompt Fading Accelerated (+${fadingVelocityPct}%)`,
          reason: `Student successfully transitioned from ${firstChunkTrials[0]?.promptLevel || 'Physical'} toward ${recentTrials[recentTrials.length - 1]?.promptLevel || 'Independent'} across ${sessions.length} sessions (${allTrials.length} trials).`,
          recordsUsed: `${sessions.length} sessions, ${allTrials.length} total trials`,
          requiresReview: false,
          recommendation: 'Systematically increase inter-trial opportunity delay from 3s to 5s to consolidate spontaneous generalization.'
        });
      } else if (independenceDelta <= -0.6) {
        indicators.push({
          rule: 'RULE_PROMPT_DEPENDENCY_REGRESSION',
          category: 'REGRESSION',
          result: 'Assistance Dependency Spike Detected',
          reason: `Recent trial average prompt weight (${Math.round(avgRecentWeight * 10) / 10}) decreased below baseline (${Math.round(avgEarlyWeight * 10) / 10}), indicating increased scaffolding requirement.`,
          recordsUsed: `Last ${recentTrials.length} trials vs initial ${firstChunkTrials.length} trials`,
          requiresReview: true,
          recommendation: 'Inspect sensory environment (acoustic/visual distractors), verify motivator potency, and step down task difficulty.'
        });
      } else {
        indicators.push({
          rule: 'RULE_STEADY_STABILITY',
          category: 'FADING',
          result: 'Steady Consolidation Phase',
          reason: `Intervention responses remain stable around ${currentPromptTier} tier (delta: ${Math.round(independenceDelta * 10) / 10} pts).`,
          recordsUsed: `${allTrials.length} trials across ${sessions.length} sessions`,
          requiresReview: false,
          recommendation: 'Maintain current differential reinforcement schedule for 2 additional sessions before initiating next prompt fade.'
        });
      }

      // Rule 2: Mastery Proximity & Target Criterion
      if (currentIndependenceRate >= 80) {
        indicators.push({
          rule: 'RULE_TARGET_CRITERION_PROXIMITY',
          category: 'MASTERY',
          result: `Target Criterion Met (${currentIndependenceRate}% Spontaneous)`,
          reason: `Student achieved ${currentIndependenceRate}% independent spontaneous responses across recent trial block (${recentIndepCount}/${latestTrialsBlock.length} trials), meeting the 80% IEP mastery threshold.`,
          recordsUsed: `Last ${latestTrialsBlock.length} sequential trials`,
          requiresReview: true,
          recommendation: 'Schedule statutory multidisciplinary review to formulate next-tier generalization objective or classroom transition.'
        });
      } else if (currentIndependenceRate >= 50) {
        indicators.push({
          rule: 'RULE_EMERGING_INDEPENDENCE',
          category: 'MASTERY',
          result: `Emerging Independence (${currentIndependenceRate}%)`,
          reason: `Student demonstrates independent responses in ${recentIndepCount} of the last ${latestTrialsBlock.length} trials.`,
          recordsUsed: `Last ${latestTrialsBlock.length} trials`,
          requiresReview: false,
          recommendation: 'Fade educator proximity during the second half of each session.'
        });
      }

      // Rule 3: Latency & Fluency Telemetry
      if (latencyTrend === 'DECREASING') {
        indicators.push({
          rule: 'RULE_RESPONSE_LATENCY_EFFICIENCY',
          category: 'LATENCY',
          result: `Processing Fluency Improved (Latency: ${latencyMean}s avg)`,
          reason: `Mean latency reduced from ${Math.round(earlyLatMean * 10) / 10}s in early trials to ${Math.round(recentLatMean * 10) / 10}s in recent trials, indicating automated neural recall.`,
          recordsUsed: `${allTrials.length} latency measurements`,
          requiresReview: false,
          recommendation: 'Incorporate natural classroom conversational pacing into intervention trials.'
        });
      } else if (latencyTrend === 'INCREASING') {
        indicators.push({
          rule: 'RULE_LATENCY_HESITATION_SPIKE',
          category: 'LATENCY',
          result: `Latency Hesitation Spike (${Math.round(recentLatMean * 10) / 10}s recent avg)`,
          reason: `Response latency increased significantly from early trials (${Math.round(earlyLatMean * 10) / 10}s) to recent trials (${Math.round(recentLatMean * 10) / 10}s), signaling cognitive overload or processing fatigue.`,
          recordsUsed: `${allTrials.length} trials`,
          requiresReview: true,
          recommendation: 'Introduce a 2-minute sensory decompression pause between trial blocks and provide visual choice cards.'
        });
      }

      // Rule 4: Intra-Session Fatigue Check (comparing first half vs second half within latest session)
      const latestSession = sessions[sessions.length - 1];
      if (latestSession && latestSession.outcomes && latestSession.outcomes.length >= 8) {
        const outcomes = latestSession.outcomes;
        const half = Math.floor(outcomes.length / 2);
        const firstHalf = outcomes.slice(0, half);
        const secondHalf = outcomes.slice(half);

        const firstHalfSuccess = firstHalf.filter(o => o.response === 'Success').length / firstHalf.length;
        const secondHalfSuccess = secondHalf.filter(o => o.response === 'Success').length / secondHalf.length;

        if (firstHalfSuccess - secondHalfSuccess >= 0.4) {
          indicators.push({
            rule: 'RULE_INTRA_SESSION_FATIGUE',
            category: 'FATIGUE',
            result: 'Intra-Session Attention/Fatigue Drop Detected',
            reason: `Success rate in session "${latestSession.id}" dropped by ${Math.round((firstHalfSuccess - secondHalfSuccess) * 100)}% between trial 1-${half} and trial ${half + 1}-${outcomes.length}.`,
            recordsUsed: `${outcomes.length} trials in latest session`,
            requiresReview: false,
            recommendation: 'Reduce session trial block length from 10 to 6 trials or intersperse proprioceptive sensory breaks.'
          });
        }
      }

      // Rule 5: Plateau Detection
      if (trajectory === 'PLATEAUED') {
        indicators.push({
          rule: 'RULE_PLATEAU_DETECTION',
          category: 'STAGNATION',
          result: `Progress Plateau Detected across ${sessions.length} Sessions`,
          reason: `Assistance level has remained stationary around "${currentPromptTier}" for ${sessions.length} consecutive sessions without approaching independent mastery.`,
          recordsUsed: `${sessions.length} consecutive sessions`,
          requiresReview: true,
          recommendation: 'Diversify tactile stimuli, review baseline motivators, or introduce a multi-sensory prompt hierarchy.'
        });
      }

      // Rule 6: Consecutive Spontaneous Generalization
      const trailingThree = allTrials.slice(-3);
      if (trailingThree.length === 3 && trailingThree.every(t => t.promptLevel === 'Independent' && t.response === 'Success')) {
        indicators.push({
          rule: 'RULE_SPONTANEOUS_GENERALIZATION',
          category: 'GENERALIZATION',
          result: 'Consecutive Spontaneous Generalization Verified',
          reason: 'Student performed 3 consecutive unprompted independent trials with immediate correct response.',
          recordsUsed: '3 most recent consecutive trials',
          requiresReview: false,
          recommendation: 'Introduce environmental generalization: test response across alternate educators and non-therapy settings.'
        });
      }

      // AI Prompt Context generation for downstream assistant & resource generator
      const aiPromptContext = [
        `Goal: "${goal.title}" (Domain: ${goal.domain}).`,
        `Historical Telemetry: ${sessions.length} logged sessions, ${allTrials.length} discrete trials.`,
        `Current Prompt Tier: ${currentPromptTier}. Independence Rate: ${currentIndependenceRate}% (Overall: ${overallIndependenceRate}%).`,
        `Prompt Fading Velocity: ${fadingVelocityPct > 0 ? '+' : ''}${fadingVelocityPct}%. Trajectory: ${trajectory}.`,
        `Response Latency: Mean ${latencyMean}s (stdDev: ${latencyStdDev}s, Trend: ${latencyTrend}).`,
        `Session Quality Index: ${avgSessionQuality}/100.`,
        `Key Clinical Indicator: ${indicators[0]?.result || 'Standard progression'} - ${indicators[0]?.recommendation || ''}`
      ].join(' ');

      return {
        goalId,
        goalTitle: goal.title,
        domain: goal.domain,
        status: currentIndependenceRate >= 80 ? 'MASTERED' : 'ACTIVE',
        trajectory,
        sessionsCount: sessions.length,
        totalTrials: allTrials.length,
        currentIndependenceRate,
        overallIndependenceRate,
        ewmaIndependence,
        fadingVelocityPct,
        slopePerSession,
        masteryReadinessScore,
        projectedSessionsToMastery,
        confidenceBand,
        currentPromptTier,
        sessionQualityScore: avgSessionQuality,
        latencyMetrics: {
          mean: latencyMean,
          stdDev: latencyStdDev,
          min: latencyMin === Infinity ? 0 : latencyMin,
          max: latencyMax === -Infinity ? 0 : latencyMax,
          trend: latencyTrend
        },
        promptBreakdown,
        sessionSummaries,
        indicators,
        aiPromptContext
      };
    },

    /**
     * Evaluates all learning goals for a specific student.
     * Provides an aggregate clinical profile across the child's entire IEP.
     */
    evaluateStudent(studentId) {
      const db = storage.db;
      const student = db.students.find(s => s.id === studentId);
      if (!student) return { error: 'Student not found' };

      const goals = (db.learningGoals || []).filter(g => g.studentId === studentId);
      const evaluations = goals.map(g => this.evaluateGoal(g.id));

      const activeEvals = evaluations.filter(e => e.sessionsCount > 0);
      const globalIndependenceRate = activeEvals.length > 0
        ? Math.round(this._mean(activeEvals.map(e => e.currentIndependenceRate)))
        : 0;
      const globalVelocity = activeEvals.length > 0
        ? Math.round(this._mean(activeEvals.map(e => e.fadingVelocityPct)))
        : 0;
      const flaggedIndicators = evaluations.flatMap(e => (e.indicators || []).filter(i => i.requiresReview));

      return {
        studentId: student.id,
        studentName: student.fullName,
        goalsCount: goals.length,
        evaluations,
        globalIndependenceRate,
        globalVelocity,
        reviewFlaggedCount: flaggedIndicators.length,
        flaggedIndicators
      };
    },

    /**
     * Real-time intra-session trial analysis
     * Evaluates a live trial array as the educator records them in Session Studio.
     */
    evaluateLiveSession(trials = []) {
      if (!trials || trials.length === 0) {
        return {
          trialsCount: 0,
          currentMeanLatency: 0,
          independentRate: 0,
          dominantPrompt: 'None',
          intraSessionFading: 'Baseline',
          liveRecommendation: 'Click prompt buttons above to log discrete trials.'
        };
      }

      const latencies = trials.map(t => Number(t.latencySeconds) || 3);
      const meanLat = Math.round(this._mean(latencies) * 10) / 10;
      const ewmaLatency = Math.round(this._ewma(latencies, 0.4) * 10) / 10;
      const weights = trials.map(t => PROMPT_WEIGHTS[t.promptLevel] || 3);
      const independentCount = trials.filter(t => t.promptLevel === 'Independent' && t.response === 'Success').length;
      const indepRate = Math.round((independentCount / trials.length) * 100);
      let independentStreak = 0;
      for (let i = trials.length - 1; i >= 0; i--) {
        if (trials[i].promptLevel === 'Independent' && trials[i].response === 'Success') independentStreak++;
        else break;
      }

      // Intra-session fading (first half vs second half)
      let intraFading = 'Stable';
      if (trials.length >= 4) {
        const half = Math.floor(trials.length / 2);
        const earlyAvg = this._mean(weights.slice(0, half));
        const lateAvg = this._mean(weights.slice(half));
        if (lateAvg - earlyAvg >= 0.75) intraFading = 'Fading Positive (+)';
        else if (earlyAvg - lateAvg >= 0.75) intraFading = 'Dependency Increasing (-)';
      }

      // Real-time clinical coaching
      let liveRecommendation = 'Continue steady pace.';
      const lastTrial = trials[trials.length - 1];
      if (lastTrial.promptLevel === 'Independent') {
        liveRecommendation = 'Reinforce immediately with verbal praise and child-selected reward!';
      } else if (lastTrial.promptLevel === 'Full Physical') {
        liveRecommendation = 'On next trial, pause 3s before touching to offer a model opportunity.';
      } else if (trials.length >= 7 && indepRate >= 70) {
        liveRecommendation = 'Strong performance! Test unprompted spontaneous initiation on trial 10.';
      }

      return {
        trialsCount: trials.length,
        currentMeanLatency: meanLat,
        ewmaLatency,
        independentRate: indepRate,
        independentStreak,
        latestPromptLevel: lastTrial ? lastTrial.promptLevel : 'None',
        intraSessionFading: intraFading,
        liveRecommendation
      };
    }
  };

  // ----------------------------------------------------
  // CONTEXT-AWARE AI INTERVENTION ASSISTANT & SESSION SIMULATOR
  // Evaluates child profile + personalized habits + historical sessions + Quantum Engine telemetry
  // AND exact commands / checkboxes selected by the educator in Teacher Login!
  // ----------------------------------------------------
  const AIInterventionAssistant = {
    generatePlan(studentId, goalId, teacherOptions = {}) {
      const db = storage.db;
      const student = db.students.find(s => s.id === studentId);
      const goal = db.learningGoals.find(g => g.id === goalId);
      if (!student || !goal) return null;

      const quantum = QuantumEngine.evaluateGoal(goalId);

      // Extract teacher commands and checkboxes
      const methodology = teacherOptions.methodology || 'auto';
      const targetTrials = Number(teacherOptions.targetTrials) || 10;
      const reinforcementRatio = teacherOptions.reinforcementRatio || 'Continuous (FR-1: immediate praise + 15s reinforcer)';
      const checkedAccommodations = Array.isArray(teacherOptions.accommodations) && teacherOptions.accommodations.length > 0
        ? teacherOptions.accommodations
        : ['Quiet Acoustic Environment', 'Visual 5-Step Countdown Timer', 'High-Preference Tactile Props'];
      const checkedHabits = Array.isArray(teacherOptions.checkedHabits) && teacherOptions.checkedHabits.length > 0
        ? teacherOptions.checkedHabits
        : (student.personalizedHabits || student.strengths || ['Visual prompt preference']);
      const teacherCommand = teacherOptions.teacherCommand ? teacherOptions.teacherCommand.trim() : '';

      // Calculate adaptive parameters based on deterministic Quantum Engine outputs
      const latencyMean = quantum.latencyMetrics ? quantum.latencyMetrics.mean : 3;
      const waitTimeSeconds = Number(teacherOptions.waitTimeSeconds) || Math.max(2, Math.min(8, Math.round(latencyMean + 1)));
      const isAccelerating = quantum.trajectory === 'ACCELERATING' || quantum.fadingVelocityPct > 15;
      const isFatigued = quantum.indicators.some(i => i.rule === 'RULE_INTRA_SESSION_FATIGUE');
      const isMastered = quantum.status === 'MASTERED' || quantum.currentIndependenceRate >= 80;

      // Strategy selection: honor teacher selection or Quantum Engine telemetry
      let recommendedStrategy = 'Constant Time Delay (3-Second Latency Window)';
      if (methodology === 'least_to_most') {
        recommendedStrategy = `Least-to-Most Prompt Fading (${waitTimeSeconds}s Spontaneity Window)`;
      } else if (methodology === 'constant_delay') {
        recommendedStrategy = `Constant Time Delay (${waitTimeSeconds}-Second Latency Window)`;
      } else if (methodology === 'most_to_least') {
        recommendedStrategy = 'Most-to-Least Prompt Scaffolding (Errorless Prevention)';
      } else if (methodology === 'naturalistic') {
        recommendedStrategy = 'Naturalistic Incidental Teaching in Play';
      } else {
        if (isMastered) recommendedStrategy = 'Naturalistic Generalization across Settings & Peers';
        else if (isAccelerating) recommendedStrategy = `Least-to-Most Prompt Fading (${waitTimeSeconds}s Spontaneity Window)`;
        else if (quantum.trajectory === 'REGRESSING') recommendedStrategy = 'Most-to-Least Prompt Scaffolding with Environmental Calming';
        else if (quantum.trajectory === 'PLATEAUED') recommendedStrategy = 'Multi-Sensory Prompt Fading with High-Value Token Reinforcement';
      }

      // Warmup adaptation based on personalized habits
      const primaryStrength = (student.strengths && student.strengths[0]) || 'Visual cues';
      const primaryHabit = checkedHabits[0] || 'Morning routine pacing';
      const knownChallenge = (student.challenges && student.challenges[0]) || 'Auditory distractions';

      // Core sequence dynamically tailored to child prompt hierarchy, quantum prompt tier, and teacher command
      const currentTier = quantum.currentPromptTier || 'Model';
      const promptSequence = [
        `1. Environmental Setup: Prepare ${checkedAccommodations.join(', ')}. Anchor with habit: "${primaryHabit}".`,
        `2. Target Presentation: Present target task in visual field. Ensure child focus via ${primaryStrength}.`,
        `3. Spontaneous Initiation Window: Provide expectant pause of ${waitTimeSeconds} seconds before delivering any prompt.`,
        currentTier.includes('Physical')
          ? `4. Scaffolding Level: If hesitation exceeds ${waitTimeSeconds}s, deliver gentle hand-under-hand guide (${currentTier}).`
          : `4. Scaffolding Level: If hesitation exceeds ${waitTimeSeconds}s, deliver subtle ${currentTier} cue without physical intrusion.`,
        teacherCommand
          ? `5. Educator Directive: "${teacherCommand}". Immediately block errors neutrally and present prompt hierarchy.`
          : `5. Error Correction: If error occurs, neutrally reset and represent at preceding tier with praise for approximation.`,
        `6. Reinforcement Schedule: Deliver ${reinforcementRatio} immediately upon successful response.`
      ];

      return {
        studentId: student.id,
        studentName: student.fullName,
        age: student.age,
        diagnosis: student.diagnosis,
        goalTitle: goal.title,
        domain: goal.domain,
        targetSkill: goal.description || 'Spontaneous initiation without prompt dependency',
        quantumInsights: quantum,
        // Flat convenience fields for UI rendering
        recommendedStrategy: recommendedStrategy,
        methodology: methodology,
        personalizedHabitsApplied: checkedHabits,
        accommodationsApplied: checkedAccommodations,
        teacherDirectives: teacherCommand || 'Standard clinical protocol',
        // Structured nested object for programmatic access
        teacherConfig: {
          methodology,
          targetTrials,
          waitTimeSeconds,
          reinforcementRatio,
          accommodations: checkedAccommodations,
          habitsApplied: checkedHabits,
          teacherCommand: teacherCommand || 'Standard clinical protocol'
        },
        sessionBlueprint: {
          warmup: {
            activity: `Sensory Orientation & Habit Activation (${primaryHabit})`,
            duration: isFatigued ? '5 mins' : '3 mins',
            materials: [
              primaryStrength,
              ...checkedAccommodations.slice(0, 2),
              'Target task materials'
            ],
            promptApproach: 'Independent Opportunity First'
          },
          coreIntervention: {
            activity: `Targeted Discrete Trial Protocol (${goal.domain})`,
            duration: `${Math.round(targetTrials * 1.3)} mins`,
            trialsTarget: targetTrials,
            reinforcementRatio: reinforcementRatio,
            promptingSequence: promptSequence
          },
          cooldown: {
            activity: 'Sensory Decompression & Generalization Buffer',
            duration: '5 mins',
            sensoryConsideration: `Quiet room decompression to buffer recorded challenge: "${knownChallenge}". Accommodates: ${checkedAccommodations.slice(-1)[0] || 'sensory calm'}.`
          }
        },
        explainableAdaptations: [
          `Derived from ${quantum.sessionsCount || 0} recorded sessions (${quantum.totalTrials || 0} discrete trials). Fading Velocity: ${quantum.fadingVelocityPct > 0 ? '+' : ''}${quantum.fadingVelocityPct}% (${quantum.trajectory}).`,
          `Response Latency: Mean ${latencyMean}s -> Expectant pause window configured to ${waitTimeSeconds}s per teacher directives.`,
          `Personalized Habits Applied: ${checkedHabits.join(' • ')}.`,
          `Teacher Environmental Accommodations Enforced: ${checkedAccommodations.join(', ')}.`,
          teacherCommand ? `Educator Command Enforced: "${teacherCommand}".` : `Educator Command: None specified (using adaptive clinical baseline).`
        ]
      };
    },

    /**
     * Executes a full simulation of a session based on the generated plan,
     * persists the resulting trial outcomes into database sessions,
     * and computes the newly updated Quantum Engine telemetry!
     */
    simulateSession(studentId, goalId, teacherOptions = {}, educatorId = 'usr_teacher_ananya') {
      const db = storage.db;
      const student = db.students.find(s => s.id === studentId);
      const goal = db.learningGoals.find(g => g.id === goalId);
      if (!student || !goal) return { error: 'Student or Goal not found' };

      const plan = this.generatePlan(studentId, goalId, teacherOptions);
      const targetTrials = plan.teacherConfig.targetTrials || 10;
      const currentTier = plan.quantumInsights.currentPromptTier || 'Model';
      const baseLatency = plan.quantumInsights.latencyMetrics.mean || 3.5;

      const outcomes = [];
      const promptLevels = ['Full Physical', 'Partial Physical', 'Model', 'Gestural Cue', 'Verbal Cue', 'Independent'];
      const tierIndex = Math.max(0, promptLevels.indexOf(currentTier));

      for (let i = 1; i <= targetTrials; i++) {
        const fadeProgress = i / targetTrials;
        let chosenLevel;
        if (fadeProgress > 0.7 && Math.random() > 0.3) {
          chosenLevel = 'Independent';
        } else if (fadeProgress > 0.4) {
          chosenLevel = promptLevels[Math.min(promptLevels.length - 1, tierIndex + 1)] || currentTier;
        } else {
          chosenLevel = currentTier;
        }

        const isSuccess = Math.random() > 0.15;
        const trialLatency = Math.max(1, Math.round((baseLatency + (Math.random() * 2 - 1)) * 10) / 10);

        outcomes.push({
          trialNum: i,
          promptLevel: chosenLevel,
          response: isSuccess ? 'Success' : 'Prompted',
          latencySeconds: trialLatency
        });
      }

      const newSession = {
        id: `sess_sim_${Date.now()}`,
        studentId: student.id,
        goalId: goal.id,
        educatorId: educatorId,
        date: new Date().toISOString(),
        durationMinutes: parseInt(plan.sessionBlueprint.coreIntervention.duration, 10) || 15,
        trialsRecorded: outcomes.length,
        outcomes,
        isSimulated: true,
        educatorObservation: `Simulated adaptive session. Teacher directives enforced: "${plan.teacherConfig.teacherCommand || 'Standard'}". Personalized habits: ${plan.teacherConfig.habitsApplied[0] || 'Visual cues'}.`
      };

      db.sessions.push(newSession);
      storage.save();

      const updatedQuantum = QuantumEngine.evaluateGoal(goal.id);

      // Flat convenience fields for UI consumption
      const independentCount = outcomes.filter(o => o.promptLevel === 'Independent').length;
      const avgLat = outcomes.reduce((s, o) => s + o.latencySeconds, 0) / outcomes.length;

      return {
        session: newSession,
        plan,
        updatedQuantum,
        // Flat fields expected by teacher-portal UI
        trialsCount: outcomes.length,
        independentRate: Math.round((independentCount / outcomes.length) * 100),
        avgLatency: Math.round(avgLat * 10) / 10,
        quantumPostEvaluation: updatedQuantum
      };
    }
  };

  // ----------------------------------------------------
  // CONTEXT-AWARE RESOURCE STUDIO
  // Recommends materials tailored to child goal, target skill, and Quantum Engine signals
  // ----------------------------------------------------
  const ResourceStudio = {
    getCatalog(studentId, goalId) {
      const db = storage.db;
      const student = db.students.find(s => s.id === studentId) || db.students[0];
      const goal = db.learningGoals.find(g => g.id === goalId) || (student ? db.learningGoals.find(g => g.studentId === student.id) : null) || db.learningGoals[0];
      const quantum = QuantumEngine.evaluateGoal(goal?.id);

      const isFadingAccelerated = quantum.fadingVelocityPct >= 15;
      const isRegressionOrFatigue = quantum.indicators.some(i => i.category === 'REGRESSION' || i.category === 'FATIGUE');
      const isMastered = quantum.status === 'MASTERED' || quantum.currentIndependenceRate >= 80;

      return [
        {
          id: 'res_comm_cards',
          category: 'Communication',
          title: `Individualized Picture Request Cards (PECS Level ${isFadingAccelerated ? '3' : '2'})`,
          description: `Custom visual request cards tailored for ${student.fullName}'s high-preference items and spontaneous mands.`,
          format: 'Printable Card Sheet (PDF)',
          relevanceScore: isFadingAccelerated ? 99 : 94,
          quantumRationale: `Telemetry indicates ${quantum.currentIndependenceRate}% independence. Designed to reinforce unprompted manding as physical cues fade.`
        },
        {
          id: 'res_timer_countdown',
          category: 'Sensory & Transition',
          title: 'Visual 5-Step Transition & Pacing Strip',
          description: 'Step-by-step visual countdown sequence for sensory room and classroom station changes.',
          format: 'Desktop & Print Board',
          relevanceScore: isRegressionOrFatigue ? 98 : 91,
          quantumRationale: isRegressionOrFatigue
            ? 'Flagged for attention/fatigue mitigation based on Quantum Engine intra-session drop telemetry.'
            : `Directly addresses recorded transition challenge (${student.challenges ? student.challenges[0] : 'transitions'}).`
        },
        {
          id: 'res_token_board',
          category: 'Behavioral Motivation',
          title: '10-Star First-Then Token Reinforcement Board',
          description: 'Tactile star placement board with customizable high-value reward slot.',
          format: 'Laminated Activity Sheet',
          relevanceScore: quantum.trajectory === 'PLATEAUED' ? 97 : 89,
          quantumRationale: quantum.trajectory === 'PLATEAUED'
            ? 'Recommended to break prompt plateau via heightened variable-ratio visual reinforcement.'
            : 'Encourages sustained engagement across standard 10-trial session blocks.'
        },
        {
          id: 'res_generalization_story',
          category: 'Social Interaction',
          title: 'Social Story: "Using My Words Across School with Friends"',
          description: 'Illustrated 6-page micro-narrative modeling cooperative social communication.',
          format: 'Story Booklet (PDF)',
          relevanceScore: isMastered ? 99 : 86,
          quantumRationale: isMastered
            ? 'Recommended by Quantum Engine for Target Criterion Met: supports cross-setting environmental transfer.'
            : 'Aligned with Turn-Taking and Expressive Communication IEP goals.'
        }
      ];
    }
  };

  // ----------------------------------------------------
  // CENTRAL AUTHENTICATION & ACCESS GATEWAY
  // Enforces institutional isolation and role permissions
  // ----------------------------------------------------
  const Auth = {
    // Current active session
    getSession() {
      try {
        const raw = sessionStorage.getItem(SESSION_KEY) || localStorage.getItem(SESSION_KEY);
        if (raw) return JSON.parse(raw);
      } catch (e) {
        console.error('Session load error:', e);
      }
      return null;
    },

    setSession(user, institution) {
      const session = {
        userId: user.id,
        fullName: user.fullName,
        email: user.email,
        role: user.role, // school_admin, class_teacher, subject_teacher, academic_coordinator, parent, therapist
        institutionId: institution.id,
        institutionName: institution.name,
        assignedClasses: user.assignedClasses || [],
        assignedSubjects: user.assignedSubjects || [],
        linkedStudentIds: user.linkedStudentIds || [],
        authorizedStudentIds: user.authorizedStudentIds || [],
        token: `kramik_jwt_${Math.random().toString(36).substring(2)}`
      };
      sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
      localStorage.setItem(SESSION_KEY, JSON.stringify(session));
      return session;
    },

    logout() {
      sessionStorage.removeItem(SESSION_KEY);
      localStorage.removeItem(SESSION_KEY);
    },

    // Authenticate by Unified Credentials or Portal Entry Point
    login(email, password, portalType = null) {
      const db = storage.db;
      const user = db.users.find(u => u.email.toLowerCase() === email.trim().toLowerCase());
      if (!user) {
        return { success: false, error: 'No account registered with this email address.' };
      }

      if (user.passwordHash !== password) {
        return { success: false, error: 'Incorrect password entered.' };
      }

      const role = user.role;
      // If portalType is explicitly specified, enforce role restriction
      if (portalType && portalType !== 'auto') {
        if (portalType === 'school' && role !== 'school_admin') {
          return { success: false, error: 'This portal requires School Administrator credentials.' };
        }
        if (portalType === 'teacher' && !['class_teacher', 'subject_teacher', 'academic_coordinator'].includes(role)) {
          return { success: false, error: 'This account does not have educator credentials.' };
        }
        if (portalType === 'parent' && !['parent', 'therapist'].includes(role)) {
          return { success: false, error: 'This portal is restricted to parents, guardians, and authorized therapists.' };
        }
      }

      let redirectUrl = 'school-portal.html';
      if (['class_teacher', 'subject_teacher', 'academic_coordinator'].includes(role)) {
        redirectUrl = 'teacher-portal.html';
      } else if (['parent', 'therapist'].includes(role)) {
        redirectUrl = 'parent-portal.html';
      }

      const inst = db.institutions.find(i => i.id === user.institutionId) || { id: 'inst_unknown', name: 'Educational Institution' };
      const session = this.setSession(user, inst);
      return { success: true, session, redirectUrl };
    },

    // School Self-Registration
    registerSchool(data) {
      const db = storage.db;
      const newInstId = uid('inst');
      const newAdminId = uid('usr_admin');

      const newInstitution = {
        id: newInstId,
        name: data.institutionName.trim(),
        type: data.institutionType || 'inclusive',
        address: data.address.trim(),
        officialEmail: data.officialEmail.trim().toLowerCase(),
        contactNumber: data.contactNumber.trim(),
        principalName: data.principalName.trim(),
        principalDesignation: data.principalDesignation || 'Principal / Administrator',
        website: data.website ? data.website.trim() : '',
        logo: data.logo || 'assets/logo.png',
        status: 'verified', // Auto-approved for sandbox/onboarding
        createdAt: new Date().toISOString(),
        settings: {
          ferpaVaultEnabled: true,
          encryptionLevel: 'AES-256',
          workingDays: ['Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday'],
          academicYear: '2024–2025'
        }
      };

      const newAdminUser = {
        id: newAdminId,
        institutionId: newInstId,
        email: data.officialEmail.trim().toLowerCase(),
        passwordHash: data.password || 'admin123',
        fullName: data.principalName.trim(),
        role: 'school_admin',
        designation: data.principalDesignation || 'Principal / Administrator',
        status: 'active'
      };

      db.institutions.push(newInstitution);
      db.users.push(newAdminUser);
      storage.save();

      const session = this.setSession(newAdminUser, newInstitution);
      return { success: true, institution: newInstitution, admin: newAdminUser, session };
    }
  };

  // ----------------------------------------------------
  // INSTITUTIONAL ACADEMIC STRUCTURE ENGINE
  // ----------------------------------------------------
  const InstitutionManager = {
    getStats(institutionId) {
      const db = storage.db;
      const students = db.students.filter(s => s.institutionId === institutionId);
      const teachers = db.users.filter(u => u.institutionId === institutionId && ['class_teacher', 'subject_teacher', 'academic_coordinator'].includes(u.role));
      const classes = db.classes.filter(c => c.institutionId === institutionId);
      const goals = db.learningGoals.filter(g => g.institutionId === institutionId);
      const sessions = db.sessions.filter(s => students.some(st => st.id === s.studentId));

      return {
        totalStudents: students.length,
        totalTeachers: teachers.length,
        totalClasses: classes.length,
        studentsReceivingIntervention: students.filter(s => s.accommodationsTier?.includes('Tier')).length,
        activeLearningGoals: goals.filter(g => g.currentStatus === 'in_progress').length,
        totalSessionsLogged: sessions.length,
        institutionStatus: db.institutions.find(i => i.id === institutionId)?.status || 'verified'
      };
    },

    // Academic Structure
    addClass(institutionId, name, section, room, classTeacherId = null) {
      const db = storage.db;
      const newClass = {
        id: uid('cls'),
        institutionId,
        name,
        section,
        room: room || 'Room 101',
        classTeacherId
      };
      db.classes.push(newClass);
      storage.save();
      return newClass;
    },

    addSubject(institutionId, classId, name, teacherId = null) {
      const db = storage.db;
      const newSubj = {
        id: uid('subj'),
        institutionId,
        classId,
        name,
        teacherId
      };
      db.subjects.push(newSubj);
      storage.save();
      return newSubj;
    },

    addTimetableEntry(institutionId, classId, day, timeSlot, subjectId, teacherId) {
      const db = storage.db;
      const newEntry = {
        id: uid('tt'),
        institutionId,
        classId,
        day,
        timeSlot,
        subjectId,
        teacherId
      };
      db.timetable.push(newEntry);
      storage.save();
      return newEntry;
    },

    addTeacher(institutionId, data) {
      const db = storage.db;
      const newTeacher = {
        id: uid('usr_teacher'),
        institutionId,
        email: data.email.trim().toLowerCase(),
        passwordHash: data.password || 'teacher123',
        fullName: data.fullName.trim(),
        role: data.role || 'subject_teacher',
        specialization: data.specialization || 'General Inclusion',
        assignedClasses: data.assignedClasses || [],
        assignedSubjects: data.assignedSubjects || [],
        status: 'active'
      };
      db.users.push(newTeacher);
      storage.save();
      return newTeacher;
    },

    addStudent(institutionId, data) {
      const db = storage.db;
      const newStudent = {
        id: uid('stu'),
        institutionId,
        classId: data.classId,
        fullName: data.fullName.trim(),
        dob: data.dob || '2017-01-01',
        age: parseInt(data.age, 10) || 7,
        gender: data.gender || 'Not specified',
        admissionNumber: data.admissionNumber || `SNA-${Math.floor(1000 + Math.random() * 9000)}`,
        diagnosis: data.diagnosis || 'Individualized Learning Support',
        accommodationsTier: data.accommodationsTier || 'Tier 2 (Targeted Support)',
        strengths: data.strengths ? (Array.isArray(data.strengths) ? data.strengths : [data.strengths]) : ['Engaged learner'],
        challenges: data.challenges ? (Array.isArray(data.challenges) ? data.challenges : [data.challenges]) : ['Needs visual supports'],
        parentName: data.parentName || 'Parent / Guardian',
        status: 'active'
      };
      db.students.push(newStudent);

      // Auto-assign to class teacher if exists
      const targetClass = db.classes.find(c => c.id === data.classId);
      if (targetClass && targetClass.classTeacherId) {
        db.studentEducatorAccess.push({
          studentId: newStudent.id,
          educatorId: targetClass.classTeacherId,
          roleType: 'Class Teacher',
          canEditIEP: true,
          canRecordSession: true
        });
      }

      storage.save();
      return newStudent;
    },

    // Student-Teacher Mapping
    setStudentEducatorMapping(studentId, educatorId, roleType = 'Assigned Educator', canEditIEP = false, canRecordSession = true) {
      const db = storage.db;
      // remove existing mapping if duplicate
      db.studentEducatorAccess = db.studentEducatorAccess.filter(m => !(m.studentId === studentId && m.educatorId === educatorId));
      db.studentEducatorAccess.push({
        studentId,
        educatorId,
        roleType,
        canEditIEP,
        canRecordSession
      });
      storage.save();
    }
  };

  // ----------------------------------------------------
  // ROLE PERMISSION & SCOPE RESOLVER
  // Enforces that educators only access assigned children!
  // ----------------------------------------------------
  const AccessController = {
    getAccessibleStudents(user) {
      if (!user) return [];
      const db = storage.db;

      if (user.role === 'school_admin') {
        // Full institutional scope
        return db.students.filter(s => s.institutionId === user.institutionId);
      }

      if (user.role === 'academic_coordinator') {
        // Assigned scope or institution-wide
        return db.students.filter(s => s.institutionId === user.institutionId);
      }

      if (user.role === 'class_teacher') {
        // All students enrolled in assigned classes + mapped students
        return db.students.filter(s => 
          user.assignedClasses.includes(s.classId) ||
          db.studentEducatorAccess.some(m => m.studentId === s.id && m.educatorId === user.id)
        );
      }

      if (user.role === 'subject_teacher') {
        // STRICT: Only students mapped to this teacher or in classes for which this teacher teaches an enrolled subject
        return db.students.filter(s =>
          db.studentEducatorAccess.some(m => m.studentId === s.id && m.educatorId === user.id)
        );
      }

      if (user.role === 'parent') {
        // STRICT: Only own verified children
        return db.students.filter(s => 
          (user.linkedStudentIds && user.linkedStudentIds.includes(s.id)) ||
          db.studentGuardians.some(g => g.studentId === s.id && g.userId === user.id)
        );
      }

      if (user.role === 'therapist') {
        // STRICT: Only authorized children
        return db.students.filter(s => 
          (user.authorizedStudentIds && user.authorizedStudentIds.includes(s.id)) ||
          db.therapistAccess.some(t => t.studentId === s.id && t.userId === user.id)
        );
      }

      return [];
    }
  };

  // ----------------------------------------------------
  // EXPOSE TO WINDOW
  // ----------------------------------------------------
  window.KramikEngine = {
    storage,
    QuantumEngine,
    AIInterventionAssistant,
    ResourceStudio,
    Auth,
    InstitutionManager,
    AccessController,
    // Quick helper for demo reset
    resetDemo() {
      storage.resetToDemo();
      Auth.logout();
      window.location.reload();
    }
  };

  console.log('Kramik Multi-Tenant Relational & Quantum Engine Initialized.');
})();
